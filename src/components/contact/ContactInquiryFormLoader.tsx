"use client";

import dynamic from "next/dynamic";

export const ContactInquiryFormLoader = dynamic(
  () => import("@/components/contact/ContactInquiryForm").then((m) => m.ContactInquiryForm),
  { ssr: false, loading: () => <p className="text-sm text-wood-dark/60">Načítání formuláře…</p> }
);
