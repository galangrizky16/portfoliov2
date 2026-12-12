"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type MouseEvent,
  type RefObject,
} from "react";
import Image from "next/image";
import { CLIENT } from "./client";
import { readLang, subscribePrefs, type Lang } from "./prefs";
import VerifiedBadge from "./verified-badge";
import styles from "./start-screen.module.css";

/* Nilai yang tidak pernah berubah selama halaman terbuka tidak butuh
   langganan. */
const noSubscribe = () => () => {};

/* --------------------------------------------------------------- layar awal
   Sekali per sesi, bukan tiap muat ulang, dan hanya di beranda. Konten asli
   tetap dirender di server di bawahnya, jadi mesin pencari dan tautan
   langsung tidak pernah terhalang; layar ini hanya lapisan di atasnya.

   Tiga pilihan = tiga jawaban atas "berapa waktu Anda?", bukan tiga hiasan
   yang sama. Karena itu semuanya tujuan nyata: beranda, pengalaman, kontak. */

export type Intro = "pending" | "done";
type Mode = "start" | "fast" | "contact";

const INTRO_KEY = "portfolio.intro";
export const INTRO_EVENT = "portfolio:intro";

export function readIntro(): Intro {
  try {
    /* Skrip boot sudah memutuskan hal ini sebelum cat pertama: kunjungan
       ulang dan alamat dengan tanda pagar tidak perlu melihat lapisan awal.
       Dibaca dari DOM supaya keputusan server dan klien tidak bisa
       berbeda. */
    if (document.documentElement.dataset.intro === "done") return "done";
    return window.sessionStorage.getItem(INTRO_KEY) === "done"
      ? "done"
      : "pending";
  } catch {
    /* storage diblokir: lebih baik tidak muncul sama sekali daripada
       muncul di setiap muat ulang */
    return "done";
  }
}

