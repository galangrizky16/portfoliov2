"use client";

import {
  useEffect,
  useRef,
  useSyncExternalStore,
  type CSSProperties,
} from "react";

import { CLIENT } from "@/components/client";
import { useStage } from "@/components/motion";
import { readLang, subscribePrefs, type Lang } from "@/components/prefs";
import { useReducedMotion, useReveal } from "@/components/reveal";
import shared from "@/app/layout-shared.module.css";
import styles from "./about.module.css";

/* --------------------------------------------------------------- salinan
   Satu lembar: penjelasan tentang Shiva, lalu tanda tangannya. Semua isi
   berasal dari CV — arsip, SOP, dan acara — dirangkai sebagai kalimat orang
   pertama, bukan daftar. Versi Inggris mengikuti, bukan terjemahan kata per
   kata. */
type AboutCopy = {
  kicker: string;
  file: string;
  line1: string;
  line2: string;
  lead: string;
  letterLabel: string;
  paragraphs: string[];
  closing: string;
  signLabel: string;
  signName: string;
  signPlace: string;
  salute: string;
  journeyKicker: string;
  journeyFile: string;
  journeyTitle: string;
  journeyLead: string;
  journeyKm: string;
  journeyMap: string;
  journeyList: string;
};

const COPY: Record<Lang, AboutCopy> = {
  id: {
    kicker: "Tentang saya",
    file: "Berkas 01 / 2026",
    line1: "Rapi di belakang meja,",
    line2: "tenang di depan pintu.",
    lead: "Shiva Alni Kaisiepo, mahasiswi Pendidikan Administrasi Perkantoran UNJ. Saya menghabiskan hari kerja dengan arsip, SOP, dan rekap dokumen. Di hari acara, saya berdiri di pintu dan mengarahkan pengunjung.",
    letterLabel: "Catatan",
    paragraphs: [
      "Saya belajar tertib dari pekerjaan yang paling sepi, yaitu mengarsipkan. Di PT Dutalaras Indah, saya merekap Purchase Order dan Surat Perintah Kerja vendor, lalu menyusun dokumen per proyek dan klien. Prosesnya jarang dilihat orang, tapi hasilnya terasa saat satu lembar surat bisa ditemukan dalam hitungan detik.",
      "Dari merapikan, saya pindah ke menuliskan proses. Di PT Aero Globe Indonesia (Garuda Indonesia), saya menyusun draf revisi dua Standar Operasional Prosedur dan membuat flowchart alurnya. Tujuannya supaya pekerjaan yang tadinya bergantung pada ingatan satu orang bisa dijalankan siapa pun yang memegang dokumen itu.",
      "Di hari acara, saya mengambil sisi yang berlawanan. Registrasi, arah pengunjung, konsumsi, logistik, sponsor. Dua acara pada 2026 dan lima kepanitiaan mengajari saya bahwa koordinasi yang baik terasa seperti tidak ada, karena semuanya sudah di tempatnya sebelum ada yang bertanya.",
    ],
    closing:
      "Yang tersisa dari pekerjaan saya bukan cuma hasil yang rapi, tapi nama di lembar terakhirnya.",
    signLabel: "Tanda tangan",
    signName: "Shiva Alni",
    signPlace: "Jakarta · 2026",
    salute: "Hormat saya,",
    journeyKicker: "Perjalanan",
    journeyFile: "2021–2026",
    journeyTitle: "Lima perhentian, satu kota.",
    journeyLead:
      "Semuanya terjadi di Jakarta. Dari Pasar Baru turun ke Pasar Minggu, menyeberang ke Rawamangun, kembali ke Tebet, lalu berakhir di Kemayoran. Peta ini menelusuri urutannya.",
    journeyKm: "km ditempuh",
    journeyMap:
      "Peta Jakarta dengan lima perhentian: Pasar Baru, Pasar Minggu, Rawamangun, Tebet, dan Kemayoran",
    journeyList: "Perhentian, urut waktu",
  },
  en: {
    kicker: "About me",
    file: "File 01 / 2026",
    line1: "Order behind the desk,",
    line2: "calm at the door.",
    lead: "Shiva Alni Kaisiepo, an Office Administration Education student at Universitas Negeri Jakarta. I spend my working days with archives, SOPs, and document recaps. On event days I stand at the door, directing visitors.",
    letterLabel: "Note",
    paragraphs: [
      "I learned order from the quietest kind of work: filing. At PT Dutalaras Indah, I recapped vendor Purchase Orders and Work Orders, then filed documents by project and client. Nobody sees the process, but everyone feels the result when a single letter can be found in seconds.",
      "From tidying, I moved to writing processes down. At PT Aero Globe Indonesia (Garuda Indonesia), I drafted revisions for two Standard Operating Procedures and produced their workflow flowcharts. The aim was to make work that once depended on one person's memory runnable by anyone holding the document.",
      "On event days, I take the opposite side. Registration, visitor directions, catering, logistics, sponsorship. Two events in 2026 and five committee roles taught me that good coordination feels like nothing at all, because everything is already in place before anyone asks.",
    ],
    closing:
      "What I leave behind is not just tidy work, but my name on the last page.",
    signLabel: "Signature",
    signName: "Shiva Alni",
    signPlace: "Jakarta · 2026",
    salute: "Sincerely,",
    journeyKicker: "Journey",
    journeyFile: "2021–2026",
    journeyTitle: "Five stops, one city.",
    journeyLead:
      "All of it in Jakarta. From Pasar Baru down to Pasar Minggu, across to Rawamangun, back to Tebet, and finally Kemayoran. This map traces the order.",
    journeyKm: "km travelled",
    journeyMap:
      "Map of Jakarta with five stops: Pasar Baru, Pasar Minggu, Rawamangun, Tebet, and Kemayoran",
    journeyList: "Stops, in order",
  },
};

