import { adminUpload } from "@/lib/admin-api";
import { MAX_PHOTO_BYTES, type Photo } from "@/lib/photos";

/** Zmenší fotku v prohlížeči tak, aby se vešla do databáze a web ji načítal rychle. */
async function shrink(file: File) {
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error("Tuto fotku prohlížeč neumí otevřít. Uložte ji jako JPG nebo PNG a zkuste to znovu.");
  });
  const png = file.type === "image/png";
  let scale = Math.min(1, 2200 / Math.max(bitmap.width, bitmap.height));
  for (let attempt = 0; attempt < 8; attempt++) {
    const width = Math.round(bitmap.width * scale);
    const height = Math.round(bitmap.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d")!;
    // Průhledné PNG (logo) zkusíme nechat průhledné, jinak dostane bílé pozadí.
    const type = png && attempt === 0 ? "image/png" : "image/jpeg";
    if (type === "image/jpeg") {
      context.fillStyle = "#fff";
      context.fillRect(0, 0, width, height);
    }
    context.drawImage(bitmap, 0, 0, width, height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.84));
    if (blob && blob.size <= MAX_PHOTO_BYTES) return { blob, width, height };
    if (type === "image/jpeg") scale *= 0.8;
  }
  throw new Error("Fotka je příliš velká.");
}

export async function uploadPhoto(file: File): Promise<Photo> {
  const { blob, width, height } = await shrink(file);
  const form = new FormData();
  form.set("file", blob, file.name);
  form.set("name", file.name.replace(/\.[^.]+$/, "").slice(0, 120));
  form.set("width", String(width));
  form.set("height", String(height));
  const { photo } = await adminUpload<{ photo: Photo }>("photos", form);
  return photo;
}