export function subscribeIntro(callback: () => void) {
  window.addEventListener(INTRO_EVENT, callback);
  window.addEventListener("storage", callback);

  return () => {
    window.removeEventListener(INTRO_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

/* Server selalu menganggap "pending" supaya markup-nya ikut terkirim dan
   tidak ada kedipan hero sebelum lapisan ini muncul. Yang menyembunyikannya
   untuk pengunjung lama adalah skrip boot di layout, sebelum cat pertama. */
export const serverIntro = () => "pending" as const;

const COPY = {
  id: {
    status: "siap",
    prompt: "Pilih cara masuk",
    move: "pilih",
    enter: "masuk",
    skip: "lewati",
    options: [
      { label: "Mulai", hint: "Portofolio lengkap, dari awal." },
      { label: "Kilat", hint: "Langsung ke riwayat kerja." },
      { label: "Kontak", hint: "Langsung ke saluran kontak." },
    ],
  },
  en: {
    status: "ready",
    prompt: "Choose how to enter",
    move: "select",
    enter: "enter",
    skip: "skip",
    options: [
      { label: "Start", hint: "The full portfolio, from the top." },
      { label: "Quick", hint: "Straight to work history." },
      { label: "Contact", hint: "Straight to the contact section." },
    ],
  },
} as const;

const MODES: { id: string; mode: Mode }[] = [
  { id: "01", mode: "start" },
  { id: "02", mode: "fast" },
  { id: "03", mode: "contact" },
];

/* Tujuan tiap pilihan. `null` berarti beranda apa adanya. Semuanya rute yang
   sudah ada di situs: tidak ada pilihan yang berakhir di 404. */
const TARGET: Record<Mode, string | null> = {
  start: null,
  fast: "/tentang",
  contact: "/kontak",
};

/* Kilat berarti kilat: tanpa animasi keluar, tanpa gulir halus. */
const INSTANT: Record<Mode, boolean> = {
  start: false,
  fast: true,
  contact: false,
};

/* Efek yang hanya berguna selama lapisan terbuka dipasang di komponen
   terpisah. Karena komponennya tidak dirender saat lapisan tertutup,
   pendengarnya benar-benar lepas, dan tidak ada efek yang harus menebak
   kapan dirinya relevan. */
function OverlayGuards({
  panelRef,
  finish,
}: {
  panelRef: RefObject<HTMLDivElement | null>;
  finish: (mode: Mode | null) => void;
}) {
  useEffect(() => {
    if (document.documentElement.dataset.intro === "done") return;

    window.scrollTo({ top: 0, behavior: "auto" });

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    panelRef.current?.focus({ preventScroll: true });

    return () => {
      document.body.style.overflow = previous;
    };
  }, [panelRef]);

  useEffect(() => {
    if (document.documentElement.dataset.intro === "done") return;

    const stops = () =>
      Array.from(
        panelRef.current?.querySelectorAll<HTMLButtonElement>(
          "button:not([disabled])",
        ) ?? [],
      );

    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        finish(null);
        return;
      }

      if (event.key !== "Tab") return;

      const items = stops();
      if (items.length === 0) return;

      const first = items[0];
      const last = items[items.length - 1];
      const atEdge = document.activeElement === panelRef.current;

      if (event.shiftKey && (document.activeElement === first || atEdge)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    /* Gulir berarti lewati, tapi hanya kalau gulirnya terjadi di luar
       panel. Di layar pendek panelnya sendiri yang perlu digulir, dan
       sentuhan untuk membaca pilihan tidak boleh dianggap sebagai
       "sudah cukup". */
    const onWheel = (event: globalThis.WheelEvent) => {
      if (panelRef.current?.contains(event.target as Node)) return;
      finish(null);
    };
    const onTouchMove = (event: globalThis.TouchEvent) => {
      if (panelRef.current?.contains(event.target as Node)) return;
      finish(null);
    };

    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, [panelRef, finish]);

  return null;
}

export default function StartScreen() {
  const lang = useSyncExternalStore<Lang>(subscribePrefs, readLang, () => "id");
  const intro = useSyncExternalStore<Intro>(
    subscribeIntro,
    readIntro,
    serverIntro,
  );

  const [active, setActive] = useState(0);
  const [leaving, setLeaving] = useState(false);
  /* Server merender dengan `false`, klien dengan `true`: React memakai nilai
     klien saat hidrasi, jadi setelah terpasang nilainya selalu benar tanpa
     perlu state tambahan. Sebelum itu, lapisan yang seharusnya tertutup
     masih ada di markup dan menahan pointer. */
  const mounted = useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );

  const doneRef = useRef(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const open = intro === "pending" || leaving;

  const promptId = useId();
  const titleId = useId();

  /* Halaman lain menunggu sinyal ini sebelum menjalankan animasi masuknya.
     Skrip boot sudah tahu layar ini tidak perlu tampil (kunjungan ulang,
     atau alamat dengan tanda pagar), jadi sinyal bisa dikirim langsung.
     Kalau lapisan memang terbuka, sinyal baru dikirim saat ia ditutup. */
  useEffect(() => {
    if (!mounted) return;
    if (open) return;
    document.documentElement.dataset.introReady = "true";
    window.dispatchEvent(new Event("portfolio:ready"));
  }, [mounted, open]);

  /* Satu jalur keluar untuk semua cara: tombol, Enter, Escape, klik di luar,
     dan gulir. Yang berbeda hanya tujuan dan apakah transisinya dipotong. */
  const finish = useCallback((mode: Mode | null) => {
    if (doneRef.current) return;
    doneRef.current = true;

    try {
      window.sessionStorage.setItem(INTRO_KEY, "done");
    } catch {
      /* tidak apa-apa: layar tetap tertutup untuk kunjungan ini */
    }

    const target = mode ? TARGET[mode] : null;
    const instant = mode ? INSTANT[mode] : false;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches;

    const commit = () => {
      document.documentElement.dataset.intro = "done";
      document.body.style.overflow = "";

      if (target) {
        /* Navigasi penuh, bukan router: tidak ada yang perlu disimpan di
           halaman ini, dan tidak ada animasi yang harus dilanjutkan. */
        window.location.assign(target);
        return;
      }

      window.scrollTo({ top: 0, behavior: "auto" });
      window.dispatchEvent(new Event(INTRO_EVENT));
      setLeaving(false);
    };

    if (instant || reduced) {
      commit();
      return;
    }

    setLeaving(true);
    window.setTimeout(commit, 240);
  }, []);

  /* Panah bekerja dari mana saja di dalam panel, termasuk saat fokus masih
     duduk di panelnya sendiri — bukan hanya setelah salah satu tombol
     disentuh. */
  const onPanelKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" && event.target === panelRef.current) {
      event.preventDefault();
      finish(MODES[active].mode);
      return;
    }

    const last = MODES.length - 1;
    let next = active;

    if (event.key === "ArrowDown") next = active === last ? 0 : active + 1;
    else if (event.key === "ArrowUp") next = active === 0 ? last : active - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    else return;

    event.preventDefault();
    setActive(next);
    optionRefs.current[next]?.focus();
  };

  const onBackdrop = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === rootRef.current) finish(null);
  };

  if (!open) return null;

  const copy = COPY[lang];

  return (
    <div
      ref={rootRef}
      className={styles.root}
      data-leaving={leaving ? "true" : "false"}
      onClick={onBackdrop}
    >
      <div
        ref={panelRef}
        className={styles.panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={promptId}
        tabIndex={-1}
        onKeyDown={onPanelKeyDown}
      >
        {/* Foto asli klien mengisi kolom kiri, jadi panel terbaca seperti
            sampul: orangnya lebih dulu, pilihannya di sebelah. */}
        <div className={styles.portrait} aria-hidden="true">
          <Image
            className={styles.portraitImage}
            src={CLIENT.photo}
            alt=""
            fill
            loading="eager"
            sizes="(max-width: 820px) 100vw, 44vw"
          />
        </div>

        <div className={styles.body}>
          <div className={styles.intro}>
            <span className={styles.tag}>
              <span className={styles.promptMark} aria-hidden="true">
                &gt;
              </span>
              shiva@portfolio
              <span className={styles.cursor} aria-hidden="true" />
            </span>

            <div className={styles.head}>
              <p className={styles.name} id={titleId}>
                {CLIENT.name}
                <VerifiedBadge
                  className={styles.verified}
                  size={14}
                  label={lang === "id" ? "Terverifikasi" : "Verified"}
                />
              </p>
              <p className={styles.role}>{CLIENT.role[lang]}</p>
              <p className={styles.focus}>{CLIENT.focus[lang]}</p>
            </div>

            <div className={styles.facts}>
              <p className={styles.fact}>{CLIENT.location[lang]}</p>
              <p className={styles.fact}>{CLIENT.availability[lang]}</p>
            </div>
          </div>

          <div className={styles.side}>
            <div className={styles.meta}>
              <p className={styles.prompt} id={promptId}>
                {copy.prompt}
              </p>
              <span className={styles.status}>
                <span className={styles.dot} aria-hidden="true" />
                {copy.status}
              </span>
            </div>

            <div className={styles.menu} role="group" aria-labelledby={promptId}>
              {MODES.map((item, index) => (
                <button
                  key={item.mode}
                  ref={(node) => {
                    optionRefs.current[index] = node;
                  }}
                  type="button"
                  className={styles.option}
                  data-active={index === active ? "true" : "false"}
                  onMouseEnter={() => setActive(index)}
                  onFocus={() => setActive(index)}
                  onClick={() => finish(item.mode)}
                >
                  <span className={styles.index} aria-hidden="true">
                    {item.id}
                  </span>
                  <span className={styles.label}>
                    {copy.options[index].label}
                  </span>
                  <span className={styles.hint}>{copy.options[index].hint}</span>
                </button>
              ))}
            </div>

            <div className={styles.footer}>
              <span className={styles.key}>
                <kbd className={styles.kbd}>&uarr;</kbd>
                <kbd className={styles.kbd}>&darr;</kbd>
                {copy.move}
              </span>
              <span className={styles.key}>
                <kbd className={styles.kbd}>&crarr;</kbd>
                {copy.enter}
              </span>
              <span className={styles.key}>
                <kbd className={styles.kbd}>esc</kbd>
                {copy.skip}
              </span>
            </div>
          </div>
        </div>
      </div>
      <OverlayGuards panelRef={panelRef} finish={finish} />
    </div>
  );
}
