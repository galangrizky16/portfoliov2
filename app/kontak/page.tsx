import type { Metadata } from "next";

import SiteNav from "@/components/site-nav";
import KontakView from "./kontak-view";

export const metadata: Metadata = {
  title: "Kontak",
  description:
    "Hubungi Shiva Alni Kaisiepo lewat email, telepon, atau LinkedIn untuk magang dan posisi administrasi perkantoran.",
};

/* Kontak: saluran yang benar-benar dipakai, tanpa formulir yang menunggu
   balasan. Kerangka halaman dirender di server; bahasa berjalan di klien. */
export default function KontakPage() {
  return (
    <>
      <SiteNav />
      <KontakView />
    </>
  );
}
