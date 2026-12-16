"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { ConfirmButton, ListState, PageTitle } from "@/components/admin/AdminUi";
import { useToast } from "@/components/admin/Toast";
import { adminGet, adminPost, errorText } from "@/lib/admin-api";
import { uploadPhoto } from "@/lib/photo-upload";
import type { Photo } from "@/lib/photos";
import { SendError } from "@/lib/post";

/** Knihovna nahraných fotek. Na web se dávají v Opravě stránek kliknutím na obrázek. */
export function PhotosPanel() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [swaps, setSwaps] = useState<Record<string, string>>({});
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [uploading, setUploading] = useState(0);
  const toast = useToast();

  const load = useCallback(() => {
    adminGet<{ photos: Photo[]; swaps: Record<string, string> }>("photos")
      .then((data) => {
        setPhotos(data.photos);
        setSwaps(data.swaps);
        setState("ready");
      })
      .catch(() => setState("error"));
  }, []);
  useEffect(load, [load]);

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    const list = [...files];
    setUploading(list.length);
    for (const file of list) {
      try {
        const photo = await uploadPhoto(file);
        setPhotos((all) => [photo, ...all]);
      } catch (cause) {
        toast(`${file.name}: ${cause instanceof SendError ? errorText(cause) : (cause as Error).message}`, "error");
      }
      setUploading((n) => n - 1);
    }
  }

  async function remove(photo: Photo) {
    try {
      await adminPost("photos", { action: "delete", id: photo.id });
      setPhotos((all) => all.filter((p) => p.id !== photo.id));
      toast("Fotka je smazaná.");
    } catch (cause) {
      toast(errorText(cause), "error");
    }
  }

  const usedOn = (photo: Photo) => Object.values(swaps).filter((url) => url === photo.url).length;

  return (
    <div>
      <PageTitle
        hint="Sem nahrajte nové fotky. Na web je pak dáte v Opravě stránek: kliknete na obrázek na stránce a vyberete fotku. Velké fotky se při nahrání samy zmenší."
        action={
          <label className="btn-primary cursor-pointer">
            {uploading ? `Nahrávám (${uploading})…` : "Nahrát fotky"}
            <input type="file" accept="image/*" multiple disabled={uploading > 0} onChange={(e) => upload(e.target.files)} className="sr-only" />
          </label>
        }
      >
        Fotky
      </PageTitle>
      <ListState state={state} isEmpty={photos.length === 0} emptyText="Zatím tu nejsou žádné nahrané fotky.">
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
          {photos.map((photo) => (
            <li key={photo.id} className="paper-card overflow-hidden">
              <div className="relative aspect-[4/3] bg-paper-dark">
                <Image src={photo.url} alt="" fill sizes="(max-width: 640px) 50vw, 300px" className="object-cover" />
              </div>
              <div className="space-y-2 p-3">
                <p className="truncate font-semibold" title={photo.name}>{photo.name}</p>
                <p className="text-sm text-wood-dark">
                  {usedOn(photo) ? `Na webu na ${usedOn(photo)} ${usedOn(photo) === 1 ? "místě" : "místech"}` : "Zatím není na webu"}
                </p>
                <ConfirmButton question="Opravdu smazat?" onConfirm={() => remove(photo)}>Smazat</ConfirmButton>
              </div>
            </li>
          ))}
        </ul>
      </ListState>
    </div>
  );
}
