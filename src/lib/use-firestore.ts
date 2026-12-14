"use client";

import { useEffect, useState } from "react";
import { collection, doc, onSnapshot, query, where } from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase";

export type LoadState = "loading" | "ready" | "error";

/** Živý seznam: nová rezervace nebo zpráva se objeví bez obnovení stránky. `name` null nic nečte. */
export function useCollection<T extends { id: string }>(name: string | null, pendingOnly = false) {
  const [items, setItems] = useState<T[]>([]);
  const [state, setState] = useState<LoadState>("loading");

  useEffect(() => {
    if (!name) return;
    const ref = collection(getFirebaseDb(), name);
    return onSnapshot(
      pendingOnly ? query(ref, where("status", "==", "pending")) : query(ref),
      (snap) => {
        setItems(snap.docs.map((d) => ({ ...d.data(), id: d.id }) as T));
        setState("ready");
      },
      (error) => {
        console.warn(error);
        setState("error");
      }
    );
  }, [name, pendingOnly]);

  return { items, state };
}

export function useDocument<T>(path: string) {
  const [data, setData] = useState<T | null>(null);
  const [state, setState] = useState<LoadState>("loading");

  useEffect(
    () =>
      onSnapshot(
        doc(getFirebaseDb(), path),
        (snap) => {
          setData(snap.exists() ? (snap.data() as T) : null);
          setState("ready");
        },
        (error) => {
          console.warn(error);
          setState("error");
        }
      ),
    [path]
  );

  return { data, state };
}

/** Firestore odmítá hodnotu undefined, tohle ji vynechá. */
export const plain = <T,>(value: T): T => JSON.parse(JSON.stringify(value));