/* ------------------------------------------------------------- perjalanan
   Lima perhentian dari CV, urut waktu. `x`/`y` adalah koordinat di dalam
   bidang peta 720 × 900 — satu ruang dengan garis pantai, jalur, dan
   pesawat, jadi semuanya bergerak di atas gambar yang sama. */
type Line = Record<Lang, string>;

type Stop = {
  year: string;
  years: Line;
  where: Line;
  place: Line;
  org: string;
  role: Line;
  text: Line;
  facts: Record<Lang, string[]>;
  x: number;
  y: number;
  label: string;
};

/* Proyeksi peta: satu jendela koordinat ke bidang 720 × 900 dengan skala
   sama untuk kedua sumbu (±42 px/km). Dipakai di bawah untuk menghitung
   posisi setiap perhentian dari lintang/bujurnya, dan oleh garis pantai,
   sungai, serta jalan yang digambar sesudahnya. */
const MAP = { lon0: 106.771, lat0: -6.09, ppd: 4615 };

const mx = (lon: number) => Math.round((lon - MAP.lon0) * MAP.ppd * 10) / 10;
const my = (lat: number) => Math.round((MAP.lat0 - lat) * MAP.ppd * 10) / 10;

/* Koordinat tiap perhentian diambil dari alamat resminya: SMKN 1 di Pasar
   Baru, Dutalaras di Pejaten, UNJ di Rawamangun, Aero Globe di Tebet,
   pameran di Kemayoran. */
