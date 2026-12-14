import "server-only";
import { createHash } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { ImapFlow } from "imapflow";
import { simpleParser, type ParsedMail } from "mailparser";
import { countLimit, db } from "@/lib/server/admin";
import { draftFaq, draftReply, hasAi } from "@/lib/server/agents";
import { hasMail, mailbox, notifyOwner, ownerEmails } from "@/lib/server/mail";
import { siteUrl } from "@/lib/server/site-url";
import { signature } from "@/lib/server/templates";
import type { InquiryDoc, QuestionDoc } from "@/types/firestore";

type Inquiry = Omit<InquiryDoc, "id" | "status">;

/** Nechá agenta připravit odpověď. Když to nejde, zpráva zůstane bez návrhu a vyřídí se ručně. */
export async function prepareReply(id: string) {
  const ref = db().collection("inquiries").doc(id);
  const inquiry = (await ref.get()).data() as Inquiry | undefined;
  if (!inquiry || !hasAi()) return null;
  try {
    await countLimit("ai-drafts", 200, 24 * 60);
    const result = await draftReply({ message: inquiry.message, name: inquiry.name, subject: inquiry.subject });
    const draft = result.draft && { ...result.draft, body: `${result.draft.body.trim()}\n\n${await signature(result.locale)}` };
    await ref.update({ category: result.category, locale: result.locale, draft });
    return { ...result, draft };
  } catch (error) {
    console.error("Návrh odpovědi se nepodařilo připravit:", error);
    return null;
  }
}

export async function saveInquiry(inquiry: Inquiry, id?: string) {
  const ref = id ? db().collection("inquiries").doc(id) : db().collection("inquiries").doc();
  await ref.create({ ...inquiry, status: "pending", createdAt: FieldValue.serverTimestamp() });
  return ref.id;
}

export async function handleInquiry(id: string, inquiry: Inquiry) {
  const result = await prepareReply(id);
  if (result?.category === "spam") return;
  // E-mail už ve schránce je, druhé upozornění by jen překáželo; na Gmail ale dojít má.
  const draft = result?.draft ? `\n\nPřipravená odpověď ke schválení:\n\n${result.draft.body}` : "";
  await notifyOwner(
    `Nová zpráva od: ${inquiry.name}`,
    `${inquiry.message.slice(0, 4000)}\n\n${inquiry.name}\n${[inquiry.phone, inquiry.email].filter(Boolean).join("\n")}${draft}\n\n${siteUrl()}/cs/admin/zpravy`,
    inquiry.email
  );
}

export async function prepareQuestion(id: string) {
  const ref = db().collection("questions").doc(id);
  const question = (await ref.get()).data() as Omit<QuestionDoc, "id"> | undefined;
  if (!question || !hasAi()) return null;
  try {
    await countLimit("ai-drafts", 200, 24 * 60);
    const draft = await draftFaq(question.question, question.category);
    await ref.update({ draft });
    return draft;
  } catch (error) {
    console.error("Návrh odpovědi na dotaz se nepodařilo připravit:", error);
    return null;
  }
}

/** Hromadné a automatické zprávy se do administrace neberou. */
function isAutomated(mail: ParsedMail, from: string) {
  const header = (name: string) => String(mail.headers.get(name) ?? "").toLowerCase();
  const auto = header("auto-submitted");
  return (
    from === mailbox ||
    ownerEmails.includes(from) ||
    (auto !== "" && auto !== "no") ||
    /bulk|list|junk/.test(header("precedence")) ||
    mail.headers.has("list") ||
    /^(no-?reply|do-?not-?reply|mailer-daemon|postmaster|bounce)/.test(from)
  );
}

/**
 * Přečte nové e-maily ze schránky a připraví k nim odpovědi. Zprávy ve schránce
 * nechává nepřečtené. Při prvním spuštění si jen zapamatuje, kde začít.
 */
export async function syncMail(minIntervalMinutes: number) {
  if (!hasMail()) return { status: "not-configured" as const, added: 0 };

  const stateRef = db().collection("system").doc("mailSync");
  const started = await db().runTransaction(async (tx) => {
    const state = (await tx.get(stateRef)).data();
    if (state && Date.now() - state.lastRun < minIntervalMinutes * 60_000) return null;
    tx.set(stateRef, { lastRun: Date.now() }, { merge: true });
    return state ?? {};
  });
  if (!started) return { status: "recent" as const, added: 0 };

  const client = new ImapFlow({
    host: process.env.IMAP_HOST || "wes1-imap.wedos.net",
    port: 993,
    secure: true,
    auth: { user: mailbox, pass: process.env.MAIL_PASSWORD! },
    logger: false,
  });
  // Bez posluchače by výpadek spojení shodil celý proces.
  client.on("error", (error) => console.error("IMAP:", error));

  const added: { id: string; inquiry: Inquiry }[] = [];
  await client.connect();
  try {
    const lock = await client.getMailboxLock("INBOX");
    try {
      const box = client.mailbox;
      if (!box) throw new Error("Schránku INBOX se nepodařilo otevřít");
      const uidValidity = String(box.uidValidity);
      if (started.uidValidity !== uidValidity || typeof started.lastUid !== "number") {
        await stateRef.set({ uidValidity, lastUid: box.uidNext - 1 }, { merge: true });
        return { status: "ok" as const, added: 0 };
      }

      const found = (await client.search({ uid: `${started.lastUid + 1}:*` }, { uid: true })) || [];
      // „N:*“ vrací poslední zprávu i tehdy, když žádná novější není.
      const uids = found.filter((uid) => uid > started.lastUid).sort((a, b) => a - b).slice(0, 6);
      for (const uid of uids) {
        const message = await client.fetchOne(String(uid), { source: { maxLength: 400_000 } }, { uid: true });
        if (message && message.source) {
          const mail = await simpleParser(message.source, { skipImageLinks: true });
          const sender = (mail.replyTo ?? mail.from)?.value[0];
          const from = sender?.address?.toLowerCase();
          if (from && !isAutomated(mail, mail.from?.value[0]?.address?.toLowerCase() ?? from)) {
            const inquiry: Inquiry = {
              source: "email",
              name: (sender?.name || from).slice(0, 100),
              email: from,
              subject: (mail.subject ?? "").slice(0, 200),
              message: (mail.text ?? "").trim().slice(0, 8000) || "(zpráva bez textu)",
              messageId: mail.messageId ?? "",
            };
            const id = `mail-${createHash("sha256").update(mail.messageId ?? `${uidValidity}-${uid}`).digest("hex").slice(0, 32)}`;
            try {
              await saveInquiry(inquiry, id);
              added.push({ id, inquiry });
            } catch (error) {
              if ((error as { code?: number }).code !== 6) throw error; // 6 = zpráva už je uložená
            }
          }
        }
        await stateRef.set({ lastUid: uid }, { merge: true });
      }
    } finally {
      lock.release();
    }
  } finally {
    await client.logout().catch(() => client.close());
  }

  await Promise.all(added.map(({ id, inquiry }) => handleInquiry(id, inquiry)));
  return { status: "ok" as const, added: added.length };
}
