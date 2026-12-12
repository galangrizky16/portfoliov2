import type { Metadata } from "next";

import SiteNav from "@/components/site-nav";
import PendidikanView from "./pendidikan-view";

export const metadata: Metadata = {
  title: "Pendidikan",
  description:
    "Pendidikan Shiva Alni Kaisiepo: S1 Pendidikan Administrasi Perkantoran UNJ (2024–sekarang) dan Bisnis Konstruksi dan Properti SMK Negeri 1 Jakarta (2021–2024).",
};

/* Pendidikan: dua riwayat sekolah dari CV. Kerangka halaman dirender di
   server; bahasa berjalan di klien. */
export default function PendidikanPage() {
  return (
    <>
      <SiteNav />
      <PendidikanView />
    </>
  );
}
