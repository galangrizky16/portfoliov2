/* ------------------------------------------------------------------ klien
   Hanya blok ini yang perlu disentuh saat data klien berubah. Semua isi
   diambil dari "CV SHIVA ALNI KAISIEPO.pdf" — tidak ada yang dikarang.
   `photo` diisi path ke foto asli di /public; selama kosong, disc
   menampilkan inisial. */
export type Copy = { id: string; en: string };

export const CLIENT = {
  name: "Shiva Alni Kaisiepo",
  /* Bukan programmer: mahasiswi administrasi perkantoran yang memegang
     administrasi, dokumentasi, dan koordinasi acara. */
  role: {
    id: "Administrasi Perkantoran & Event Coordinator",
    en: "Office Administration & Event Coordinator",
  } as Copy,
  focus: {
    id: "S1 Pendidikan Administrasi Perkantoran · Universitas Negeri Jakarta",
    en: "Office Administration Education · Universitas Negeri Jakarta",
  } as Copy,
  location: { id: "Jakarta, Indonesia", en: "Jakarta, Indonesia" } as Copy,
  availability: {
    id: "Terbuka untuk magang & posisi administrasi",
    en: "Open to internships & administration roles",
  } as Copy,
  photo: "/shiva.webp",
  /* Foto potret dipotong persegi di dalam lingkaran; titik fokusnya
     digeser ke atas sedikit supaya wajah, bukan dada, yang di tengah. */
  photoPosition: "50% 44%",
  cv: "/CV SHIVA ALNI KAISIEPO.pdf",
  contact: {
    phone: "+62 882 9417 6872",
    /* Bentuk yang bisa diklik di ponsel: tanpa spasi, dengan awalan +62. */
    phoneHref: "tel:+6288294176872",
    /* Satu nomor yang sama, dikelompokkan supaya mudah dibaca ulang. */
    phoneDisplay: "+62 882 9417 6872",
    email: "shiva.alni06@gmail.com",
    campusEmail: "shiva.alni@mhs.unj.ac.id",
    linkedin: "https://www.linkedin.com/in/shivaalnikaisiepo",
    linkedinLabel: "linkedin.com/in/shivaalnikaisiepo",
  },
};

/* --------------------------------------------------------------- menu
   Satu sumber untuk navbar dan footer. Urutan sengaja mengikuti cara HRD
   membaca: kenali orangnya, lihat bukti, lalu hubungi. */
export const NAV = [
  { key: "beranda", href: "/", label: { id: "Beranda", en: "Home" } },
  { key: "tentang", href: "/tentang", label: { id: "Tentang", en: "About" } },
  {
    key: "organisasi",
    href: "/organisasi",
    label: { id: "Organisasi", en: "Organization" },
  },
  {
    key: "kompetensi",
    href: "/kompetensi",
    label: { id: "Kompetensi", en: "Competencies" },
  },
  {
    key: "pendidikan",
    href: "/pendidikan",
    label: { id: "Pendidikan", en: "Education" },
  },
  { key: "kontak", href: "/kontak", label: { id: "Kontak", en: "Contact" } },
] as const;
