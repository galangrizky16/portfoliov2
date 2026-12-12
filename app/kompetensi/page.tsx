import type { Metadata } from "next";

import SiteNav from "@/components/site-nav";
import KompetensiView from "./kompetensi-view";

export const metadata: Metadata = {
  title: "Kompetensi",
  description:
    "Enam kompetensi Shiva Alni Kaisiepo beserta buktinya: pengarsipan, rekap dokumen, penyusunan SOP, flowchart proses, registrasi pengunjung, dan koordinasi acara.",
};

/* Kompetensi: keterampilan dari CV, masing-masing disandingkan dengan
   tempat keterampilan itu pernah dipakai. Kerangka halaman dirender di
   server; bahasa berjalan di klien seperti halaman lain. */
export default function KompetensiPage() {
  return (
    <>
      <SiteNav />
      <KompetensiView />
    </>
  );
}
