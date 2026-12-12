"use client";

import {
  ArrowRight,
  Archive,
  BadgeCheck,
  ClipboardCheck,
  ClipboardList,
  Clock3,
  Download,
  FileText,
  GitBranch,
  Handshake,
  LayoutGrid,
  MapPin,
  MessagesSquare,
  ReceiptText,
  ShieldCheck,
  Table2,
  Users,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react";

import { CLIENT } from "@/components/client";
import {
  useCountUp,
  useFinePointer,
  useMagnetic,
  useMediaQuery,
  useReady,
  useReducedMotion,
  useStage,
  useTilt,
} from "@/components/motion";
import Particles from "@/components/particles";
import { readLang, subscribePrefs, type Lang } from "@/components/prefs";
import { useReveal } from "@/components/reveal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SKILLS } from "@/content/profile";
import shared from "./layout-shared.module.css";
import styles from "./page.module.css";

/* Dua modul berat dimuat setelah halaman tampil: three.js untuk jaringan di
   hero, Chart.js untuk satu grafik di keahlian. Keduanya tidak ikut render
   server. */
const HeroCanvas = dynamic(() => import("@/components/hero-canvas"), {
  ssr: false,
  loading: () => <div className={styles.canvasSkeleton} aria-hidden="true" />,
});

const SkillsChart = dynamic(() => import("@/components/skills-chart"), {
  ssr: false,
  loading: () => <div className={styles.chartSkeleton} aria-hidden="true" />,
});

/* --------------------------------------------------------------- salinan
   Semua isi Beranda berasal dari CV dan brief halaman ini. Versi Inggris
   mengikuti, bukan terjemahan kata per kata. */
const COPY = {
  id: {
    hero: {
      kicker: "Portofolio 2026",
      status: "Terbuka untuk magang",
      greeting: "Halo, saya",
      line1: "Shiva Alni",
      line2: "Kaisiepo",
      lead: "Mahasiswi Pendidikan Administrasi Perkantoran UNJ yang terbiasa mengarsipkan dokumen, menyusun SOP, dan mengoordinasi pengunjung acara.",
      cv: "Unduh CV",
      contact: "Hubungi saya",
      tag: "Jakarta · 2026",
      focusLabel: "Studi",
      locationLabel: "Lokasi",
    },
    skills: {
      number: "02",
      label: "Keahlian",
      title: "Keahlian yang saya bawa",
      intro:
        "Empat kelompok keterampilan yang saya pakai sehari-hari. Mulai dari merapikan arsip sampai menjaga pengunjung acara tetap terarah.",
      chart: {
        kicker: "Rekam jejak",
        title: "Pengalaman & kepanitiaan",
        rows: [
          { label: "Pengalaman kerja", value: 2 },
          { label: "Acara 2026", value: 2 },
          { label: "Kepanitiaan", value: 5 },
        ],
        caption: "Data grafik",
        note: "Dihitung dari CV.",
        tools: "Alat kerja",
        toolItems: ["Microsoft Word", "Microsoft Excel", "Google Workspace"],
      },
    },
  },
  en: {
    hero: {
      kicker: "Portfolio 2026",
      status: "Open to internships",
      greeting: "Hello, I'm",
      line1: "Shiva Alni",
      line2: "Kaisiepo",
      lead: "An Office Administration Education student at Universitas Negeri Jakarta, used to archiving documents, drafting SOPs, and coordinating event visitors.",
      cv: "Download CV",
      contact: "Contact me",
      tag: "Jakarta · 2026",
      focusLabel: "Study",
      locationLabel: "Based in",
    },
    skills: {
      number: "02",
      label: "Skills",
      title: "Skills I bring to the table",
      intro:
        "Four groups of skills I use day to day, from keeping archives in order to keeping event visitors on track.",
      chart: {
        kicker: "Track record",
        title: "Experience & committees",
        rows: [
          { label: "Work experience", value: 2 },
          { label: "2026 events", value: 2 },
          { label: "Committee roles", value: 5 },
        ],
        caption: "Chart data",
        note: "Counted from the CV.",
        tools: "Tools",
        toolItems: ["Microsoft Word", "Microsoft Excel", "Google Workspace"],
      },
    },
  },
} as const;

/* Lembar yang melayang di sekitar potret. Isinya sama dengan yang benar-benar
   dipegang Shiva di CV: arsip, SOP, dan daftar pengunjung acara. Tidak ada
   label atau angka baru yang dikarang untuk hiasan. */
const FLOATERS = {
  id: [
    { label: "Arsip", value: "PO & SPK", top: "20%", left: "-18%", tilt: "-3deg", delay: "0s" },
    { label: "Prosedur", value: "2 SOP", top: "40%", left: "88%", tilt: "2.5deg", delay: "1.4s" },
    { label: "Acara", value: "Visitor", top: "78%", left: "-14%", tilt: "2deg", delay: "2.6s" },
  ],
  en: [
    { label: "Archive", value: "PO & WO", top: "20%", left: "-18%", tilt: "-3deg", delay: "0s" },
    { label: "Procedures", value: "2 SOPs", top: "40%", left: "88%", tilt: "2.5deg", delay: "1.4s" },
    { label: "Events", value: "Visitor", top: "78%", left: "-14%", tilt: "2deg", delay: "2.6s" },
  ],
} as const;

/* Satu ikon per butir keahlian, urut seperti SKILLS di content/profile.ts. */
const GROUP_ICONS: LucideIcon[][] = [
  [Archive, ReceiptText, ClipboardList, GitBranch],
  [FileText, Table2, LayoutGrid],
  [ClipboardCheck, UtensilsCrossed, Handshake, Users],
  [Clock3, ShieldCheck, BadgeCheck, MessagesSquare],
];

/* --------------------------------------------------------------- gerak */
function step(delay: number): CSSProperties {
  return { "--step-delay": `${delay}ms` } as CSSProperties;
}

/* ---------------------------------------------------------------- angka
   Angka naik dari nol sekali saat masuk layar. Nilai akhir tetap ada di DOM
   untuk pembaca layar dan mesin pencari, jadi tidak ada isi yang hilang bila
   animasinya tidak jalan. */
function CountUp({ value, reduced }: { value: number; reduced: boolean }) {
  const { ref, value: display } = useCountUp(value, reduced);

  return (
    <>
      <span ref={ref} aria-hidden="true">
        {display}
      </span>
      <span className={styles.srOnly}>{value}</span>
    </>
  );
}

/* --------------------------------------------------------- label section
   "02 / KEAHLIAN" diketik singkat saat section-nya masuk layar. Teks penuh
   selalu ada untuk pembaca layar, jadi tidak ada isi yang bergantung pada
   animasi. */
function TypedLabel({
  number,
  text,
  start,
  reduced,
}: {
  number: string;
  text: string;
  start: boolean;
  reduced: boolean;
}) {
  const full = `${number} / ${text.toUpperCase()}`;
  const [count, setCount] = useState(0);

  useEffect(() => {
    /* Saat gerak dikurangi, `visible` di bawah sudah memakai teks penuh. */
    if (reduced || !start) return;

    let index = 0;
    let timer = 0;

    const tick = () => {
      index += 1;
      setCount(index);
      if (index < full.length) timer = window.setTimeout(tick, 38);
    };

    timer = window.setTimeout(tick, 80);
    return () => window.clearTimeout(timer);
  }, [full, start, reduced]);

  const visible = reduced ? full : full.slice(0, count);
  const typing = !reduced && start && count < full.length;

  return (
    <p className={styles.mark}>
      <span aria-hidden="true" className={styles.markInner}>
        <span className={styles.markNum}>{visible.slice(0, number.length)}</span>
        <span className={styles.markText}>{visible.slice(number.length)}</span>
        {typing ? <span className={styles.caret} /> : null}
      </span>
      <span className={styles.srOnly}>{full}</span>
    </p>
  );
}

/* ------------------------------------------------------ kalimat pembuka
   Kalimat pembuka muncul kata per kata setelah layar awal ditutup. Ini
   menggantikan efek mengetik: satu animasi mengetik di halaman sudah cukup
   (label section), dan kalimat sepanjang ini tidak enak dibaca kalau harus
   menunggu huruf demi huruf. Teks penuh selalu ada di span tersembunyi,
   jadi pembaca layar, mesin pencari, dan pemilih teks mendapat kalimat
   utuh. */
function LeadWords({
  text,
  start,
  reduced,
}: {
  text: string;
  start: boolean;
  reduced: boolean;
}) {
  const words = text.split(" ");
  const shown = reduced || start;

  return (
    <p
      className={`${shared.lead} ${styles.heroLead} ${styles.step}`}
      data-hero-step
    >
      <span aria-hidden="true">
        {words.map((word, index) => (
          <span key={`${word}-${index}`}>
            <span
              className={styles.leadWord}
              data-shown={shown ? "true" : "false"}
              style={{ "--word-delay": `${index * 26}ms` } as CSSProperties}
            >
              {word}
            </span>
            {index < words.length - 1 ? " " : null}
          </span>
        ))}
      </span>
      <span className={styles.srOnly}>{text}</span>
    </p>
  );
}

/* H2 keahlian muncul kata per kata, 40ms. */
function WordReveal({
  id,
  text,
  shown,
}: {
  id: string;
  text: string;
  shown: boolean;
}) {
  const words = text.split(" ");

  return (
    <h2
      id={id}
      className={`${shared.h2} ${styles.words}`}
      data-shown={shown ? "true" : "false"}
      aria-label={text}
    >
      {words.map((word, index) => (
        <span key={`${word}-${index}`} aria-hidden="true">
          <span
            className={styles.word}
            data-anim
            style={{ "--word-delay": `${index * 40}ms` } as CSSProperties}
          >
            {word}
          </span>
          {index < words.length - 1 ? " " : null}
        </span>
      ))}
    </h2>
  );
}

export default function HomeView() {
  const lang = useSyncExternalStore<Lang>(subscribePrefs, readLang, () => "id");
  const reduced = useReducedMotion();
  const fine = useFinePointer();
  const wide = useMediaQuery("(min-width: 900px)");

  const copy = COPY[lang];
  const ready = useReady();

  /* Panggung: memasang `data-motion` saat halaman terpasang dan mendaftarkan
     seluruh blok `data-scroll` ke satu IntersectionObserver. */
  const stage = useStage();

  /* Magnet hanya di perangkat berkursor. Tombol tetap tombol biasa di
     layar sentuh; yang hilang hanya tarikannya. */
  const magnetA = useMagnetic<HTMLAnchorElement>(fine);
  const magnetB = useMagnetic<HTMLAnchorElement>(fine);

  /* Potret miring mengikuti kursor, maksimal 3,5 derajat. */
  const portraitTilt = useTilt<HTMLDivElement>(fine && wide, 3.5);

  /* Satu kartu saja yang miring: panel rekam jejak. Kalau semua kartu
     miring, efeknya jadi kebiasaan, bukan penanda. */
  const recordTilt = useTilt<HTMLDivElement>(fine && wide, 3);

  const transitionRef = useRef<HTMLElement>(null);
  const skillsRef = useRef<HTMLElement>(null);

  const transitionShown = useReveal(transitionRef, reduced);
  const skillsShown = useReveal(skillsRef, reduced);

  const [canvasFaded, setCanvasFaded] = useState(false);

  /* Jaringan hero memudar saat garis transisi sampai ke tengah layar —
     bukan saat halaman baru dibuka, karena blok transisi sudah terlihat
     di layar pertama. */
  useEffect(() => {
    const node = transitionRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setCanvasFaded(true);
        observer.disconnect();
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const chartRows = useMemo(
    () =>
      copy.skills.chart.rows.map((row) => ({
        label: row.label,
        value: row.value,
      })),
    [copy],
  );

  return (
    <main id="isi" className={styles.main} ref={stage}>
      <div className={styles.shell}>
        {/* ------------------------------------------------------- hero
            Tiga lapisan dekoratif di belakang teks, urut dari paling belakang:
            gradien yang mengalir, jaringan tiga dimensi, lalu partikel.
            Ketiganya tidak menangkap klik dan tidak masuk ke pohon aksesibilitas. */}
        <section
          className={styles.hero}
          data-ready={ready ? "true" : "false"}
          aria-labelledby="hero-title"
        >
          <div className={styles.aurora} aria-hidden="true">
            <span className={styles.auroraBlob} />
            <span className={styles.auroraBlob} />
          </div>

          <HeroCanvas fade={canvasFaded} />
          <Particles className={styles.particleLayer} />

          <div className={styles.heroInner}>
            <div
              className={`${styles.heroTop} ${styles.step}`}
              data-hero-step
              style={step(0)}
            >
              <p className={shared.kicker}>{copy.hero.kicker}</p>
              <span className={styles.statusPill}>
                <span className={styles.statusDot} aria-hidden="true" />
                {copy.hero.status}
              </span>
            </div>

            <div className={styles.heroBody}>
              <div className={styles.heroText}>
                <p
                  className={`${styles.greeting} ${styles.step}`}
                  data-hero-step
                  style={step(80)}
                >
                  {copy.hero.greeting}
                </p>

                <h1
                  id="hero-title"
                  className={`${shared.h1} ${styles.heroTitle}`}
                >
                  <span className={styles.mask}>
                    <span
                      className={styles.maskInner}
                      data-hero-step
                      style={step(80)}
                    >
                      {copy.hero.line1}
                    </span>
                  </span>
                  <span className={styles.mask}>
                    <span
                      className={styles.maskInner}
                      data-hero-step
                      style={step(160)}
                    >
                      {copy.hero.line2}
                    </span>
                  </span>
                </h1>

                <LeadWords text={copy.hero.lead} start={ready} reduced={reduced} />

                <div
                  className={`${styles.actions} ${styles.step}`}
                  data-hero-step
                  style={step(320)}
                >
                  <Button asChild className={styles.primaryBtn}>
                    <a ref={magnetA} className="magnet" href={CLIENT.cv} download>
                      <Download size={16} strokeWidth={1.9} aria-hidden="true" />
                      {copy.hero.cv}
                    </a>
                  </Button>
                  <Button asChild variant="outline" className={styles.secondaryBtn}>
                    <Link ref={magnetB} className="magnet" href="/kontak">
                      {copy.hero.contact}
                      <ArrowRight size={16} strokeWidth={1.9} aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              </div>

              {/* Potret berdiri di kolom kanan seperti halaman majalah.
                  Alt dikosongkan: nama dan foto yang sama sudah ada di
                  menu samping, jadi pembaca layar tidak mendengarnya dua
                  kali. Bingkainya dekoratif.

                  Lembar-lembar kecil di sekitarnya melayang pelan: arsip,
                  SOP, dan daftar pengunjung. Itu isi CV-nya, bukan hiasan
                  tanpa arti. */}
              <div className={styles.portraitWrap} aria-hidden="true">
                <div
                  ref={portraitTilt}
                  className={`${styles.portrait} tilt`}
                  data-hero-step
                >
                  <Image
                    src={CLIENT.photo}
                    alt=""
                    width={853}
                    height={1281}
                    priority
                    sizes="(min-width: 900px) 300px, 100vw"
                    className={styles.portraitImg}
                  />
                  <span className={styles.portraitTag}>
                    <MapPin size={12} strokeWidth={2} aria-hidden="true" />
                    {copy.hero.tag}
                  </span>
                </div>

                {FLOATERS[lang].map((item) => (
                  <span
                    key={item.label}
                    className={styles.floatCard}
                    style={
                      {
                        top: item.top,
                        left: item.left,
                        "--tilt-z": item.tilt,
                        animationDelay: item.delay,
                      } as CSSProperties
                    }
                  >
                    <span className={styles.floatLabel}>{item.label}</span>
                    <span className={styles.floatValue}>{item.value}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Tiga fakta ringkas, dipisah garis rambut seperti kolom
                keterangan di halaman cetak. */}
            <dl
              className={`${styles.facts} ${styles.step}`}
              data-hero-step
              style={step(400)}
            >
              <div className={styles.fact}>
                <dt>{copy.hero.focusLabel}</dt>
                <dd>{CLIENT.focus[lang]}</dd>
              </div>
              <div className={styles.fact}>
                <dt>{copy.hero.locationLabel}</dt>
                <dd>{CLIENT.location[lang]}</dd>
              </div>
            </dl>
          </div>
        </section>

        {/* ------------------------------------------- momen peralihan */}
        <section
          ref={transitionRef}
          className={styles.transition}
          data-shown={transitionShown ? "true" : "false"}
          aria-label={lang === "id" ? "Mulai bagian keahlian" : "Start of skills"}
        >
          <TypedLabel
            number={copy.skills.number}
            text={copy.skills.label}
            start={transitionShown}
            reduced={reduced}
          />
          <span className={styles.line} data-line aria-hidden="true" />
        </section>

        {/* --------------------------------------------------- keahlian */}
        <section
          ref={skillsRef}
          className={styles.skills}
          data-shown={skillsShown ? "true" : "false"}
          aria-labelledby="skills-title"
        >
          <div className={styles.skillsHead}>
            <div className={styles.skillsTitle}>
              <WordReveal
                id="skills-title"
                text={copy.skills.title}
                shown={skillsShown}
              />
            </div>
            <p className={`${shared.lead} ${styles.skillsIntro}`}>
              {copy.skills.intro}
            </p>
          </div>

          {/* Indeks empat kelompok: judul di kiri, butir di kanan, garis
              rambut di antara baris. Bukan empat kartu terpisah. */}
          <div className={styles.index} data-shown={skillsShown ? "true" : "false"}>
            {SKILLS.map((group, groupIndex) => (
              <div
                key={group.title.id}
                className={styles.row}
                data-anim
                style={{ "--delay": `${groupIndex * 70}ms` } as CSSProperties}
              >
                <div className={styles.rowHead}>
                  <span className={styles.rowNum} aria-hidden="true">
                    {String(groupIndex + 1).padStart(2, "0")}
                  </span>
                  <h3 className={styles.rowTitle}>{group.title[lang]}</h3>
                </div>

                <ul className={styles.rowItems}>
                  {group.items.map((item, itemIndex) => {
                    const Icon = GROUP_ICONS[groupIndex]?.[itemIndex] ?? FileText;

                    return (
                      <li key={item.id} className={styles.item}>
                        <span className={styles.coin} aria-hidden="true">
                          <Icon size={16} strokeWidth={1.7} />
                        </span>
                        <span>{item[lang]}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>

          {/* Rekam jejak: angka besar di kiri, grafik di kanan. Satu panel,
              bukan kartu kecil yang menggantung di samping. Panel ini juga
              yang miring mengikuti kursor di desktop: satu kartu saja, supaya
              efeknya jadi penanda, bukan kebiasaan. */}
          <Card
            className={`${styles.record} ${styles.tiltCard} tilt`}
            ref={recordTilt}
            data-anim
            data-scroll
          >
            <div className={styles.recordHead}>
              <p className={styles.cardKicker}>{copy.skills.chart.kicker}</p>
              <h3 className={styles.recordTitle}>{copy.skills.chart.title}</h3>
              <p className={styles.chartNote}>{copy.skills.chart.note}</p>
            </div>

            <ul className={styles.figures}>
              {copy.skills.chart.rows.map((row) => (
                <li key={row.label} className={styles.figureItem}>
                  <span className={styles.figure}>
                    <CountUp value={row.value} reduced={reduced} />
                  </span>
                  <span className={styles.figureLabel}>{row.label}</span>
                </li>
              ))}
            </ul>

            <div className={styles.recordChart}>
              <SkillsChart rows={chartRows} />
            </div>

            {/* Angka yang sama, terbaca tanpa warna dan tanpa kanvas. */}
            <table className={styles.dataTable}>
              <caption>{copy.skills.chart.caption}</caption>
              <tbody>
                {copy.skills.chart.rows.map((row) => (
                  <tr key={row.label}>
                    <th scope="row">{row.label}</th>
                    <td>{row.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          {/* Alat kerja: deret chip yang berjalan tanpa henti. Isinya alat
              yang benar-benar tertulis di CV, bukan logo yang dikarang.
              Salinan kedua hanya untuk sambungan loop, disembunyikan dari
              pembaca layar. */}
          <div className={styles.tools} data-scroll="fade">
            <p className={styles.toolLabel}>{copy.skills.chart.tools}</p>
            <div className="marquee" data-paused={reduced ? "true" : "false"}>
              <ul className="marqueeTrack">
                {[...copy.skills.chart.toolItems, ...copy.skills.chart.toolItems].map(
                  (tool, index) => (
                    <li
                      key={`${tool}-${index}`}
                      aria-hidden={index >= copy.skills.chart.toolItems.length}
                    >
                      <Badge variant="outline" className={styles.toolChip}>
                        {tool}
                      </Badge>
                    </li>
                  ),
                )}
              </ul>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