const JOURNEY: Stop[] = [
  {
    year: "2021",
    years: { id: "2021–2024", en: "2021–2024" },
    where: { id: "Sekolah menengah", en: "High school" },
    place: {
      id: "Pasar Baru · Jakarta Pusat",
      en: "Pasar Baru · Central Jakarta",
    },
    org: "SMK Negeri 1 Jakarta",
    role: {
      id: "Bisnis Konstruksi dan Properti",
      en: "Construction & Property Business",
    },
    text: {
      id: "Tiga tahun di jurusan bangunan, di tengah kota, sebelum pindah ke administrasi perkantoran di bangku kuliah.",
      en: "Three years in construction business, in the middle of the city, before moving to office administration at university.",
    },
    facts: {
      id: ["3 tahun", "Jurusan bangunan"],
      en: ["3 years", "Built environment"],
    },
    x: mx(106.836977),
    y: my(-6.167418),
    label: "SMKN 1",
  },
  {
    year: "2023",
    years: { id: "Jan–Jun 2023", en: "Jan–Jun 2023" },
    where: { id: "Praktik kerja", en: "Internship" },
    place: {
      id: "Pasar Minggu · Jakarta Selatan",
      en: "Pasar Minggu · South Jakarta",
    },
    org: "PT Dutalaras Indah",
    role: { id: "Praktik Kerja Lapangan", en: "Internship" },
    text: {
      id: "Enam bulan mengurus arsip: merekap Purchase Order dan Surat Perintah Kerja vendor, lalu menyusun dokumen per proyek dan klien.",
      en: "Six months in the archive: recapping vendor Purchase Orders and Work Orders, then filing documents by project and client.",
    },
    facts: {
      id: ["6 bulan", "Arsip PO & SPK"],
      en: ["6 months", "PO & work orders"],
    },
    x: mx(106.845),
    y: my(-6.276),
    label: "Dutalaras",
  },
  {
    year: "2024",
    years: { id: "Sep 2024–kini", en: "Sep 2024–now" },
    where: { id: "Kuliah", en: "University" },
    place: {
      id: "Rawamangun · Jakarta Timur",
      en: "Rawamangun · East Jakarta",
    },
    org: "Universitas Negeri Jakarta",
    role: {
      id: "S1 Pendidikan Administrasi Perkantoran",
      en: "B.Ed. Office Administration Education",
    },
    text: {
      id: "Mulai kuliah di UNJ dan mempelajari administrasi perkantoran secara formal, sambil mengambil kepanitiaan di kampus.",
      en: "Started at UNJ to study office administration formally, while taking on committee roles on campus.",
    },
    facts: {
      id: ["Sejak Sep 2024", "FEB UNJ"],
      en: ["Since Sep 2024", "FEB UNJ"],
    },
    x: mx(106.878324),
    y: my(-6.194759),
    label: "UNJ",
  },
  {
    year: "2025",
    years: { id: "Jul–Agu 2025", en: "Jul–Aug 2025" },
    where: { id: "Magang", en: "Internship" },
    place: {
      id: "Tebet · Jakarta Selatan",
      en: "Tebet · South Jakarta",
    },
    org: "PT Aero Globe Indonesia",
    role: {
      id: "Garuda Indonesia · Risk Management & Business Support",
      en: "Garuda Indonesia · Risk Management & Business Support",
    },
    text: {
      id: "Menyusun draf revisi dua SOP dan flowchart alurnya, supaya pekerjaan yang tadinya bergantung pada ingatan satu orang bisa dijalankan siapa pun.",
      en: "Drafted revisions for two SOPs and their workflow flowcharts, so work that once relied on one person's memory could be run by anyone.",
    },
    facts: {
      id: ["2 bulan", "Dua SOP"],
      en: ["2 months", "Two SOPs"],
    },
    x: mx(106.84),
    y: my(-6.227),
    label: "Aero Globe",
  },
  {
    year: "2026",
    years: { id: "Agu–Sep 2026", en: "Aug–Sep 2026" },
    where: { id: "Acara", en: "Events" },
    place: {
      id: "Kemayoran · Jakarta Pusat",
      en: "Kemayoran · Central Jakarta",
    },
    org: "Asia Building Expo & Asia Fashion Show 2026",
    role: { id: "Coordinator Visitor", en: "Visitor Coordinator" },
    text: {
      id: "Dua pameran di Kemayoran: registrasi, mengarahkan pengunjung, dan menjaga area masuk tetap tertib.",
      en: "Two exhibitions in Kemayoran: registration, directing visitors, and keeping the entrance orderly.",
    },
    facts: {
      id: ["Dua pameran", "Registrasi & pengunjung"],
      en: ["Two exhibitions", "Registration & visitors"],
    },
    x: mx(106.84534),
    y: my(-6.15184),
    label: "ABE · AFS",
  },
];

/* ------------------------------------------------------------------- peta
   Peta Jakarta, bukan karangan: garis pantai, Ciliwung, dua kanal banjir,
   dan tiga jalan arteri, semuanya pada jendela koordinat yang sama dengan
   perhentian di atas. Tidak ada gunung atau awan karangan. */

/* Garis pantai: Kamal (kiri) naik ke Pluit, menjorok ke muara Ciliwung di
   Kota Tua, menyusuri Ancol, lalu Tanjung Priok sampai Marunda (kanan). */
const COAST =
  "M -20 22 C 26 36 66 56 101 69 C 128 79 148 116 160 146 C 164 156 170 166 182 161 C 202 152 234 141 272 139 C 312 137 338 119 365 106 C 406 87 454 73 503 69 C 570 62 642 44 706 24 L 760 4";

