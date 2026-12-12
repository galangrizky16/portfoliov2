import type { Metadata } from "next";

import SiteNav from "@/components/site-nav";
import AboutView from "./about-view";

export const metadata: Metadata = {
  title: "Tentang",
  description:
    "Shiva Alni Kaisiepo, mahasiswi Pendidikan Administrasi Perkantoran UNJ: pengarsipan dokumen, penyusunan SOP, rekap PO & SPK, dan koordinasi acara.",
};

/* Tentang: satu lembar profil — penjelasan tentang Shiva dan tanda tangannya.
   Kerangka halaman dirender di server; bahasa dan animasi tanda tangan
   berjalan di klien. */
export default function AboutPage() {
  return (
    <>
      <SiteNav />
      {/* Tanpa JavaScript, tanda tangan dan paragraf langsung tampil penuh. */}
      <noscript
        dangerouslySetInnerHTML={{
          __html:
            "<style>[data-ink]{clip-path:none!important;animation:none!important}[data-anim]{opacity:1!important;transform:none!important}</style>",
        }}
      />
      <AboutView />
    </>
  );
}
