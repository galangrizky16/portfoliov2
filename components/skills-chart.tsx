"use client";

import { useEffect, useRef, useState } from "react";

import styles from "./skills-chart.module.css";

type Row = { label: string; value: number };
type ChartInstance = import("chart.js").Chart;

/* Satu-satunya grafik di halaman ini. Chart.js diimpor saat kartunya
   mendekati layar, bukan saat halaman dibuka, dan hanya dibuat sekali.

   Warnanya dibaca dari token halaman, jadi tema gelap ikut tanpa palet
   kedua. Saat gerak dikurangi, batang langsung tampil pada panjangnya. */
export default function SkillsChart({ rows }: { rows: Row[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;

    let disposed = false;
    let chart: ChartInstance | null = null;
    let observer: IntersectionObserver | null = null;
    let themeObserver: MutationObserver | null = null;

    const tokens = () => {
      const stylesheets = getComputedStyle(document.documentElement);
      return {
        accent: stylesheets.getPropertyValue("--p-accent").trim() || "#1a4be0",
        accentInk:
          stylesheets.getPropertyValue("--p-accent-ink").trim() || "#ffffff",
        ink: stylesheets.getPropertyValue("--p-ink").trim() || "#111111",
        line:
          stylesheets.getPropertyValue("--line").trim() ||
          "rgba(17,17,17,0.11)",
        font: getComputedStyle(document.body).fontFamily,
      };
    };

    const build = async () => {
      try {
        const { default: Chart } = await import("chart.js/auto");
        if (disposed || !canvasRef.current) return;

        const reduced = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;
        const theme = tokens();

        chart = new Chart(canvasRef.current, {
          type: "bar",
          data: {
            labels: rows.map((row) => row.label),
            datasets: [
              {
                data: rows.map((row) => row.value),
                backgroundColor: theme.accent,
                hoverBackgroundColor: theme.accent,
                borderRadius: 4,
                borderSkipped: false,
                barThickness: 14,
              },
            ],
          },
          options: {
            indexAxis: "y",
            responsive: true,
            maintainAspectRatio: false,
            animation: reduced
              ? false
              : { duration: 900, easing: "easeOutQuart" },
            layout: { padding: { top: 2, right: 4, bottom: 0, left: 0 } },
            scales: {
              x: {
                beginAtZero: true,
                suggestedMax: Math.max(...rows.map((row) => row.value)) + 1,
                ticks: { display: false, stepSize: 1 },
                grid: { display: false },
                border: { display: false },
              },
              y: {
                ticks: {
                  color: theme.ink,
                  font: { size: 12.5, family: theme.font },
                  padding: 6,
                },
                grid: { display: false },
                border: { display: true, color: theme.line },
              },
            },
            plugins: {
              legend: { display: false },
              tooltip: {
                displayColors: false,
                backgroundColor: theme.accent,
                titleColor: theme.accentInk,
                bodyColor: theme.accentInk,
                padding: 8,
                cornerRadius: 6,
                callbacks: {
                  title: () => "",
                  label: (item) => String(item.raw),
                },
              },
            },
          },
        });

        /* Tema bisa berganti saat kartu sudah terlihat; warna sumbu dan
           batang dibaca ulang, tanpa animasi kedua. */
        themeObserver = new MutationObserver(() => {
          if (!chart) return;
          const next = tokens();
          const dataset = chart.data.datasets[0];
          dataset.backgroundColor = next.accent;
          dataset.hoverBackgroundColor = next.accent;
          /* Opsi sumbu bertipe union di Chart.js; bentuk yang dipakai di
             sini sempit dan sudah pasti, jadi dibaca lewat bentuk itu. */
          const axis = chart.options.scales?.y as
            | {
                ticks?: { color?: string; font?: { family?: string } };
                border?: { color?: string };
              }
            | undefined;
          if (axis?.ticks) axis.ticks.color = next.ink;
          if (axis?.border) axis.border.color = next.line;
          if (axis?.ticks?.font) axis.ticks.font.family = next.font;
          chart.update("none");
        });
        themeObserver.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ["data-theme"],
        });
      } catch {
        /* Grafik hanya pelengkap; tabel di sebelahnya tetap memuat angka. */
      }
    };

    observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer?.disconnect();
        observer = null;
        setReady(true);
        void build();
      },
      { threshold: 0.35 },
    );

    observer.observe(host);

    return () => {
      disposed = true;
      observer?.disconnect();
      themeObserver?.disconnect();
      chart?.destroy();
    };
  }, [rows]);

  return (
    <div
      ref={hostRef}
      className={styles.chart}
      data-ready={ready ? "true" : "false"}
    >
      <canvas ref={canvasRef} role="img" aria-hidden="true" />
    </div>
  );
}
