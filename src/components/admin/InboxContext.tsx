"use client";

import { createContext, useContext, useEffect, type ReactNode } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { adminPost } from "@/lib/admin-api";
import { useCollection } from "@/lib/use-firestore";
import type { InquiryDoc, QuestionDoc, ReservationDoc } from "@/types/firestore";

interface Inbox {
  reservations: ReservationDoc[];
  messages: InquiryDoc[];
  questions: QuestionDoc[];
}

const InboxContext = createContext<Inbox>({ reservations: [], messages: [], questions: [] });

/** Vše, co čeká na vyřízení. Drží čísla v menu a na přehledu stále aktuální. */
export function InboxProvider({ children }: { children: ReactNode }) {
  const { can } = useAuth();
  const reservations = useCollection<ReservationDoc>(can("reservations") ? "reservations" : null, true);
  const messages = useCollection<InquiryDoc>(can("messages") ? "inquiries" : null, true);
  const questions = useCollection<QuestionDoc>(can("faq") ? "questions" : null);
  const readsMail = can("messages");

  // Dokud je administrace otevřená, kontroluje se schránka po dvou minutách.
  useEffect(() => {
    if (!readsMail) return;
    const sync = () => {
      if (document.visibilityState === "visible") adminPost("sync").catch(() => undefined);
    };
    sync();
    const timer = setInterval(sync, 130_000);
    return () => clearInterval(timer);
  }, [readsMail]);

  return (
    <InboxContext.Provider
      value={{
        reservations: reservations.items,
        messages: messages.items.filter((m) => m.category !== "spam"),
        questions: questions.items,
      }}
    >
      {children}
    </InboxContext.Provider>
  );
}

export const useInbox = () => useContext(InboxContext);