const LAND = `${COAST} L 760 940 L -20 940 Z`;

/* Pulau-pulau kecil di teluk, sejajar Ancol. */
const ISLETS = [
  "M 296 92 C 300 81 318 78 324 87 C 328 94 318 100 306 100 C 297 100 292 97 296 92 Z",
  "M 340 62 C 344 54 356 52 360 59 C 363 65 355 69 346 69 C 339 69 336 66 340 62 Z",
];

/* Ciliwung: masuk dari selatan di Kalibata, membelok ke Manggarai, lalu
   menyusuri Karet dan Gunung Sahari sebelum bermuara di Kota Tua. */
const RIVER =
  "M 318 923 C 320 850 330 800 337 766 C 348 700 358 620 365 554 C 368 520 300 520 250 512 C 220 508 222 470 240 429 C 258 390 292 360 300 323 C 306 296 272 250 259 222 C 246 196 200 178 171 162";

/* Kanal Banjir Barat (Pluit–Karet) dan Kanal Banjir Timur (Priok–Cawang). */
const CANALS = [
  "M 111 115 C 104 200 92 300 88 369 C 84 430 130 490 180 531",
  "M 549 92 C 600 180 632 280 642 369 C 650 450 540 580 457 669",
];

/* Tiga arteri yang benar-benar membentuk kota: Thamrin–Sudirman,
   Gatot Subroto, dan Ahmad Yani–Pulogadung. */
const ROADS = [
  "M 194 207 C 210 280 236 330 240 360 L 240 461 C 238 520 218 560 203 600 C 186 640 160 680 134 711 C 100 760 70 850 42 923",
  "M 203 600 C 230 630 250 645 272 655 C 330 678 400 690 457 692 C 490 694 520 702 549 738",
  "M 457 692 C 457 650 457 620 457 600 C 470 550 490 510 503 485 C 535 440 570 410 595 392 C 650 360 700 340 734 323",
];

/* Riak laut: garis pendek melengkung, hanya tekstur bidang air. */
const RIPPLES = [
  "M 54 46 q 16 -7 32 0 q 16 7 32 0",
  "M 168 30 q 16 -7 32 0 q 16 7 32 0",
  "M 258 62 q 14 -6 28 0",
  "M 396 34 q 16 -7 32 0 q 16 7 32 0",
  "M 560 18 q 16 -7 32 0",
];

/* Empat ruas, titik demi titik mengikuti lima koordinat di atas. */
const LEGS = [
  "M304.5 357.3 C 300 520 310 700 341.5 858.4",
  "M341.5 858.4 C 470 790 520 600 495.3 483.5",
  "M495.3 483.5 C 500 580 400 660 318.4 632.3",
  "M318.4 632.3 C 300 520 300 380 343.1 285.4",
];

const ROUTE = LEGS.map((leg, index) =>
  index === 0 ? leg : leg.replace(/^M[^A-Z]+/, ""),
).join(" ");

/* Perkiraan jarak berkendara Pasar Baru → Pasar Minggu → Rawamangun →
   Tebet → Kemayoran, dibulatkan. */
const ROUTE_KM = 45;

/* Jeda masuk, dalam milidetik, dipakai CSS lewat variabel --d. */
function d(ms: number): CSSProperties {
  return { "--d": `${ms}ms` } as CSSProperties;
}

