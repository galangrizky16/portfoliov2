import type { Metadata } from "next";
import { Alex_Brush, Geist_Mono, Manrope } from "next/font/google";

import CursorLayer from "@/components/cursor-layer";
import { PageTransition, RouteProgress } from "@/components/page-transition";
import "./globals.css";
import "./motion.css";

/* Manrope memimpin teks dan judul: satu keluarga untuk seluruh halaman,
   dengan Geist Mono hanya untuk label kecil. */
const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

/* Huruf sambung hanya untuk tanda tangan di halaman Tentang: satu kata,
   satu warna tinta, tanpa dekorasi lain. */
const alexBrush = Alex_Brush({
  variable: "--font-script",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://shivaalni.example.com"),
  title: {
    default: "Shiva Alni Kaisiepo | Administrasi Perkantoran & Event Coordinator",
    template: "%s | Shiva Alni Kaisiepo",
  },
  description:
    "Portofolio Shiva Alni Kaisiepo, mahasiswi Pendidikan Administrasi Perkantoran UNJ: pengarsipan dokumen, penyusunan SOP, rekap PO & SPK, dan koordinasi acara.",
  openGraph: {
    type: "profile",
    locale: "id_ID",
    siteName: "Shiva Alni Kaisiepo",
    title: "Shiva Alni Kaisiepo | Administrasi Perkantoran & Event Coordinator",
    description:
      "Pengarsipan dokumen, penyusunan SOP, rekap PO & SPK, dan koordinasi acara.",
    images: [{ url: "/shiva.webp", width: 1200, height: 1200, alt: "Shiva Alni Kaisiepo" }],
  },
  robots: { index: true, follow: true },
};

/* Static constant, no interpolation: runs before the first paint, so a
   dark-mode visitor never sees a white flash and a returning visitor never
   sees the start screen flash in and out. Same whitelist as readTheme() and
   readIntro(). */
const BOOT_SCRIPT = `(function(){try{var t=localStorage.getItem("portfolio.theme");if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.dataset.theme=t}catch(e){}try{var s=sessionStorage.getItem("portfolio.intro")==="done"||window.location.hash.length>1;document.documentElement.dataset.intro=s?"done":"pending";if(s)document.documentElement.dataset.introReady="true"}catch(e){document.documentElement.dataset.intro="done";document.documentElement.dataset.introReady="true"}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      data-radius="soft"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${manrope.variable} ${geistMono.variable} ${alexBrush.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
      </head>
      <body>
        {/* Lewati navigasi: perhentian Tab pertama langsung ke isi halaman. */}
        <a href="#isi" className="skipLink">
          Lewati ke isi
        </a>
        <RouteProgress />
        {children}
        {/* Dua lapisan dekoratif di atas isi: tirai transisi rute dan
            sorotan kursor. Keduanya `aria-hidden` dan tidak menangkap klik
            kecuali saat tirai sedang menutup. */}
        <PageTransition />
        <CursorLayer />
      </body>
    </html>
  );
}
