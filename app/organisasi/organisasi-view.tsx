"use client";

import { ArrowRight, Download } from "lucide-react";
import Link from "next/link";
import { useSyncExternalStore } from "react";

import { CLIENT } from "@/components/client";
import { useStage } from "@/components/motion";
import { readLang, subscribePrefs, type Lang } from "@/components/prefs";
import { ORGANIZATION } from "@/content/profile";
import shared from "../layout-shared.module.css";
import styles from "./organisasi.module.css";

/* ------------------------------------------------------------------ salinan
   Label halaman saja. Nama peran, organisasi, dan isi poin diambil apa adanya
   dari ORGANIZATION, jadi tidak ada pencapaian yang dikarang di sini. */
const COPY = {
  id: {
    kicker: "Organisasi",
    file: "Berkas 02 / 2026",
    title: "Lima kepanitiaan, satu kebiasaan: siap sebelum acara mulai.",
    lead: "Bagian yang jarang dibaca orang di CV. Saya memegang sponsorship, konsumsi, dana, logistik, dan jalannya acara, semuanya sambil kuliah.",
    stats: [
      { label: "Kepanitiaan", value: "5" },
      { label: "Tahun", value: "2025–2026" },
      { label: "Bidang", value: "5" },
    ],
    listLabel: "Daftar kepanitiaan",
    note: "Diambil dari bagian Pengalaman Organisasi di CV.",
    nextTitle: "Riwayat kerja ada di halaman Tentang.",
    nextBody:
      "Perjalanan dari SMK sampai magang di Garuda Indonesia, lengkap dengan peta rutenya.",
    nextAction: "Buka Tentang",
    cv: "Unduh CV",
  },
  en: {
    kicker: "Organization",
    file: "File 02 / 2026",
    title: "Five committees, one habit: ready before the doors open.",
    lead: "The part of a CV nobody reads closely. I handled sponsorship, catering, funding, logistics, and event day, all alongside a degree.",
    stats: [
      { label: "Committees", value: "5" },
      { label: "Years", value: "2025–2026" },
      { label: "Areas", value: "5" },
    ],
    listLabel: "Committee list",
    note: "Taken from the Organizational Experience section of the CV.",
    nextTitle: "The work history lives on the About page.",
    nextBody:
      "From vocational school to an internship at Garuda Indonesia, with the route drawn out.",
    nextAction: "Open About",
    cv: "Download CV",
  },
} as const;

export default function OrganisasiView() {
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

        {/* Tiga angka yang bisa dihitung dari daftar di bawah, bukan klaim. */}
        <dl className={styles.stats}>
          {copy.stats.map((stat) => (
            <div key={stat.label} className={styles.stat}>
              <dt className={styles.statLabel}>{stat.label}</dt>
              <dd className={styles.statValue}>{stat.value}</dd>
            </div>
          ))}
        </dl>
      </header>

      <section
        className={`${shared.wrap} ${styles.ledger}`}
        aria-label={copy.listLabel}
      >
        <ol className={styles.rows}>
          {ORGANIZATION.map((entry, index) => (
            <li
              key={`${entry.org}-${entry.start}`}
              className={styles.row}
              data-scroll
            >
              <div className={styles.side}>
                <span className={styles.num} aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className={styles.period}>
                  {entry.start === entry.end
                    ? entry.start
                    : `${entry.start}–${entry.end}`}
                </span>
                {entry.span ? (
                  <span className={styles.span}>{entry.span[lang]}</span>
                ) : null}
              </div>

              <div className={styles.body}>
                <h2 className={styles.role}>{entry.role[lang]}</h2>
                <p className={styles.org}>{entry.org}</p>

                {entry.points.length > 0 ? (
                  <ul className={styles.points}>
                    {entry.points.map((point) => (
                      <li key={point.id}>{point[lang]}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </li>
          ))}
        </ol>

        <p className={styles.note}>{copy.note}</p>

        <div className={styles.next}>
          <div className={styles.nextText}>
            <h2 className={styles.nextTitle}>{copy.nextTitle}</h2>
            <p className={styles.nextBody}>{copy.nextBody}</p>
          </div>

          <div className={styles.actions}>
            <Link className={shared.btn} href="/tentang">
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
