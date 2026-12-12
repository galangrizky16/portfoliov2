"use client";

import { ArrowRight, Download } from "lucide-react";
import Link from "next/link";
import { useSyncExternalStore } from "react";

import { CLIENT } from "@/components/client";
import { useStage } from "@/components/motion";
import { readLang, subscribePrefs, type Lang } from "@/components/prefs";
import { AREAS } from "@/content/kompetensi";
import shared from "../layout-shared.module.css";
import styles from "./kompetensi.module.css";

/* ------------------------------------------------------------------ salinan
   Label halaman saja. Judul, bukti, dan alat tiap kompetensi diambil dari
   AREAS, yang semuanya berasal dari CV. */
const COPY = {
  id: {
    kicker: "Kompetensi",
    file: "Berkas 04 / 2026",
    title: "Yang saya kerjakan, dan di mana buktinya.",
    lead: "Enam hal yang paling sering saya pegang. Tiap baris menyebut tempat keterampilan itu dipakai, supaya tidak berhenti jadi daftar kata.",
    tableLabel: "Daftar kompetensi beserta buktinya",
    proofLabel: "Bukti",
    jumpLabel: "Lihat riwayat",
    nextTitle: "Butuh versi ringkasnya?",
    nextBody:
      "CV memuat riwayat lengkap dalam dua halaman, siap diunduh dan dikirim ke perekrut.",
    nextAction: "Lihat kepanitiaan",
    cv: "Unduh CV",
  },
  en: {
    kicker: "Competencies",
    file: "File 04 / 2026",
    title: "What I do, and where the proof is.",
    lead: "Six things I handle most often. Each row names where that skill was used, so it does not stop at being a list of words.",
    tableLabel: "List of competencies with proof",
    proofLabel: "Proof",
    jumpLabel: "View history",
    nextTitle: "Need the short version?",
    nextBody:
      "The CV holds the full history in two pages, ready to download and send to a recruiter.",
    nextAction: "See committees",
    cv: "Download CV",
  },
} as const;

export default function KompetensiView() {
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

      <section className={styles.board} aria-label={copy.tableLabel}>
        <div className={shared.wrap}>
          {AREAS.map((area) => (
            <article key={area.index} className={styles.row} data-scroll>
              <div className={styles.num} aria-hidden="true">
                {area.index}
              </div>

              <div className={styles.main}>
                <h2 className={styles.areaTitle}>{area.title[lang]}</h2>
                <p className={styles.areaLead}>{area.lead[lang]}</p>

                <ul className={styles.tools}>
                  {area.tools.map((tool) => (
                    <li key={tool} className={styles.tool}>
                      {tool}
                    </li>
                  ))}
                </ul>
              </div>

              <div className={styles.side}>
                <p className={styles.sideLabel}>{copy.proofLabel}</p>
                <p className={styles.where}>{area.where[lang]}</p>
                <p className={styles.proof}>{area.proof[lang]}</p>

                <Link
                  className={styles.jump}
                  href={area.href}
                  aria-label={`${copy.jumpLabel}: ${area.title[lang]}`}
                >
                  {copy.jumpLabel}
                  <ArrowRight size={13} strokeWidth={2} aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className={`${shared.wrap} ${styles.next}`}>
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
      </section>
    </main>
  );
}
