"use client";

import { ArrowRight, Download } from "lucide-react";
import Link from "next/link";
import { useSyncExternalStore } from "react";

import { CLIENT } from "@/components/client";
import { useStage } from "@/components/motion";
import { readLang, subscribePrefs, type Lang } from "@/components/prefs";
import { EDUCATION } from "@/content/profile";
import shared from "../layout-shared.module.css";
import styles from "./pendidikan.module.css";

/* ------------------------------------------------------------------ salinan
   Label halaman saja. Nama sekolah, jurusan, dan tahun diambil apa adanya
   dari EDUCATION. */
const COPY = {
  id: {
    kicker: "Pendidikan",
    file: "Berkas 03 / 2026",
    title: "Dua sekolah, satu arah: administrasi.",
    lead: "Dari jurusan bangunan di SMK sampai pendidikan administrasi perkantoran di UNJ. Yang berubah hanya ruang kerjanya.",
    listLabel: "Riwayat pendidikan",
    now: "Sekarang",
    note: "Diambil dari bagian Pendidikan di CV.",
    nextTitle: "Kegiatan di luar kelas ada di halaman Organisasi.",
    nextBody:
      "Lima kepanitiaan di FEB UNJ dan Comdev sepanjang 2025–2026: sponsorship, konsumsi, dana, logistik, dan acara.",
    nextAction: "Buka Organisasi",
    cv: "Unduh CV",
  },
  en: {
    kicker: "Education",
    file: "File 03 / 2026",
    title: "Two schools, one direction: administration.",
    lead: "From a construction programme at vocational school to office administration at UNJ. Only the workplace changed.",
    listLabel: "Education history",
    now: "Present",
    note: "Taken from the Education section of the CV.",
    nextTitle: "What happens outside class lives on the Organization page.",
    nextBody:
      "Five committees at FEB UNJ and Comdev through 2025–2026: sponsorship, catering, funding, logistics, and events.",
    nextAction: "Open Organization",
    cv: "Download CV",
  },
} as const;

export default function PendidikanView() {
  const lang = useSyncExternalStore<Lang>(subscribePrefs, readLang, () => "id");
  const copy = COPY[lang];
  const stage = useStage();

  return (
    <main id="isi" className={`${shared.page} ${styles.page}`} ref={stage}>
      <header className={`${shared.wrap} ${styles.head}`}>
        <div className={styles.headTop}>
          <p className={shared.kicker}>{copy.kicker}</p>
          <p className={styles.file}>{copy.file}</p>
        </div>

        <h1 className={`${shared.h1} ${styles.title}`}>{copy.title}</h1>

        <p className={`${shared.lead} ${styles.lead}`}>{copy.lead}</p>
      </header>

      <section
        className={`${shared.wrap} ${styles.schools}`}
        aria-label={copy.listLabel}
      >
        {EDUCATION.map((entry) => {
          const current = entry.end === "Sekarang";

          return (
            <article
              key={`${entry.org}-${entry.start}`}
              className={styles.school}
              data-scroll
            >
              {/* Tahun jadi penanda besar di kiri; di ponsel ia naik ke atas
                  sebagai satu baris mono. */}
              <div className={styles.years}>
                <span className={styles.year}>{entry.start}</span>
                <span className={styles.yearRule} aria-hidden="true" />
                <span className={styles.yearEnd} data-now={current}>
                  {current ? copy.now : entry.end}
                </span>
              </div>

              <div className={styles.body}>
                <h2 className={styles.org}>{entry.org}</h2>
                <p className={styles.degree}>{entry.role[lang]}</p>

                {entry.place ? (
                  <p className={styles.place}>{entry.place}</p>
                ) : null}

                {entry.points.length > 0 ? (
                  <ul className={styles.points}>
                    {entry.points.map((point) => (
                      <li key={point.id}>{point[lang]}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </article>
          );
        })}

        <p className={styles.note}>{copy.note}</p>

        <div className={styles.next}>
          <div className={styles.nextText}>
            <h2 className={styles.nextTitle}>{copy.nextTitle}</h2>
            <p className={styles.nextBody}>{copy.nextBody}</p>
          </div>

          <div className={styles.actions}>
            <Link className={shared.btn} href="/organisasi">
              {copy.nextAction}
              <ArrowRight size={16} strokeWidth={1.8} aria-hidden="true" />
            </Link>
            <a
              className={`${shared.btn} ${shared.btnGhost}`}
              href={CLIENT.cv}
              download
            >
              <Download size={16} strokeWidth={1.8} aria-hidden="true" />
              {copy.cv}
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
