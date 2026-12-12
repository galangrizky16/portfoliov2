import type { Copy } from "../components/client";

/* ------------------------------------------------------------------- CV
   Seluruh isi file ini berasal dari "CV SHIVA ALNI KAISIEPO.pdf". Yang
   ditambahkan hanya struktur: pengelompokan, label periode, dan jenis
   kegiatan. Jangan menambah pencapaian, angka, atau klien yang tidak ada di
   CV. Baris bertanda `note` adalah tempat menuliskan detail tambahan nanti. */

export type Kind = "kerja" | "organisasi" | "acara" | "pendidikan";

export type Entry = {
  role: Copy;
  org: string;
  place?: string;
  start: string;
  end: string;
  /* Sudah dihitung dari tanggal di CV; dipakai sebagai chip ringkas. */
  span?: Copy;
  kind: Kind;
  points: Copy[];
  tags?: string[];
};

/* ------------------------------------------------------------- pengalaman
   Urut terbaru di atas. Tiga entri teratas adalah pengalaman kerja formal
   (PKL, magang, lalu dua acara 2026). */
export const EXPERIENCE: Entry[] = [
  {
    role: { id: "Coordinator Visitor", en: "Visitor Coordinator" },
    org: "Asia Fashion Show 2026",
    start: "Agu 2026",
    end: "Sep 2026",
    span: { id: "1 bulan", en: "1 month" },
    kind: "acara",
    points: [
      {
        id: "Mengkoordinasikan dan mengarahkan pengunjung selama acara berlangsung.",
        en: "Coordinated and directed visitors throughout the event.",
      },
      {
        id: "Membantu proses registrasi peserta di area masuk.",
        en: "Assisted the attendee registration process at the entrance.",
      },
      {
        id: "Memberikan informasi terkait acara dan menangani kebutuhan pengunjung dengan cepat serta komunikatif.",
        en: "Provided event information and handled visitor needs quickly and communicatively.",
      },
    ],
    tags: ["Koordinasi", "Registrasi", "Layanan Pengunjung"],
  },
  {
    role: { id: "Coordinator Visitor", en: "Visitor Coordinator" },
    org: "Asia Building Expo 2026",
    start: "Agu 2026",
    end: "Sep 2026",
    span: { id: "1 bulan", en: "1 month" },
    kind: "acara",
    points: [
      {
        id: "Mengkoordinasikan dan mengarahkan pengunjung selama pameran.",
        en: "Coordinated and directed visitors throughout the exhibition.",
      },
      {
        id: "Membantu proses registrasi dan memberikan informasi area serta kegiatan pameran.",
        en: "Assisted registration and provided information on exhibition areas and activities.",
      },
      {
        id: "Berkoordinasi dengan tim untuk memastikan kegiatan berjalan tertib dan lancar.",
        en: "Coordinated with the team to keep operations orderly and on schedule.",
      },
    ],
    tags: ["Koordinasi", "Registrasi", "Ketertiban Acara"],
  },
  {
    role: { id: "Magang Mandiri", en: "Independent Internship" },
    org: "PT Aero Globe Indonesia (Garuda Indonesia)",
    start: "Jul 2025",
    end: "Agu 2025",
    span: { id: "2 bulan", en: "2 months" },
    kind: "kerja",
    points: [
      {
        id: "Menyusun draft revisi dua Standar Operasional Prosedur (SOP) di unit Risk Management & Business Support.",
        en: "Drafted revisions for two Standard Operating Procedures (SOPs) in the Risk Management & Business Support unit.",
      },
      {
        id: "Membuat flowchart alur kerja sebagai bagian dari penyempurnaan proses kerja unit.",
        en: "Produced workflow flowcharts as part of the unit's process improvement.",
      },
    ],
    tags: ["SOP", "Flowchart", "Dokumentasi Proses"],
  },
  {
    role: { id: "Praktik Kerja Lapangan", en: "Internship" },
    org: "PT Dutalaras Indah",
    start: "Jan 2023",
    end: "Jun 2023",
    span: { id: "6 bulan", en: "6 months" },
    kind: "kerja",
    points: [
      {
        id: "Merekap Purchase Order (PO) dan Surat Perintah Kerja (SPK) vendor.",
        en: "Recapped vendor Purchase Orders (PO) and Work Orders (SPK).",
      },
      {
        id: "Mengarsipkan dokumen secara sistematis berdasarkan proyek atau klien.",
        en: "Filed documents systematically by project or client.",
      },
      {
        id: "Menyusun arsip agar pencarian dan pengelolaan dokumen lebih mudah.",
        en: "Structured the archive so documents were easier to find and manage.",
      },
    ],
    tags: ["Arsip", "PO & SPK", "Pengelolaan Dokumen"],
  },
];

