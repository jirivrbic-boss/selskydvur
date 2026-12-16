import { readdir } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import type { PhotoFolder } from "@/lib/photos";

// Seznam se sestaví při nasazení, kdy je složka public k dispozici. Nová fotka na GitHubu = nový seznam.
export const dynamic = "force-static";

const root = path.join(process.cwd(), "public", "Fotky");
const isPhoto = (name: string) => /\.(jpe?g|png|webp|avif)$/i.test(name);

export async function GET() {
  const entries = await readdir(root, { withFileTypes: true });
  const folders: PhotoFolder[] = [];
  for (const entry of entries.filter((e) => e.isDirectory())) {
    const files = await readdir(path.join(root, entry.name), { recursive: true });
    const photos = files
      .map(String)
      .filter(isPhoto)
      .sort((a, b) => a.localeCompare(b, "cs", { numeric: true }))
      .map((file) => `/Fotky/${entry.name}/${file.split(path.sep).join("/")}`);
    if (photos.length) folders.push({ folder: entry.name, photos });
  }
  // Nové fotky nahoru, ty hledá správce nejčastěji.
  folders.sort((a, b) => Number(b.folder === "Nove") - Number(a.folder === "Nove") || a.folder.localeCompare(b.folder, "cs"));
  return NextResponse.json({ folders });
}
