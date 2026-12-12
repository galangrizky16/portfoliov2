"use client";

import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Link2,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

import { CLIENT } from "@/components/client";
import { useStage } from "@/components/motion";
import { readLang, subscribePrefs, type Lang } from "@/components/prefs";
import shared from "../layout-shared.module.css";
import styles from "./kontak.module.css";

/* ------------------------------------------------------------------ salinan
   Tidak ada formulir: pesan lewat formulir hanya menambah satu kotak masuk
   yang menunggu dibalas. Empat saluran di bawah semuanya berujung di tempat
   yang benar-benar dibuka Shiva. */
const COPY = {
  id: {
    kicker: "Kontak",
    file: "Berkas 05 / 2026",
    title: "Empat cara menghubungi saya.",
    lead: "Untuk magang, posisi administrasi, atau kepanitiaan. Balasan paling cepat lewat email dan LinkedIn.",
    channelsLabel: "Saluran kontak",
    primaryLabel: "Paling cepat",
    copyLabel: "Salin alamat",
    copiedLabel: "Tersalin",
    openLabel: "Buka",
    statusLabel: "Status",
    status: "Terbuka untuk magang dan posisi administrasi",
    basedLabel: "Berdomisili",
    based: "Jakarta, Indonesia",
    responseLabel: "Waktu balasan",
    response: "Biasanya dalam satu hari kerja",
    noteTitle: "Kalau menghubungi soal pekerjaan",
    noteBody:
      "Sertakan posisi atau acara yang Anda tawarkan, tanggal mulai, dan cara kerja yang diharapkan. Dengan begitu saya bisa menjawab langsung, bukan bertanya balik.",
    cvTitle: "CV lengkap",
    cvBody: "Dua halaman, memuat riwayat kerja, kepanitiaan, dan pendidikan.",
    cv: "Unduh CV",
  },
  en: {
    kicker: "Contact",
    file: "File 05 / 2026",
    title: "Four ways to reach me.",
    lead: "For internships, administration roles, or committee work. Email and LinkedIn are answered fastest.",
    channelsLabel: "Contact channels",
    primaryLabel: "Fastest",
    copyLabel: "Copy address",
    copiedLabel: "Copied",
    openLabel: "Open",
    statusLabel: "Status",
    status: "Open to internships and administration roles",
    basedLabel: "Based in",
    based: "Jakarta, Indonesia",
    responseLabel: "Response time",
    response: "Usually within one working day",
    noteTitle: "If you are writing about work",
    noteBody:
      "Include the role or event, the start date, and the working arrangement you have in mind. That way I can answer directly instead of asking back.",
    cvTitle: "Full CV",
    cvBody: "Two pages covering work history, committees, and education.",
    cv: "Download CV",
  },
} as const;

type Channel = {
  id: string;
  label: string;
  value: string;
  href: string;
  external?: boolean;
  Icon: typeof Mail;
  primary?: boolean;
};

/* ------------------------------------------------------------- salin alamat
   Clipboard tidak tersedia di semua konteks (http, izin diblokir). Kalau
   gagal, tombol tidak berpura-pura berhasil: ia kembali ke label semula. */
function CopyButton({
  value,
  label,
  doneLabel,
}: {
  value: string;
  label: string;
  doneLabel: string;
}) {
  const [state, setState] = useState<"idle" | "done">("idle");

  useEffect(() => {
    if (state !== "done") return;
    const timer = window.setTimeout(() => setState("idle"), 1800);
    return () => window.clearTimeout(timer);
  }, [state]);

  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(value);
      setState("done");
    } catch {
      setState("idle");
    }
  }, [value]);

  return (
    <button
      type="button"
      className={styles.copy}
      onClick={copy}
      aria-label={`${label}: ${value}`}
    >
      {state === "done" ? (
        <Check size={13} strokeWidth={2.2} aria-hidden="true" />
      ) : (
        <Copy size={13} strokeWidth={1.8} aria-hidden="true" />
      )}
      <span aria-live="polite">{state === "done" ? doneLabel : label}</span>
    </button>
  );
}

export default function KontakView() {
  const lang = useSyncExternalStore<Lang>(subscribePrefs, readLang, () => "id");
  const copy = COPY[lang];
  const stage = useStage();

  const channels: Channel[] = [
    {
      id: "email",
      label: "Email",
      value: CLIENT.contact.email,
      href: `mailto:${CLIENT.contact.email}`,
      Icon: Mail,
      primary: true,
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      value: CLIENT.contact.linkedinLabel,
      href: CLIENT.contact.linkedin,
      external: true,
      Icon: Link2,
      primary: true,
    },
    {
      id: "phone",
      label: lang === "id" ? "Telepon" : "Phone",
      value: CLIENT.contact.phoneDisplay,
      href: CLIENT.contact.phoneHref,
      Icon: Phone,
    },
    {
      id: "campus",
      label: lang === "id" ? "Email kampus" : "Campus email",
      value: CLIENT.contact.campusEmail,
      href: `mailto:${CLIENT.contact.campusEmail}`,
      Icon: Mail,
    },
  ];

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

      <section className={`${shared.wrap} ${styles.body}`}>
        <ul className={styles.channels} aria-label={copy.channelsLabel}>
          {channels.map((channel) => (
            <li key={channel.id} className={styles.channel} data-scroll>
              <span className={styles.channelIcon} aria-hidden="true">
                <channel.Icon size={17} strokeWidth={1.7} />
              </span>

              <div className={styles.channelText}>
                <span className={styles.channelLabel}>
                  {channel.label}
                  {channel.primary ? (
                    <span className={styles.primary}>{copy.primaryLabel}</span>
                  ) : null}
                </span>

                <a
                  className={styles.channelValue}
                  href={channel.href}
                  {...(channel.external
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                >
                  {channel.value}
                  {channel.external ? (
                    <ArrowUpRight
                      size={14}
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  ) : null}
                </a>
              </div>

              <CopyButton
                value={channel.value}
                label={copy.copyLabel}
                doneLabel={copy.copiedLabel}
              />
            </li>
          ))}
        </ul>

        <aside className={styles.aside}>
          <dl className={styles.facts}>
            <div className={styles.fact}>
              <dt className={styles.factLabel}>{copy.statusLabel}</dt>
              <dd className={styles.factValue}>{copy.status}</dd>
            </div>
            <div className={styles.fact}>
              <dt className={styles.factLabel}>{copy.basedLabel}</dt>
              <dd className={styles.factValue}>
                <MapPin size={13} strokeWidth={1.8} aria-hidden="true" />
                {copy.based}
              </dd>
            </div>
            <div className={styles.fact}>
              <dt className={styles.factLabel}>{copy.responseLabel}</dt>
              <dd className={styles.factValue}>{copy.response}</dd>
            </div>
          </dl>

          <div className={styles.note}>
            <h2 className={styles.noteTitle}>{copy.noteTitle}</h2>
            <p className={styles.noteBody}>{copy.noteBody}</p>
          </div>

          <div className={styles.cv}>
            <div>
              <h2 className={styles.cvTitle}>{copy.cvTitle}</h2>
              <p className={styles.cvBody}>{copy.cvBody}</p>
            </div>
            <a
              className={`${shared.btn} ${shared.btnGhost} ${styles.cvBtn}`}
              href={CLIENT.cv}
              download
            >
              <Download size={16} strokeWidth={1.8} aria-hidden="true" />
              {copy.cv}
            </a>
          </div>
        </aside>
      </section>
    </main>
  );
}
