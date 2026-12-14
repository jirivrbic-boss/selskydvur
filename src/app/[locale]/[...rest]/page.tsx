import { notFound } from "next/navigation";

/** Neznámá adresa: ukáže se stránka 404 v jazyce webu. */
export default function UnknownPage() {
  notFound();
}
