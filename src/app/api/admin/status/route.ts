import { NextResponse } from "next/server";
import { handler, hasServiceAccount, requireAdmin } from "@/lib/server/admin";
import { hasAi } from "@/lib/server/agents";
import { hasMail } from "@/lib/server/mail";

/** Co je zapojené. Bez servisního účtu nejde ověřit ani přihlášení, proto se hlásí první. */
export const GET = handler(async (request) => {
  if (!hasServiceAccount()) return NextResponse.json({ database: false, mail: false, ai: false });
  await requireAdmin(request);
  return NextResponse.json({ database: true, mail: hasMail(), ai: hasAi() });
});
