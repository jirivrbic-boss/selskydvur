import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { z } from "zod";
import { ApiError, auth, db, handler, requireAdmin } from "@/lib/server/admin";
import { permissions } from "@/types/firestore";

const uid = z.string().min(1).max(128);
const access = { role: z.enum(["owner", "admin"]), permissions: z.array(z.enum(permissions)) };
const schema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("create"),
    email: z.email(),
    password: z.string().min(10).max(200),
    displayName: z.string().trim().min(1).max(100),
    ...access,
  }),
  z.object({ action: z.literal("update"), uid, ...access }),
  z.object({ action: z.literal("delete"), uid }),
]);

/** Správce přidává, mění a odebírá jen hlavní administrátor. */
export const POST = handler(async (request) => {
  const session = await requireAdmin(request, "owner");
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) throw new ApiError(400, "invalid");
  const input = parsed.data;
  const users = db().collection("users");

  if (input.action === "create") {
    const { email, password, displayName, role } = input;
    const account = await auth()
      .createUser({ email, password, displayName })
      .catch((error: { code?: string }) => {
        if (error.code === "auth/email-already-exists") throw new ApiError(409, "email-exists");
        throw error;
      });
    await users.doc(account.uid).set({
      email, displayName, role, permissions: input.permissions, createdAt: FieldValue.serverTimestamp(),
    });
    return NextResponse.json({ ok: true });
  }

  // Hlavní administrátor si nemůže sám odebrat přístup a zamknout se venku.
  if (input.uid === session.uid) throw new ApiError(409, "own-account");
  if (input.action === "update") {
    await users.doc(input.uid).update({ role: input.role, permissions: input.permissions });
  } else {
    await users.doc(input.uid).delete();
    await auth().deleteUser(input.uid).catch((error: { code?: string }) => {
      if (error.code !== "auth/user-not-found") throw error;
    });
  }
  return NextResponse.json({ ok: true });
});
