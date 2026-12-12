"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

/* ------------------------------------------------------------------- gerak
   Satu tempat untuk tiga hal yang dipakai hampir semua animasi:
   preferensi gerak pengunjung, kemampuan menunjuk dengan kursor, dan satu
   loop rAF bersama.

   Kenapa satu loop: partikel, kursor, tombol magnet, dan kartu miring
   semuanya bergerak terus. Kalau masing-masing memasang requestAnimationFrame
   sendiri, peramban menjadwalkan empat callback per bingkai dan menghitung
   layout di antaranya. Di sini semua pembaca berbagi satu bingkai. */

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
const HOVER_QUERY = "(hover: hover) and (pointer: fine)";

function subscribeReduced(callback: () => void) {
  const query = window.matchMedia(REDUCED_QUERY);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

function subscribeHover(callback: () => void) {
  const query = window.matchMedia(HOVER_QUERY);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

export function useReducedMotion() {
  return useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED_QUERY).matches,
    () => false,
  );
}

/* Perangkat sentuh tidak punya kursor: efek yang bergantung pada kursor
   (spotlight, tilt, magnet) tidak dipasang sama sekali di sana, bukan
   dipasang lalu ditebak-tebak. */
export function useFinePointer() {
  return useSyncExternalStore(
    subscribeHover,
    () => window.matchMedia(HOVER_QUERY).matches,
    () => false,
  );
}

/* ------------------------------------------------------------- loop bersama
   Pembaca mendaftar satu fungsi yang menerima waktu dalam milidetik. Loop
   berhenti sendiri saat peserta terakhir keluar, jadi tidak ada bingkai
   kosong yang terus berjalan di halaman yang tidak butuh. */
type Frame = (now: number) => void;

const frames = new Set<Frame>();
let handle = 0;

function tick(now: number) {
  for (const frame of frames) frame(now);
  handle = frames.size > 0 ? requestAnimationFrame(tick) : 0;
}

export function onFrame(frame: Frame) {
  frames.add(frame);
  if (!handle) handle = requestAnimationFrame(tick);
  return () => {
    frames.delete(frame);
  };
}

/* ------------------------------------------------------------- posisi kursor
   Pointer global dibaca sekali untuk semua pemakai. Nilainya sengaja tidak
   masuk state React: menggerakkan kursor tidak boleh memicu render. */
export const pointer = { x: 0, y: 0, active: false };

let pointerBound = false;

function bindPointer() {
  if (pointerBound) return;
  pointerBound = true;
  window.addEventListener(
    "pointermove",
    (event) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
    },
    { passive: true },
  );
  window.addEventListener(
    "pointerleave",
    () => {
      pointer.active = false;
    },
    { passive: true },
  );
}

/* --------------------------------------------------------------- observer
   Satu IntersectionObserver untuk seluruh halaman. Blok yang menandai
   dirinya `data-scroll` diberi `data-inview` sekali saat masuk layar; CSS
   yang mengurus sisa animasinya, bukan JavaScript. */
let observer: IntersectionObserver | null = null;
const targets = new Set<Element>();

function getObserver() {
  if (observer) return observer;
  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.setAttribute("data-inview", "true");
        observer?.unobserve(entry.target);
        targets.delete(entry.target);
      }
    },
    { threshold: 0, rootMargin: "0px 0px -12% 0px" },
  );
  return observer;
}

export function observeScroll(node: Element) {
  targets.add(node);
  getObserver().observe(node);
}

export function unobserveScroll(node: Element) {
  targets.delete(node);
  getObserver().unobserve(node);
}

/* ------------------------------------------------------------- siap tampil
   Layar awal menutup hero selama terbuka, jadi animasi masuk hero tidak
   boleh mulai sebelum layar itu pergi. Sinyalnya satu atribut di <html>,
   dipasang oleh skrip boot untuk kunjungan ulang dan oleh layar awal saat
   ia ditutup. Atribut, bukan state React, supaya tidak ada langganan yang
   harus diurus di dua tempat. */
const READY_ATTR = "introReady";
const READY_EVENT = "portfolio:ready";

