"use client";

import { useEffect, useRef } from "react";

import { useFinePointer, useReducedMotion } from "./motion";

/* --------------------------------------------------------------- partikel
   Butir debu di belakang hero: bergerak pelan, dan bergeser sedikit ke
   arah kursor supaya terasa ada kedalaman. Kanvas 2D, bukan WebGL, karena
   jumlahnya sedikit dan tiap butir hanya lingkaran kecil.

   Yang dijaga:
   - jumlah butir mengikuti luas layar, dibatasi supaya ponsel tidak
     menghitung 120 butir untuk layar selebar 390px;
   - bingkai berhenti saat hero keluar layar atau tab tidak terlihat;
   - saat gerak dikurangi, komponen tidak merender apa pun. */
export default function Particles({ className }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const fine = useFinePointer();

  useEffect(() => {
    const host = hostRef.current;
    if (!host || reduced) return;

    const canvas = document.createElement("canvas");
    canvas.className = "particleCanvas";
    host.appendChild(canvas);

    const context = canvas.getContext("2d", { alpha: true });
    if (!context) return;

    let width = 0;
    let height = 0;
    let ratio = 1;

    type Dot = { x: number; y: number; vx: number; vy: number; r: number };
    let dots: Dot[] = [];
    let color = "17, 17, 17";
    let strength = 0.16;

    /* Butir dibaca dari tema saat ini, bukan warna tetap: di tema gelap
       titik putih tipis, di tema terang titik tinta tipis. */
    const readColor = () => {
      const dark = document.documentElement.dataset.theme === "dark";
      color = dark ? "232, 233, 237" : "17, 17, 17";
      strength = dark ? 0.24 : 0.16;
    };

    const build = () => {
      const box = host.getBoundingClientRect();
      ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, box.width);
      height = Math.max(1, box.height);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);

      const count = Math.round(
        Math.min(56, Math.max(18, (width * height) / 22000)),
      );

      dots = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.12,
        vy: (Math.random() - 0.5) * 0.12,
        r: 0.7 + Math.random() * 1.1,
      }));
    };

    readColor();
    build();

    let driftX = 0;
    let driftY = 0;
    let targetX = 0;
    let targetY = 0;
    let frame = 0;
    let visible = true;
    let hidden = false;

    const draw = () => {
      frame = 0;
      if (!visible || hidden) return;

      driftX += (targetX - driftX) * 0.045;
      driftY += (targetY - driftY) * 0.045;

      context.clearRect(0, 0, width, height);

      for (const dot of dots) {
        dot.x += dot.vx;
        dot.y += dot.vy;

        /* Pantulan di tepi, bukan pembungkusan: titik tidak melompat dari
           kanan ke kiri di tengah pandangan. */
        if (dot.x < 0 || dot.x > width) dot.vx *= -1;
        if (dot.y < 0 || dot.y > height) dot.vy *= -1;

        context.beginPath();
        context.arc(dot.x + driftX, dot.y + driftY, dot.r, 0, Math.PI * 2);
        context.fillStyle = `rgba(${color}, ${strength})`;
        context.fill();
      }

      frame = requestAnimationFrame(draw);
    };

    const start = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };

    const onPointer = (event: PointerEvent) => {
      if (!fine) return;
      targetX = (event.clientX / window.innerWidth - 0.5) * 26;
      targetY = (event.clientY / window.innerHeight - 0.5) * 18;
    };

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((entry) => entry.isIntersecting);
        if (visible) start();
      },
      { threshold: 0 },
    );
    io.observe(host);

    const onVisibility = () => {
      hidden = document.hidden;
      if (!hidden) start();
    };

    const resize = new ResizeObserver(() => {
      build();
      start();
    });

    const theme = new MutationObserver(readColor);
    theme.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    window.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pointermove", onPointer, { passive: true });
    start();

    return () => {
      io.disconnect();
      resize.disconnect();
      theme.disconnect();
      window.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onPointer);
      if (frame) cancelAnimationFrame(frame);
      canvas.remove();
    };
  }, [fine, reduced]);

  if (reduced) return null;

  return <div ref={hostRef} className={className} aria-hidden="true" />;
}
