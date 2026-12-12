"use client";

import {
  useEffect,
  useState,
  useSyncExternalStore,
  type RefObject,
} from "react";

/* --------------------------------------------------------------- gerak
   Dua hal yang dipakai semua halaman: apakah pengunjung meminta gerak
   dikurangi, dan apakah sebuah blok sudah masuk layar. Nilainya dibaca
   lewat useSyncExternalStore / IntersectionObserver, jadi tidak ada state
   yang disalin dari storage dan tidak ada render ganda saat hidrasi. */

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReduced(callback: () => void) {
  const query = window.matchMedia(REDUCED_QUERY);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

function readReduced() {
  return window.matchMedia(REDUCED_QUERY).matches;
}

const serverReduced = () => false;

export function useReducedMotion() {
  return useSyncExternalStore(subscribeReduced, readReduced, serverReduced);
}

/* Muncul sekali saat blok masuk layar. Ref dibuat pemakai supaya hook ini
   hanya mengembalikan nilai render; saat gerak dikurangi, isi langsung
   dianggap tampil. */
export function useReveal<T extends HTMLElement>(
  ref: RefObject<T | null>,
  reduced: boolean,
) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || reduced) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const seen = entries.some(
          (entry) => entry.isIntersecting || entry.boundingClientRect.bottom < 0,
        );
        if (!seen) return;
        setShown(true);
        observer.disconnect();
      },
      /* Ambang nol dengan margin bawah: blok yang tinggi pun langsung
         dianggap tampil begitu tepinya masuk layar. Ambang persentase akan
         menahan blok setinggi lebih dari satu layar sampai digulir jauh. */
      { threshold: 0, rootMargin: "0px 0px -10% 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [ref, reduced]);

  return shown || reduced;
}