export default function AboutView() {
  const lang = useSyncExternalStore<Lang>(subscribePrefs, readLang, () => "id");
  const reduced = useReducedMotion();
  const copy = COPY[lang];
  const stage = useStage();

  const letterRef = useRef<HTMLElement>(null);
  const signRef = useRef<HTMLElement>(null);

  const letterShown = useReveal(letterRef, reduced);
  const signShown = useReveal(signRef, reduced);

  /* ------------------------------------------------------------ peta hidup
     Satu efek untuk seluruh perjalanan. Selama bagian ini melewati layar,
     posisi pesawat, panjang jalur yang sudah dilalui, perhentian yang
     menyala, dan kartu yang tampil dihitung dari satu angka: seberapa jauh
     bagian ini sudah digulir. Semuanya ditulis langsung ke DOM, jadi tidak
     ada render React per frame.

     Panggung menempel di semua ukuran layar — ponsel, tablet, dan
     desktop — selama tingginya cukup untuk satu layar penuh. Bedanya
     hanya tata letak: di layar lebar kartu duduk di sisi kiri peta, di
     layar sempit kartu menjadi lembar kertas di bawah peta. Saat gerak
     dikurangi, atau layar terlalu pendek, semuanya jatuh kembali menjadi
     daftar biasa. */
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const plateRef = useRef<HTMLDivElement>(null);
  const routeRef = useRef<SVGPathElement>(null);
  const planeRef = useRef<HTMLSpanElement>(null);
  const kmRef = useRef<HTMLSpanElement>(null);
  const legsRef = useRef<Array<SVGPathElement | null>>([]);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const pin = pinRef.current;
    const map = mapRef.current;
    const plate = plateRef.current;
    const route = routeRef.current;
    const plane = planeRef.current;
    if (!section || !stage || !pin || !map || !plate || !route || !plane) return;

    if (reduced || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      section.removeAttribute("data-pin");
      return;
    }

    const pinQuery = window.matchMedia("(min-height: 500px)");
    const split = window.matchMedia("(min-width: 1100px)");
    const total = route.getTotalLength();
    if (!(total > 0)) return;
    const legLengths: number[] = [];

    let frame = 0;
    let step = -1;
    let arrived = -1;
    let navH = 0;
    let span = 0;
    let width = 720;
    let height = 900;

    const clear = () => {
      section.removeAttribute("data-pin");
      section.removeAttribute("data-step");
      section.removeAttribute("data-arrived");
      plate.style.width = "";
      plate.style.height = "";
      for (const leg of legsRef.current) {
        if (!leg) continue;
        leg.style.strokeDasharray = "";
        leg.style.strokeDashoffset = "";
      }
    };

    const measure = () => {
      if (!pinQuery.matches) {
        clear();
        return false;
      }
      section.setAttribute("data-pin", "true");
      navH = Number.parseFloat(getComputedStyle(pin).top) || 0;
      span = stage.offsetHeight - pin.offsetHeight;

      /* Peta selalu menutup bidangnya tanpa ditarik: skala dipilih dari sisi
         yang lebih panjang, sisa gambar dipotong. Posisi pin memakai
         persentase bidang peta, jadi tetap tepat di atas koordinatnya. */
      const boxW = map.clientWidth || 720;
      const boxH = map.clientHeight || 900;
      /* Di layar sempit peta memenuhi panggung. Kalau bidangnya melebar
         (tablet mendatar), seluruh peta dipaskan di tengah supaya perhentian
         paling utara dan selatan tidak terpotong. */
      const cover =
        !split.matches && boxW / boxH >= 0.8
          ? Math.min(boxW / 720, boxH / 900)
          : Math.max(boxW / 720, boxH / 900);
      plate.style.width = `${(720 * cover).toFixed(2)}px`;
      plate.style.height = `${(900 * cover).toFixed(2)}px`;

      width = plate.clientWidth || 720;
      height = plate.clientHeight || 900;

      for (let i = 0; i < legsRef.current.length; i += 1) {
        const leg = legsRef.current[i];
        if (leg) legLengths[i] = leg.getTotalLength();
      }
      return span > 0;
    };

    const paint = () => {
      frame = 0;
      if (!pinQuery.matches || !(span > 0)) {
        clear();
        return;
      }

      const p = Math.min(
        1,
        Math.max(0, (navH - stage.getBoundingClientRect().top) / span),
      );
      section.style.setProperty("--p", p.toFixed(4));

      const at = route.getPointAtLength(total * p);
      const ahead = route.getPointAtLength(Math.min(total, total * p + 2));
      const angle =
        (Math.atan2(
          (ahead.y - at.y) * (height / 900),
          (ahead.x - at.x) * (width / 720),
        ) *
          180) /
        Math.PI;

      plane.style.left = `${((at.x / 720) * 100).toFixed(3)}%`;
      plane.style.top = `${((at.y / 900) * 100).toFixed(3)}%`;
      plane.style.setProperty("--rot", `${angle.toFixed(1)}deg`);

      const nextStep = Math.min(4, Math.max(0, Math.round(p * 4)));
      if (nextStep !== step) {
        step = nextStep;
        section.setAttribute("data-step", String(nextStep));
      }

      const nextArrived = Math.min(4, Math.max(0, Math.floor(p * 4 + 0.02)));
      if (nextArrived !== arrived) {
        arrived = nextArrived;
        section.setAttribute("data-arrived", String(nextArrived));
      }

      if (kmRef.current) {
        kmRef.current.textContent = String(Math.round(p * ROUTE_KM));
      }

      for (let i = 0; i < legsRef.current.length; i += 1) {
        const leg = legsRef.current[i];
        if (!leg) continue;
        const length = leg.getTotalLength();
        const local = Math.min(1, Math.max(0, p * 4 - i));
        leg.style.strokeDasharray = `${length}`;
        leg.style.strokeDashoffset = `${length * (1 - local)}`;
      }
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };

    const onResize = () => {
      step = -1;
      arrived = -1;
      if (measure()) paint();
    };

    if (measure()) paint();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    split.addEventListener("change", onResize);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      split.removeEventListener("change", onResize);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [reduced]);

  return (
    <main id="isi" className={styles.main} ref={stage}>
      <div className={styles.shell}>
        {/* ------------------------------------------------------ kepala
            Kalimat pembuka memimpin halaman; berkas dan tahun duduk di
            kanan atas seperti kop surat. */}
        <header className={styles.head}>
          <div className={`${styles.headTop} ${styles.step}`} style={d(0)}>
            <p className={shared.kicker}>{copy.kicker}</p>
            <p className={styles.file}>{copy.file}</p>
          </div>

          <h1 className={`${shared.h1} ${styles.title}`}>
            <span className={styles.mask}>
              <span className={styles.maskInner} style={d(90)}>
                {copy.line1}
              </span>
            </span>
            <span className={styles.mask}>
              <span className={styles.maskInner} style={d(180)}>
                {copy.line2}
              </span>
            </span>
          </h1>

          <p className={`${shared.lead} ${styles.lead} ${styles.step}`} style={d(280)}>
            {copy.lead}
          </p>
        </header>

        {/* ------------------------------------------------------ catatan
            Tiga paragraf orang pertama. Paragraf pertama dibuka dengan
            huruf awal besar seperti surat. */}
        <section
          ref={letterRef}
          className={styles.letter}
          data-shown={letterShown ? "true" : "false"}
          aria-labelledby="about-note"
        >
          <div className={styles.label}>
            <h2 id="about-note" className={styles.labelText}>
              {copy.letterLabel}
            </h2>
            <span className={styles.labelLine} aria-hidden="true" />
          </div>

          <div className={styles.body}>
            {copy.paragraphs.map((text, index) => (
              <p
                key={index}
                className={`${styles.p} ${index === 0 ? styles.opening : ""}`}
                data-anim
                style={d(index * 90)}
              >
                {text}
              </p>
            ))}

            <p
              className={styles.closing}
              data-anim
              style={d(copy.paragraphs.length * 90)}
            >
              {copy.closing}
            </p>

            {/* --------------------------------------------- tanda tangan
                Penutup surat menempel langsung di bawah kalimat terakhir:
                salam, tanda tangan, lalu blok pengesahan. Tempat dan tahun
                ikut di kolom itu, bukan dilempar ke ujung kanan. */}
            <section
              ref={signRef}
              className={styles.sign}
              data-shown={signShown ? "true" : "false"}
              aria-labelledby="about-sign"
            >
              <h2 id="about-sign" className={styles.srOnly}>
                {copy.signLabel}
              </h2>

              <p className={styles.salute}>{copy.salute}</p>

              {/* Nama ditulis dengan huruf sambung, lalu dibuka dari kiri ke
                  kanan seperti pena yang bergerak. */}
              <p className={styles.signature}>
                <span className={styles.signInk} data-ink>
                  {copy.signName}
                </span>
              </p>

              <div className={styles.signMeta}>
                <p className={styles.signName}>{CLIENT.name}</p>
                <p className={styles.signRole}>{CLIENT.role[lang]}</p>
                <p className={styles.signPlace}>{copy.signPlace}</p>
              </div>
            </section>
          </div>
        </section>
      </div>

      {/* ------------------------------------------------------ perjalanan
          Lembar peta yang disisipkan ke dalam berkas. Bagian ini keluar dari
          kolom baca dan memakai lebar penuh area isi: kartu perhentian di
          kiri, peta di kanan, dengan tepi sobek di antaranya. Selama bagian
          bergulir, petanya menempel di layar dan pesawat terbang dari satu
          perhentian ke perhentian berikutnya. */}
      <section
        ref={sectionRef}
        className={styles.atlas}
        aria-labelledby="about-journey"
      >
        <div className={styles.atlasHead} data-scroll>
          <div className={styles.atlasKop}>
            <p className={shared.kicker}>{copy.journeyKicker}</p>
            <p className={styles.file}>{copy.journeyFile}</p>
          </div>

          <h2
            id="about-journey"
            className={`${shared.h2} ${styles.atlasTitle}`}
          >
            {copy.journeyTitle}
          </h2>

          <p className={styles.atlasLead}>{copy.journeyLead}</p>
        </div>

        <div className={styles.atlasStage} ref={stageRef}>
          <div className={styles.atlasPin} ref={pinRef}>
            {/* Peta hanya penanda: seluruh isi tetap terbaca tanpa gambar
                ini, tanpa JavaScript, dan tanpa gerak. */}
            <div
              className={styles.atlasMap}
              ref={mapRef}
              role="img"
              aria-label={copy.journeyMap}
            >
              <div className={styles.atlasPlate} ref={plateRef}>
                <svg
                  className={styles.atlasSvg}
                  viewBox="0 0 720 900"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  focusable="false"
                >
                  <defs>
                    <pattern
                      id="atlas-grid"
                      width="60"
                      height="60"
                      patternUnits="userSpaceOnUse"
                      x="-30"
                      y="-30"
                    >
                      <path className={styles.atlasGraticule} d="M60 0V60M0 60H60" />
                    </pattern>
                    <pattern
                      id="atlas-snow"
                      width="23"
                      height="23"
                      patternUnits="userSpaceOnUse"
                    >
                      <circle className={styles.atlasSnowdot} cx="5" cy="6" r="0.85" />
                      <circle className={styles.atlasSnowdot} cx="17" cy="16" r="0.65" />
                    </pattern>
                    <linearGradient id="atlas-fade-left" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0" stopColor="var(--map-sea)" />
                      <stop offset="1" stopColor="var(--map-sea)" stopOpacity="0" />
                    </linearGradient>
                    <linearGradient id="atlas-fade-right" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0" stopColor="var(--map-land)" stopOpacity="0" />
                      <stop offset="1" stopColor="var(--map-land)" />
                    </linearGradient>
                  </defs>

                  <rect
                    className={styles.atlasSea}
                    x="-720"
                    y="-900"
                    width="2160"
                    height="2700"
                  />
                  <rect
                    x="-720"
                    y="-900"
                    width="2160"
                    height="2700"
                    fill="url(#atlas-grid)"
                  />

                  {ISLETS.map((shape) => (
                    <path key={shape} className={styles.atlasIsle} d={shape} />
                  ))}

                  {RIPPLES.map((shape) => (
                    <path key={shape} className={styles.atlasRipple} d={shape} />
                  ))}

                  <path className={styles.atlasLandEdge} d={LAND} />
                  <path className={styles.atlasLand} d={LAND} />
                  <path className={styles.atlasLandSnow} d={LAND} fill="url(#atlas-snow)" />

                  {/* Jalan dan kanal: garis rambut, tanpa label. Fungsinya
                      memberi bentuk kota, bukan menamai setiap ruas. */}
                  {ROADS.map((shape) => (
                    <path key={shape} className={styles.atlasRoad} d={shape} />
                  ))}

                  {CANALS.map((shape) => (
                    <path key={shape} className={styles.atlasCanal} d={shape} />
                  ))}

                  <path className={styles.atlasRiver} d={RIVER} />

                  <text className={styles.atlasSeaName} x="386" y="50" textAnchor="middle">
                    TELUK JAKARTA
                  </text>

                  {/* Nama kota administrasi, ditaruh di bagian yang memang
                      wilayahnya — bukan sekadar hiasan sudut. */}
                  <text className={styles.atlasDistrict} x="432" y="212" textAnchor="middle">
                    JAKARTA UTARA
                  </text>
                  <text className={styles.atlasDistrict} x="196" y="330" textAnchor="middle">
                    JAKARTA PUSAT
                  </text>
                  <text className={styles.atlasDistrict} x="108" y="520" textAnchor="middle">
                    JAKARTA BARAT
                  </text>
                  <text className={styles.atlasDistrict} x="600" y="562" textAnchor="middle">
                    JAKARTA TIMUR
                  </text>
                  <text className={styles.atlasDistrict} x="432" y="806" textAnchor="middle">
                    JAKARTA SELATAN
                  </text>

                  {/* Mawar angin dan skala: dua penanda peta, bukan hiasan.
                      Skala 3 km = 126 px, sesuai 42 px/km di atas. */}
                  <g transform="translate(636 762)">
                    <circle className={styles.atlasChart} r="15" />
                    <path className={styles.atlasChart} d="M0 -21 V-9 M0 9 V21 M-21 0 H-9 M9 0 H21" />
                    <path className={styles.atlasChart} d="M0 -9 L3.4 0 L0 9 L-3.4 0 Z" />
                    <text className={styles.atlasChartText} x="0" y="-28" textAnchor="middle">
                      U
                    </text>
                  </g>

                  <g transform="translate(96 862)">
                    <path className={styles.atlasChart} d="M0 0 H126 M0 -5 V5 M42 -5 V5 M84 -5 V5 M126 -5 V5" />
                    <text className={styles.atlasChartText} x="0" y="-12">
                      0
                    </text>
                    <text className={styles.atlasChartText} x="126" y="-12" textAnchor="end">
                      3 KM
                    </text>
                  </g>

                  {/* Tepi potongan melunak: dua gradasi searah laut dan darat,
                      jadi peta tidak terlihat dipotong pita bergerigi. */}
                  <rect
                    x="0"
                    y="0"
                    width="74"
                    height="900"
                    fill="url(#atlas-fade-left)"
                  />
                  <rect
                    x="646"
                    y="0"
                    width="74"
                    height="900"
                    fill="url(#atlas-fade-right)"
                  />

                  <path
                    ref={routeRef}
                    className={styles.atlasRouteBase}
                    d={ROUTE}
                  />

                  {LEGS.map((leg, index) => (
                    <path
                      key={leg}
                      ref={(node) => {
                        legsRef.current[index] = node;
                      }}
                      className={styles.atlasLeg}
                      d={leg}
                    />
                  ))}
                </svg>

                <div className={styles.atlasPins} aria-hidden="true">
                  {JOURNEY.map((stop) => (
                    <span
                      key={stop.year}
                      className={styles.atlasPinItem}
                      style={
                        {
                          "--x": `${(stop.x / 720) * 100}%`,
                          "--y": `${(stop.y / 900) * 100}%`,
                        } as CSSProperties
                      }
                    >
                      <span className={styles.atlasPinDot} />
                      <span className={styles.atlasPinName}>{stop.label}</span>
                    </span>
                  ))}
                </div>

                <span className={styles.atlasPlane} ref={planeRef} aria-hidden="true">
                  <svg viewBox="0 0 24 24" focusable="false">
                    <path
                      className={styles.planeBody}
                      d="M23 12 1.6 2.4 6.6 12 1.6 21.6Z"
                    />
                    <path className={styles.planeFold} d="M6.6 12H23" />
                  </svg>
                </span>
              </div>
            </div>

            <p className={styles.atlasKm} aria-hidden="true">
              <span className={styles.atlasKmN} ref={kmRef}>
                0
              </span>
              {copy.journeyKm}
            </p>

            {/* Rel kemajuan: garis rambut di tepi kiri laut, terisi sejauh
                perjalanan sudah ditempuh. */}
            <span className={styles.atlasRail} aria-hidden="true">
              <span className={styles.atlasRailFill} />
            </span>

            <div className={styles.atlasSide}>
              <ol className={styles.atlasStops} aria-label={copy.journeyList}>
                {JOURNEY.map((stop, index) => (
                  <li key={stop.year} className={styles.atlasStop}>
                    <div className={styles.atlasStopTop}>
                      <span className={styles.atlasNum} aria-hidden="true">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className={styles.atlasYears}>
                        {stop.where[lang]} · {stop.years[lang]}
                      </span>
                    </div>
                    <h3 className={styles.atlasOrg}>{stop.org}</h3>
                    <p className={styles.atlasPlace}>{stop.place[lang]}</p>
                    <p className={styles.atlasRole}>{stop.role[lang]}</p>
                    <p className={styles.atlasText}>{stop.text[lang]}</p>
                    <ul className={styles.atlasFacts}>
                      {stop.facts[lang].map((fact) => (
                        <li key={fact}>{fact}</li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
