"use client";

import { useEffect, useRef } from "react";

import { pointer } from "./motion";

/* ----------------------------------------------------------------- kursor
   Dua lapis: titik kecil yang menempel persis di kursor, dan sorotan
   lingkaran besar yang menyusul dengan sedikit jeda. Ukurannya tipis
   supaya terasa seperti cahaya di atas kertas, bukan lampu sorot.

   Hanya dipasang pada perangkat dengan kursor presisi. Di layar sentuh
   komponen ini tidak merender apa pun, jadi tidak ada elemen tersembunyi
   yang ikut dihitung layout. */
export default function CursorLayer() {
  const dotRef = useRef<HTMLSpanElement>(null);
  const glowRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const dot = dotRef.current;
    const glow = glowRef.current;
    if (!dot || !glow) return;

    if (
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    document.documentElement.setAttribute("data-cursor", "on");

    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let glowX = x;
    let glowY = y;
    let frame = 0;
    let idle = 0;

    const draw = () => {
      /* Titik mengikuti tanpa jeda: kursor asli disembunyikan, jadi
         keterlambatan sekecil apa pun terasa seperti lag. */
      x = pointer.x;
      y = pointer.y;
      glowX += (x - glowX) * 0.12;
      glowY += (y - glowY) * 0.12;

      dot.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      glow.style.transform = `translate3d(${glowX}px, ${glowY}px, 0) translate(-50%, -50%)`;

      const settled =
        !pointer.active ||
        (Math.abs(x - glowX) < 0.2 && Math.abs(y - glowY) < 0.2);

      if (settled) idle += 1;
      else idle = 0;

      /* Loop berhenti saat kursor diam dan sorotan sudah menyusul. */
      if (idle > 8) {
        frame = 0;
        return;
      }
      frame = requestAnimationFrame(draw);
    };

    const wake = () => {
      idle = 0;
      if (!frame) frame = requestAnimationFrame(draw);
    };

    window.addEventListener("pointermove", wake, { passive: true });
    window.addEventListener("pointerdown", wake, { passive: true });
    wake();

    return () => {
      window.removeEventListener("pointermove", wake);
      window.removeEventListener("pointerdown", wake);
      if (frame) cancelAnimationFrame(frame);
      document.documentElement.removeAttribute("data-cursor");
    };
  }, []);

  return (
    <div className="cursorLayer" aria-hidden="true">
      <span ref={glowRef} className="cursorGlow" />
      <span ref={dotRef} className="cursorDot" />
    </div>
  );
}