function subscribeReady(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: [`data-${READY_ATTR}`],
  });
  window.addEventListener(READY_EVENT, callback);

  return () => {
    observer.disconnect();
    window.removeEventListener(READY_EVENT, callback);
  };
}

export function useReady() {
  return useSyncExternalStore(
    subscribeReady,
    () => document.documentElement.dataset[READY_ATTR] === "true",
    () => false,
  );
}

/* --------------------------------------------------------------- panggung
   Panggung menandai bagian halaman yang boleh memakai animasi masuk.
   Atribut `data-motion` dipasang setelah elemennya terpasang: kalau tidak,
   blok akan tersembunyi sebelum JavaScript siap dan halaman terasa kosong.

   Yang dikembalikan adalah callback ref, bukan objek ref. Callback dipanggil
   saat simpulnya benar-benar ada, jadi tidak perlu membaca `ref.current` di
   dalam efek dan tidak ada state yang harus diperbarui untuk memulai. */
export function useStage() {
  const cleanup = useRef<(() => void) | null>(null);

  const attach = useCallback((node: HTMLElement | null) => {
    cleanup.current?.();
    cleanup.current = null;

    if (!node) return;
    if (window.matchMedia(REDUCED_QUERY).matches) return;

    node.setAttribute("data-motion", "true");

    const watch = () => {
      for (const target of node.querySelectorAll("[data-scroll]")) {
        observeScroll(target);
      }
    };

    watch();

    /* Rute bertukar isi tanpa memuat ulang halaman, jadi blok baru yang
       muncul belakangan ikut didaftarkan di sini. */
    const mutations = new MutationObserver(watch);
    mutations.observe(node, { childList: true, subtree: true });

    cleanup.current = () => {
      mutations.disconnect();
      for (const target of node.querySelectorAll("[data-scroll]")) {
        unobserveScroll(target);
      }
    };
  }, []);

  return attach;
}

/* ------------------------------------------------------------- hitung naik
   Angka menghitung dari nol sekali saat bloknya masuk layar. Nilai akhir
   selalu yang dirender di server, jadi angka asli tetap ada bila animasinya
   tidak berjalan. */
export function useCountUp(target: number, reduced: boolean) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(target);

  useEffect(() => {
    const node = ref.current;
    if (!node || reduced) return;

    let frame = 0;
    let start = 0;

    const run = (now: number) => {
      if (!start) start = now;
      const progress = Math.min(1, (now - start) / 900);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) frame = requestAnimationFrame(run);
    };

    const watch = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        watch.disconnect();
        frame = requestAnimationFrame(run);
      },
      { threshold: 0.4 },
    );

    watch.observe(node);

    return () => {
      watch.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [reduced, target]);

  return { ref, value };
}

/* ------------------------------------------------------------------ magnet
   Tombol mengikuti kursor beberapa piksel. Batasnya kecil (8px) karena
   tujuan efek ini menandai bahwa tombol bisa ditekan, bukan memindahkan
   tombol. Kembali ke tempatnya dengan pegas ringan saat kursor pergi. */
export function useMagnetic<T extends HTMLElement>(enabled: boolean, pull = 8) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || !enabled) return;

    bindPointer();

    const current = { x: 0, y: 0 };
    let goal = { x: 0, y: 0 };
    let running = false;    const draw = () => {
      current.x += (goal.x - current.x) * 0.18;
      current.y += (goal.y - current.y) * 0.18;
      node.style.setProperty("--mx", `${current.x.toFixed(2)}px`);
      node.style.setProperty("--my", `${current.y.toFixed(2)}px`);

      const settled =
        Math.abs(goal.x - current.x) < 0.05 &&
        Math.abs(goal.y - current.y) < 0.05;

      if (settled) {
        running = false;
        node.style.setProperty("--mx", "0px");
        node.style.setProperty("--my", "0px");
      }
    };

    const stop = onFrame(draw);

    const onMove = (event: PointerEvent) => {
      const box = node.getBoundingClientRect();
      const dx = event.clientX - (box.left + box.width / 2);
      const dy = event.clientY - (box.top + box.height / 2);
      goal = {
        x: (dx / Math.max(box.width, 1)) * pull * 2,
        y: (dy / Math.max(box.height, 1)) * pull * 2,
      };
      if (!running) running = true;
    };

    const onLeave = () => {
      goal = { x: 0, y: 0 };
      running = true;
    };

    node.addEventListener("pointermove", onMove, { passive: true });
    node.addEventListener("pointerleave", onLeave, { passive: true });

    return () => {
      stop();
      node.removeEventListener("pointermove", onMove);
      node.removeEventListener("pointerleave", onLeave);
      node.style.removeProperty("--mx");
      node.style.removeProperty("--my");
    };
  }, [enabled, pull]);

  return ref;
}