/* ------------------------------------------------------------ organisasi
   Seluruh entri berasal dari bagian "Pengalaman Organisasi" di CV. */
export const ORGANIZATION: Entry[] = [
  {
    role: {
      id: "Staf Sponsor, Panitia “BOOST”",
      en: "Sponsorship Staff, “BOOST” Committee",
    },
    org: "Universitas Negeri Jakarta",
    start: "Jan 2026",
    end: "Jun 2026",
    span: { id: "6 bulan", en: "6 months" },
    kind: "organisasi",
    points: [
      {
        id: "Bertanggung jawab pada kebutuhan sponsor untuk acara Building Opportunities & Outstanding Skills for Tomorrow.",
        en: "Handled sponsor needs for Building Opportunities & Outstanding Skills for Tomorrow.",
      },
    ],
    tags: ["Sponsorship", "Relasi Eksternal"],
  },
  {
    role: {
      id: "Staf Konsumsi, Panitia “Gathering with Satya Widya”",
      en: "Logistics & Catering Staff, “Gathering with Satya Widya”",
    },
    org: "Universitas Negeri Jakarta",
    start: "Mar 2025",
    end: "Des 2025",
    span: { id: "10 bulan", en: "10 months" },
    kind: "organisasi",
    points: [
      {
        id: "Mengelola kebutuhan konsumsi panitia dan peserta sepanjang rangkaian acara.",
        en: "Managed catering needs for the committee and attendees across the event.",
      },
    ],
    tags: ["Konsumsi", "Perencanaan"],
  },
  {
    role: {
      id: "Staf Dana Ekonomi Kreatif, Comdev FEB UNJ 2025",
      en: "Creative Economy Fund Staff, Comdev FEB UNJ 2025",
    },
    org: "Comdev FEB UNJ",
    start: "2025",
    end: "2025",
    kind: "organisasi",
    points: [
      {
        id: "Mendukung pengelolaan dana program kerja ekonomi kreatif.",
        en: "Supported fund management for creative economy programs.",
      },
      {
        id: "Terlibat sebagai staf logistik pada “Direction X Juara Program”.",
        en: "Served as logistics staff for “Direction X Juara Program”.",
      },
      {
        id: "Terlibat sebagai staf acara pada “Excelora X Pioneer”.",
        en: "Served as event staff for “Excelora X Pioneer”.",
      },
    ],
    tags: ["Dana", "Logistik", "Acara"],
  },
  {
    role: {
      id: "Staf Acara, “DISWIPOL”",
      en: "Event Staff, “DISWIPOL”",
    },
    org: "Diskusi With Sospol FEB UNJ 2025",
    start: "2025",
    end: "2025",
    kind: "organisasi",
    points: [
      {
        id: "Membantu persiapan dan jalannya diskusi publik bersama narasumber.",
        en: "Assisted preparation and execution of the public discussion with speakers.",
      },
    ],
    tags: ["Acara", "Diskusi Publik"],
  },
  {
    role: {
      id: "Staf Logistik, “Open Recruitment Staf and Volunteer”",
      en: "Logistics Staff, “Open Recruitment Staff and Volunteer”",
    },
    org: "Comdev FEB UNJ 2026",
    start: "2026",
    end: "2026",
    kind: "organisasi",
    points: [
      {
        id: "Menyiapkan kebutuhan logistik rangkaian rekrutmen staf dan volunteer.",
        en: "Prepared logistics for the staff and volunteer recruitment series.",
      },
    ],
    tags: ["Logistik", "Rekrutmen"],
  },
];

