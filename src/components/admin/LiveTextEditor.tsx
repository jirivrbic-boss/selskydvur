"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { deleteField, doc, setDoc } from "firebase/firestore";
import { useLocale, useMessages } from "next-intl";
import Image from "next/image";
import { useImageSwaps } from "@/components/ui/ImageSwaps";
import { Link } from "@/i18n/routing";
import { adminGet, adminPost, errorText, refreshWeb } from "@/lib/admin-api";
import { uploadPhoto } from "@/lib/photo-upload";
import { sitePhotos, type Photo } from "@/lib/photos";
import { SendError } from "@/lib/post";
import { getFirebaseAuth, getFirebaseDb } from "@/lib/firebase";
import { textProblem } from "@/lib/text-check";

const EDIT_FLAG = "upravy-textu";

type Flat = Record<string, string>;
type Tree = { [key: string]: string | Tree };

function flatten(tree: Tree, prefix = ""): Flat {
  return Object.entries(tree).reduce<Flat>((all, [key, value]) => {
    if (typeof value === "string") all[prefix + key] = value;
    else if (value && typeof value === "object") Object.assign(all, flatten(value, `${prefix + key}.`));
    return all;
  }, {});
}

const norm = (text: string) => text.replace(/\s+/g, " ").trim();
/** Text s údaji, které doplňuje web ({phone}), na stránce v původní podobě nikdy není. */
const editable = (text: string) => norm(text).length > 1 && !/[{<]/.test(text);

/**
 * Úprava textů přímo na stránce. Najde na stránce texty z jazykových souborů,
 * po kliknutí je dovolí přepsat a změnu hned ukáže. Uloží se až tlačítkem Uložit.
 */
export default function LiveTextEditor() {
  const locale = useLocale();
  const messages = useMessages() as unknown as Tree;
  const current = useMemo(() => flatten(messages), [messages]);
  const [defaults, setDefaults] = useState<Flat | null>(null);
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [changes, setChanges] = useState<Flat>({});
  const [editing, setEditing] = useState<string[] | null>(null);
  const [draft, setDraft] = useState("");
  const [mode, setMode] = useState<"edit" | "browse">("edit");
  const [state, setState] = useState<"idle" | "saving" | "saved" | "failed">("idle");
  const [problem, setProblem] = useState<string | null>(null);
  const nodes = useRef(new Map<Text, string[]>());
  const { swaps, preview, setPreview } = useImageSwaps();
  const [savedImages, setSavedImages] = useState<Flat>({});
  const [picking, setPicking] = useState<string | null>(null);

  useEffect(() => onAuthStateChanged(getFirebaseAuth(), setUser), []);
  useEffect(() => {
    import(`../../../messages/${locale}.json`).then((m) => setDefaults(flatten(m.default as Tree)));
  }, [locale]);

  // Stejný text může být na webu víckrát pod různými klíči, změní se všude.
  const byText = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const [key, value] of Object.entries(current)) {
      if (!defaults || !(key in defaults) || !editable(value)) continue;
      const text = norm(value);
      map.set(text, [...(map.get(text) ?? []), key]);
    }
    return map;
  }, [current, defaults]);

  const valueOf = useCallback((key: string) => changes[key] ?? current[key], [changes, current]);

  /** Projde stránku, označí texty, které jdou upravit, a promítne do nich rozpracované změny. */
  const scan = useCallback(() => {
    const roots = [...document.querySelectorAll("header, main, footer")];
    for (const root of roots) {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
        if (node.parentElement?.closest("[data-live-editor]")) continue;
        let keys = nodes.current.get(node);
        if (!keys) {
          keys = byText.get(norm(node.nodeValue ?? ""));
          if (!keys) continue;
          nodes.current.set(node, keys);
        }
        const wanted = valueOf(keys[0]);
        // Měníme jen obsah textového uzlu, React o něm dál ví a nic se nerozbije.
        if (norm(node.nodeValue ?? "") !== norm(wanted)) node.nodeValue = wanted;
        node.parentElement?.setAttribute("data-edit-text", "");
      }
    }
  }, [byText, valueOf]);

  useEffect(() => {
    if (!user || !defaults) return;
    scan();
    let timer = 0;
    const observer = new MutationObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(scan, 120);
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, [user, defaults, scan]);

  // Kliknutí na text ho otevře k úpravě, odkazy a tlačítka v tu chvíli nikam nevedou.
  useEffect(() => {
    if (!user || mode !== "edit") return;
    document.documentElement.classList.add("live-editing");
    function onClick(event: MouseEvent) {
      const target = event.target as Element | null;
      if (!target || target.closest("[data-live-editor]")) return;
      const element = target.closest("[data-edit-text]");
      const node = element && [...element.childNodes].find((child): child is Text => child instanceof Text && nodes.current.has(child));
      if (node) {
        event.preventDefault();
        event.stopPropagation();
        const keys = nodes.current.get(node)!;
        setPicking(null);
        setEditing(keys);
        setDraft(valueOf(keys[0]));
        setProblem(null);
        return;
      }
      // Fotku často překrývá přechod nebo odkaz, proto hledáme obrázek ve všech vrstvách pod kurzorem.
      const image = document
        .elementsFromPoint(event.clientX, event.clientY)
        .find((el): el is HTMLImageElement => el instanceof HTMLImageElement && Boolean(el.dataset.imgSrc));
      if (!image) return;
      event.preventDefault();
      event.stopPropagation();
      setEditing(null);
      setPicking(image.dataset.imgSrc!);
    }
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.documentElement.classList.remove("live-editing");
    };
  }, [user, mode, valueOf]);

  function change(text: string) {
    setDraft(text);
    if (!editing || !defaults) return;
    setProblem(textProblem(defaults[editing[0]], text));
    setChanges((all) => ({ ...all, ...Object.fromEntries(editing.map((key) => [key, text])) }));
    setState("idle");
  }

  // Změna se na stránce ukáže hned při psaní.
  useEffect(() => {
    if (!editing) return;
    for (const [node, keys] of nodes.current) {
      if (keys === editing || keys[0] === editing[0]) node.nodeValue = draft;
    }
  }, [draft, editing]);

  const changed = Object.keys(changes).filter((key) => norm(changes[key]) !== norm(current[key]));
  const liveImage = (src: string) => savedImages[src] ?? swaps[src] ?? src;
  const changedImages = Object.keys(preview).filter((src) => preview[src] !== liveImage(src));
  const changeCount = changed.length + changedImages.length;

  function discard() {
    for (const [node, keys] of nodes.current) node.nodeValue = current[keys[0]];
    setChanges({});
    setPreview({});
    setEditing(null);
    setPicking(null);
    setProblem(null);
  }

  async function save() {
    if (!defaults) return;
    const broken = changed.find((key) => !changes[key].trim() || textProblem(defaults[key], changes[key]));
    if (broken) {
      setEditing([broken]);
      setDraft(changes[broken]);
      setProblem(changes[broken].trim() ? textProblem(defaults[broken], changes[broken]) : "Text nesmí být prázdný.");
      return;
    }
    setState("saving");
    try {
      if (changed.length) {
        const values = Object.fromEntries(
          changed.map((key) => [key, norm(changes[key]) === norm(defaults[key]) ? deleteField() : changes[key].trim()])
        );
        await setDoc(doc(getFirebaseDb(), "texts", locale), { values }, { merge: true });
      }
      if (changedImages.length) {
        const imageChanges = Object.fromEntries(changedImages.map((src) => [src, preview[src] === src ? null : preview[src]]));
        await adminPost("photos", { action: "swap", changes: imageChanges });
        setSavedImages((all) => ({ ...all, ...Object.fromEntries(changedImages.map((src) => [src, preview[src]])) }));
      }
      await refreshWeb();
      setState("saved");
      setEditing(null);
      setPicking(null);
    } catch (error) {
      console.error(error);
      setState("failed");
    }
  }

  const exit = () => {
    sessionStorage.removeItem(EDIT_FLAG);
    window.location.href = window.location.pathname;
  };

  if (user === undefined) return null;

  return (
    <div data-live-editor className="fixed inset-x-0 top-0 z-[100] text-base">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 bg-wood-deep px-4 py-2.5 text-cream shadow-lg">
        <p className="font-semibold">Úprava textů</p>
        {user ? (
          <>
            <div role="group" aria-label="Režim" className="flex overflow-hidden rounded-md ring-1 ring-cream/40">
              <button type="button" aria-pressed={mode === "edit"} onClick={() => setMode("edit")} className={`px-3 py-1 ${mode === "edit" ? "bg-cream text-wood-deep" : ""}`}>
                Upravovat
              </button>
              <button type="button" aria-pressed={mode === "browse"} onClick={() => setMode("browse")} className={`px-3 py-1 ${mode === "browse" ? "bg-cream text-wood-deep" : ""}`}>
                Procházet web
              </button>
            </div>
            <p className="text-cream/80">
              {mode === "edit" ? "Klikněte na text nebo fotku, kterou chcete změnit." : "Odkazy fungují, úpravy zůstávají rozpracované."}
            </p>
            <div className="ml-auto flex items-center gap-2">
              <span aria-live="polite" className="text-cream/80">
                {state === "saving" ? "Ukládám…" : state === "saved" ? "Uloženo na web" : state === "failed" ? "Uložit se nepodařilo" : changeCount ? `Změny: ${changeCount}` : ""}
              </span>
              {changeCount > 0 && (
                <button type="button" onClick={discard} className="rounded-md px-3 py-1.5 ring-1 ring-cream/40 hover:bg-cream/10">
                  Zahodit
                </button>
              )}
              <button
                type="button"
                disabled={!changeCount || state === "saving"}
                onClick={save}
                className="rounded-md bg-olive px-4 py-1.5 font-semibold text-cream disabled:opacity-50"
              >
                Uložit
              </button>
              <Link href="/admin/oprava-stranek" onClick={() => sessionStorage.removeItem(EDIT_FLAG)} className="px-2 underline underline-offset-4">
                Administrace
              </Link>
              <button type="button" onClick={exit} className="px-2 underline underline-offset-4">Ukončit</button>
            </div>
          </>
        ) : (
          <p>
            Nejste přihlášení.{" "}
            <Link href="/admin/login" className="underline underline-offset-4">Přihlaste se do administrace</Link> a otevřete stránku znovu.
          </p>
        )}
      </div>

      {picking && (
        <ImagePicker
          original={picking}
          shown={preview[picking] ?? liveImage(picking)}
          onPick={(src) => {
            setPreview({ ...preview, [picking]: src });
            setState("idle");
          }}
          onClose={() => setPicking(null)}
        />
      )}

      {editing && (
        <div className="ml-auto mt-2 mr-2 w-[min(28rem,calc(100%-1rem))] rounded-md bg-cream p-4 text-wood-deep shadow-xl ring-1 ring-wood-light">
          <label className="block">
            <span className="field-label">Text na stránce</span>
            <textarea
              autoFocus
              lang={locale}
              value={draft}
              rows={Math.min(10, Math.max(2, Math.ceil(draft.length / 45)))}
              onChange={(e) => change(e.target.value)}
              className="field-input resize-y"
            />
          </label>
          {problem && <p role="alert" className="mt-2 font-semibold text-brick">{problem}</p>}
          {editing.length > 1 && <p className="mt-2 text-sm text-wood-dark">Stejný text je na webu na {editing.length} místech, změní se všude.</p>}
          <div className="mt-3 flex flex-wrap gap-3">
            <button type="button" onClick={() => setEditing(null)} className="btn-primary btn-small">Hotovo</button>
            {defaults && norm(draft) !== norm(defaults[editing[0]]) && (
              <button type="button" onClick={() => change(defaults[editing[0]])} className="text-link cursor-pointer">Vrátit původní text</button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/** Výběr fotky místo té, na kterou správce klikl. Novou fotku jde nahrát rovnou tady. */
function ImagePicker({ original, shown, onPick, onClose }: {
  original: string;
  shown: string;
  onPick: (src: string) => void;
  onClose: () => void;
}) {
  const [photos, setPhotos] = useState<Photo[] | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminGet<{ photos: Photo[] }>("photos")
      .then((data) => setPhotos(data.photos))
      .catch((cause) => {
        setPhotos([]);
        setError(errorText(cause));
      });
  }, []);

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    setError(null);
    try {
      let last: Photo | null = null;
      for (const file of files) {
        last = await uploadPhoto(file);
        setPhotos((all) => [last!, ...(all ?? [])]);
      }
      if (last) onPick(last.url);
    } catch (cause) {
      setError(cause instanceof SendError ? errorText(cause) : (cause as Error).message);
    } finally {
      setUploading(false);
    }
  }

  const tile = (src: string, label: string) => (
    <li key={src}>
      <button
        type="button"
        onClick={() => onPick(src)}
        aria-pressed={src === shown}
        aria-label={label}
        className={`relative block aspect-[4/3] w-full overflow-hidden rounded ring-offset-2 ${src === shown ? "ring-4 ring-olive" : "hover:ring-2 hover:ring-wood-light"}`}
      >
        <Image src={src} alt="" fill sizes="120px" className="object-cover" />
      </button>
    </li>
  );

  return (
    <div className="ml-auto mt-2 mr-2 flex max-h-[calc(100vh-5rem)] w-[min(32rem,calc(100%-1rem))] flex-col rounded-md bg-cream text-wood-deep shadow-xl ring-1 ring-wood-light">
      <div className="flex items-start gap-4 border-b border-wood-light/40 p-4">
        <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded bg-paper-dark">
          <Image src={shown} alt="" fill sizes="112px" className="object-cover" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-semibold">Vyměnit fotku</p>
          <p className="text-sm text-wood-dark">Vyberte jinou fotku, na stránce se hned ukáže. Pak dejte Uložit.</p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <label className="btn-primary btn-small cursor-pointer">
              {uploading ? "Nahrávám…" : "Nahrát novou fotku"}
              <input type="file" accept="image/*" multiple disabled={uploading} onChange={(e) => upload(e.target.files)} className="sr-only" />
            </label>
            {shown !== original && (
              <button type="button" onClick={() => onPick(original)} className="text-link cursor-pointer">Vrátit původní fotku</button>
            )}
          </div>
        </div>
        <button type="button" onClick={onClose} aria-label="Zavřít" className="text-2xl leading-none">×</button>
      </div>
      {error && <p role="alert" className="px-4 pt-3 font-semibold text-brick">{error}</p>}
      <div className="overflow-y-auto p-4">
        <p className="field-label">Nahrané fotky</p>
        {photos === null ? (
          <p className="text-wood-dark">Načítám…</p>
        ) : photos.length === 0 ? (
          <p className="text-wood-dark">Zatím žádné. Nahrajte je tlačítkem nahoře nebo v administraci v části Fotky.</p>
        ) : (
          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">{photos.map((photo) => tile(photo.url, photo.name))}</ul>
        )}
        <p className="field-label mt-5">Fotky webu</p>
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">{sitePhotos.map((src) => tile(src, src.split("/").pop()!))}</ul>
      </div>
    </div>
  );
}
