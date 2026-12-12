import type { Copy } from "../components/client";

/* ------------------------------------------------------------- kompetensi
   Semua butir di sini dirangkai dari isi CV yang sama dengan Beranda,
   Tentang, dan Organisasi: arsip, SOP, dan acara. Tidak ada sertifikat,
   level persentase, atau alat yang tidak disebut di CV. `proof` menunjuk
   ke mana buktinya bisa dilihat, bukan angka karangan. */

export type Area = {
  index: string;
  title: Copy;
  lead: Copy;
  /* Bukti: di mana keterampilan ini pernah dipakai. */
  proof: Copy;
  where: { id: string; en: string };
  href: string;
  tools: string[];
};

export const AREAS: Area[] = [
  {
    index: "01",
    title: { id: "Pengarsipan dokumen", en: "Document archiving" },
    lead: {
      id: "Menyusun dokumen per proyek dan klien supaya satu lembar surat bisa ditemukan dalam hitungan detik, bukan hasil menebak.",
      en: "Filing documents by project and client so a single letter can be found in seconds, not guessed at.",
    },
    proof: {
      id: "Praktik Kerja Lapangan di PT Dutalaras Indah, Jan–Jun 2023.",
      en: "Internship at PT Dutalaras Indah, Jan–Jun 2023.",
    },
    where: { id: "PT Dutalaras Indah", en: "PT Dutalaras Indah" },
    href: "/tentang",
    tools: ["Purchase Order", "Surat Perintah Kerja", "Arsip proyek"],
  },
  {
    index: "02",
    title: { id: "Rekap dan pengelolaan dokumen", en: "Document recap and control" },
    lead: {
      id: "Merekap Purchase Order dan Surat Perintah Kerja vendor, lalu menjaga urutan dokumen tetap bisa dilacak per proyek atau per klien.",
      en: "Recapping vendor Purchase Orders and Work Orders, then keeping the document order traceable by project or client.",
    },
    proof: {
      id: "Rekap PO dan SPK vendor selama praktik kerja.",
      en: "Vendor PO and work-order recaps during the internship.",
    },
    where: { id: "PT Dutalaras Indah", en: "PT Dutalaras Indah" },
    href: "/tentang",
    tools: ["Microsoft Excel", "Purchase Order", "SPK"],
  },
  {
    index: "03",
    title: { id: "Penyusunan SOP", en: "SOP drafting" },
    lead: {
      id: "Menyusun draf revisi dua Standar Operasional Prosedur di unit Risk Management & Business Support, supaya pekerjaan tidak lagi bergantung pada ingatan satu orang.",
      en: "Drafted revisions for two Standard Operating Procedures in the Risk Management & Business Support unit, so the work no longer depends on one person's memory.",
    },
    proof: {
      id: "Magang mandiri di PT Aero Globe Indonesia (Garuda Indonesia), Jul–Agu 2025.",
      en: "Independent internship at PT Aero Globe Indonesia (Garuda Indonesia), Jul–Aug 2025.",
    },
    where: { id: "PT Aero Globe Indonesia", en: "PT Aero Globe Indonesia" },
    href: "/tentang",
    tools: ["Standar Operasional Prosedur", "Microsoft Word"],
  },
  {
    index: "04",
    title: { id: "Flowchart proses kerja", en: "Process flowcharts" },
    lead: {
      id: "Menggambar alur kerja sebagai bagan, supaya langkah yang tadinya hanya diingat orang bisa dibaca dan dijalankan siapa pun.",
      en: "Drawing workflows as diagrams, so steps that were once only remembered can be read and run by anyone.",
    },
    proof: {
      id: "Bagian dari penyempurnaan proses kerja unit Risk Management.",
      en: "Part of the Risk Management unit's process improvement.",
    },
    where: { id: "PT Aero Globe Indonesia", en: "PT Aero Globe Indonesia" },
    href: "/tentang",
    tools: ["Flowchart", "Dokumentasi proses"],
  },
  {
    index: "05",
    title: { id: "Registrasi dan layanan pengunjung", en: "Registration and visitor service" },
    lead: {
      id: "Menangani registrasi peserta di area masuk, mengarahkan pengunjung, dan menjawab kebutuhan mereka tanpa membuat antrean berhenti.",
      en: "Handling attendee registration at the entrance, directing visitors, and answering their needs without stalling the queue.",
    },
    proof: {
      id: "Asia Fashion Show 2026 dan Asia Building Expo 2026, Agu–Sep 2026.",
      en: "Asia Fashion Show 2026 and Asia Building Expo 2026, Aug–Sep 2026.",
    },
    where: { id: "Kemayoran, Jakarta", en: "Kemayoran, Jakarta" },
    href: "/organisasi",
    tools: ["Registrasi", "Layanan pengunjung", "Koordinasi lapangan"],
  },
  {
    index: "06",
    title: { id: "Koordinasi acara", en: "Event coordination" },
    lead: {
      id: "Memegang sponsorship, konsumsi, dana ekonomi kreatif, dan logistik di lima kepanitiaan, sambil tetap berkuliah.",
      en: "Holding sponsorship, catering, creative-economy funding, and logistics across five committees, all while studying.",
    },
    proof: {
      id: "Lima kepanitiaan di FEB UNJ dan Comdev, 2025–2026.",
      en: "Five committees at FEB UNJ and Comdev, 2025–2026.",
    },
    where: { id: "FEB UNJ & Comdev", en: "FEB UNJ & Comdev" },
    href: "/organisasi",
    tools: ["Sponsorship", "Konsumsi", "Logistik", "Pengelolaan dana"],
  },
];