/* -------------------------------------------------------------- pendidikan */
export const EDUCATION: Entry[] = [
  {
    role: {
      id: "S1 Pendidikan Administrasi Perkantoran",
      en: "B.Ed. Office Administration Education",
    },
    org: "Universitas Negeri Jakarta",
    place: "Jakarta",
    start: "Sep 2024",
    end: "Sekarang",
    kind: "pendidikan",
    points: [
      {
        id: "Mahasiswi aktif pada Program Studi Pendidikan Administrasi Perkantoran.",
        en: "Active student in the Office Administration Education program.",
      },
    ],
  },
  {
    role: {
      id: "Bisnis Konstruksi dan Properti",
      en: "Construction & Property Business",
    },
    org: "SMK Negeri 1 Jakarta",
    place: "Jakarta",
    start: "Jul 2021",
    end: "Jul 2024",
    kind: "pendidikan",
    points: [],
  },
];

/* ---------------------------------------------------------------- keahlian
   Dari bagian "Informasi Tambahan" di CV. Dikelompokkan supaya mudah
   dipindai; tidak ada level persentase karena tidak bisa dibuktikan. */
export const SKILLS: { title: Copy; items: Copy[] }[] = [
  {
    title: { id: "Administrasi", en: "Administration" },
    items: [
      { id: "Pengarsipan dokumen", en: "Document archiving" },
      { id: "Rekap Purchase Order & SPK", en: "PO & work-order recap" },
      { id: "Penyusunan SOP", en: "SOP drafting" },
      { id: "Pembuatan flowchart proses", en: "Process flowcharts" },
    ],
  },
  {
    title: { id: "Aplikasi", en: "Software" },
    items: [
      { id: "Microsoft Word", en: "Microsoft Word" },
      { id: "Microsoft Excel", en: "Microsoft Excel" },
      { id: "Aplikasi perkantoran lain", en: "Other office suites" },
    ],
  },
  {
    title: { id: "Koordinasi Acara", en: "Event Coordination" },
    items: [
      { id: "Registrasi & layanan pengunjung", en: "Registration & visitor service" },
      { id: "Konsumsi & logistik", en: "Catering & logistics" },
      { id: "Sponsorship", en: "Sponsorship" },
      { id: "Koordinasi tim", en: "Team coordination" },
    ],
  },
  {
    title: { id: "Sikap Kerja", en: "Work Attitude" },
    items: [
      { id: "Disiplin", en: "Discipline" },
      { id: "Jujur", en: "Integrity" },
      { id: "Bertanggung jawab", en: "Responsibility" },
      { id: "Komunikasi & kerja sama", en: "Communication & teamwork" },
    ],
  },
];

/* ----------------------------------------------------------------- angka
   Dihitung dari isi CV saja: 2 pengalaman kerja formal, 2 acara 2026,
   5 kepanitiaan organisasi, 2 institusi pendidikan. Boleh diubah kalau CV
   diperbarui. */
export const FACTS = [
  {
    value: "4",
    label: {
      id: "Pengalaman kerja & acara",
      en: "Work & event experience",
    },
  },
  {
    value: "5",
    label: { id: "Kepanitiaan organisasi", en: "Committee roles" },
  },
  {
    value: "2",
    label: { id: "Lembaga pendidikan", en: "Institutions" },
  },
  {
    value: "2024",
    label: { id: "Mulai kuliah di UNJ", en: "Started at UNJ" },
  },
];
