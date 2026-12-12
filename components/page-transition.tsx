"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { useReducedMotion } from "./motion";

/* -------------------------------------------------------- transisi halaman
   Satu lapisan tipis di atas isi halaman. Saat tautan internal ditekan,
   lapisan memudar masuk, rute berganti, lalu lapisan memudar keluar dan
   isi baru muncul dengan gerak naik yang sangat pendek.

   Kenapa tidak memakai View Transitions API: dukungannya belum merata dan
   ia memotret seluruh halaman, yang berarti kanvas dan foto ikut disalin
   setiap kali berpindah. Lapisan CSS ini jauh lebih murah dan hasilnya
   sama tenangnya. */

const FADE = 220;
const HOLD = 90;

const ROUTE_EVENT = "portfolio:route";

export function useRouteBusy() {
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const on = () => setBusy(true);
    const off = () => setBusy(false);
    window.addEventListener(`${ROUTE_EVENT}:start`, on);
    window.addEventListener(`${ROUTE_EVENT}:end`, off);
    return () => {
      window.removeEventListener(`${ROUTE_EVENT}:start`, on);
      window.removeEventListener(`${ROUTE_EVENT}:end`, off);
    };
  }, []);

  return busy;
}

function announce(phase: "start" | "end") {
  window.dispatchEvent(new Event(`${ROUTE_EVENT}:${phase}`));
}

export function PageTransition() {
  const pathname = usePathname();
  const router = useRouter();
  const reduced = useReducedMotion();

  const [phase, setPhase] = useState<"idle" | "out" | "in">("idle");
  const pending = useRef<string | null>(null);
  const timers = useRef<number[]>([]);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  const go = useCallback(
    (href: string) => {
      pending.current = href;
      announce("start");
      setPhase("out");
      later(() => router.push(href), FADE);
    },
    [router],
  );

  /* Rute baru sudah terpasang: tutup lapisan, lalu lepaskan pengunci
     gulir. Kalau pengunjung menekan tautan yang sama dengan halaman yang
     sedang dibuka, tidak ada yang berubah dan lapisan tetap ditutup. */
  useEffect(() => {
    if (!pending.current) return;
    if (pathname !== pending.current) return;

    pending.current = null;
    setPhase("in");
    later(() => {
      setPhase("idle");
      announce("end");
    }, HOLD + FADE);
  }, [pathname]);

  useEffect(
    () => () => {
      for (const timer of timers.current) window.clearTimeout(timer);
    },
    [],
  );

  /* Satu pendengar untuk semua tautan internal, bukan pembungkus Link yang
     harus dipasang ulang di setiap halaman. Modifier, tombol tengah, dan
     tautan ke luar dibiarkan berjalan seperti biasa. */
  useEffect(() => {
    if (reduced) return;

    const onClick = (event: globalThis.MouseEvent) => {
      if (event.defaultPrevented) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      if (event.button !== 0) return;

      const target = event.target as Element | null;
      const anchor = target?.closest?.("a");
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      if (!href || !href.startsWith("/") || href.startsWith("//")) return;
      if (anchor.hasAttribute("download") || anchor.target === "_blank") return;
      if (href === window.location.pathname) {
        /* Tautan ke halaman sendiri: cukup gulir ke atas, tanpa fade. */
        window.scrollTo({ top: 0, behavior: "smooth" });
        event.preventDefault();
        return;
      }

      event.preventDefault();
      go(href);
    };

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [go, reduced]);

  return (
    <div
      className="routeVeil"
      data-phase={reduced ? "idle" : phase}
      aria-hidden="true"
    />
  );
}

/* ---------------------------------------------------------------- progres
   Garis 2px di tepi atas yang berjalan selama halaman baru dimuat. Sama
   seperti pengunjung melihat bilah di peramban: memberi tahu bahwa kliknya
   diterima.

   Lebarnya dihitung langsung dari keadaan: 0 saat diam, 12 saat mulai, lalu
   naik bertahap selama rute masih dimuat. Tidak ada state yang disetel di
   dalam efek, jadi tidak ada render berantai. */
export function RouteProgress() {
  const busy = useRouteBusy();
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!busy) return;

    const grow = window.setInterval(() => {
      setStep((current) => (current >= 9 ? current : current + 1));
    }, 110);

    return () => window.clearInterval(grow);
  }, [busy]);

  const width = busy ? Math.min(92, 12 + step * 9) : 0;

  return (
    <span
      className="routeBar"
      data-on={busy ? "true" : "false"}
      style={{ transform: `scaleX(${width / 100})` }}
      aria-hidden="true"
    />
  );
}
