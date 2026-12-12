import type { Metadata } from "next";

import SiteNav from "@/components/site-nav";
import OrganisasiView from "./organisasi-view";

export const metadata: Metadata = {
  title: "Organisasi",
  description:
    "Lima kepanitiaan Shiva Alni Kaisiepo di FEB UNJ dan Comdev 2025–2026: sponsorship, konsumsi, dana ekonomi kreatif, acara, dan logistik.",
};

/* Organisasi: daftar kepanitiaan dari CV. Kerangka halaman dirender di
   server; bahasa berjalan di klien seperti halaman lain. */
export default function OrganisasiPage() {
  return (
    <>
      <SiteNav />
      <OrganisasiView />
    </>
  );
}
