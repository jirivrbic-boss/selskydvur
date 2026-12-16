import { NextResponse } from "next/server";
import { handler } from "@/lib/server/admin";
import { runBatch } from "@/lib/server/newsletter";

export const maxDuration = 60;

/**
 * Další dávka newsletteru. Volá ji GitHub dvakrát za hodinu. Tajný klíč není potřeba:
 * víc než 20 e-mailů za hodinu se odeslat nedá, ať endpoint zavolá kdokoliv a kolikrát chce.
 */
export const GET = handler(async () => NextResponse.json(await runBatch()));