/* -------------------------------------------------------------------- miring
   Kartu miring mengikuti kursor, maksimal 4 derajat. Saat gerak dikurangi
   atau perangkatnya sentuh, hook ini tidak memasang apa pun. */
export function useTilt<T extends HTMLElement>(enabled: boolean, max = 4) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || !enabled) return;

    let goal = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    let running = false;
    let stop = () => {};

    const draw = () => {
      current.x += (goal.x - current.x) * 0.14;
      current.y += (goal.y - current.y) * 0.14;
      node.style.setProperty("--rx", `${current.x.toFixed(2)}deg`);
      node.style.setProperty("--ry", `${current.y.toFixed(2)}deg`);

      if (
        Math.abs(goal.x - current.x) < 0.01 &&
        Math.abs(goal.y - current.y) < 0.01
      ) {
        running = false;
        stop();
        stop = () => {};
        node.style.setProperty("--rx", "0deg");
        node.style.setProperty("--ry", "0deg");
      }
    };

    const start = () => {
      if (running) return;
      running = true;
      stop = onFrame(draw);
    };

    const onMove = (event: PointerEvent) => {
      const box = node.getBoundingClientRect();
      const px = (event.clientX - box.left) / Math.max(box.width, 1);
      const py = (event.clientY - box.top) / Math.max(box.height, 1);
      goal = {
        x: (0.5 - py) * max * 2,
        y: (px - 0.5) * max * 2,
      };
      start();
    };

    const onLeave = () => {
      goal = { x: 0, y: 0 };
      start();
    };

    node.addEventListener("pointermove", onMove, { passive: true });
    node.addEventListener("pointerleave", onLeave, { passive: true });

    return () => {
      node.removeEventListener("pointermove", onMove);
      node.removeEventListener("pointerleave", onLeave);
      stop();
      node.style.removeProperty("--rx");
      node.style.removeProperty("--ry");
    };
  }, [enabled, max]);

  return ref;
}

/* ------------------------------------------------------------------ ketik
   Teks diketik sekali, lalu berhenti. Kursor ketik hanya muncul selama
   proses, jadi tidak ada kedipan abadi di halaman yang sudah selesai.

   `count` adalah berapa huruf yang sudah tampil. Saat mengetik tidak aktif,
   nilai yang dikembalikan adalah teks utuh, jadi tidak perlu menyamakan
   state di dalam efek. */
export function useTyped(text: string, enabled: boolean, speed = 62) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!enabled) return;

    let index = 0;
    let timer = 0;

    const tick = () => {
      index += 1;
      setCount(index);
      if (index < text.length) timer = window.setTimeout(tick, speed);
    };

    const lead = window.setTimeout(tick, 420);

    return () => {
      window.clearTimeout(lead);
      window.clearTimeout(timer);
    };
  }, [text, enabled, speed]);

  return {
    visible: enabled ? text.slice(0, count) : text,
    typing: enabled && count > 0 && count < text.length,
  };
}

/* ---------------------------------------------------------------- media
   Dipakai animasi yang harus tahu ukuran layar tanpa memasang listener
   sendiri per komponen. */
export function useMediaQuery(query: string) {
  const subscribe = useCallback(
    (callback: () => void) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", callback);
      return () => media.removeEventListener("change", callback);
    },
    [query],
  );

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}
