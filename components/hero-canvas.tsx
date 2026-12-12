"use client";

import { useEffect, useRef, useState } from "react";

import styles from "./hero-canvas.module.css";

/* Jaringan dokumen: titik-titik kecil yang saling terhubung, berputar pelan
   di belakang judul. Satu-satunya konteks WebGL di halaman ini.

   Renderer tidak dibuat saat gerak dikurangi atau saat WebGL tidak tersedia;
   dalam dua kasus itu bidangnya menjadi gradien statis. Saat hero keluar
   layar, loop gambar dihentikan, bukan dibiarkan menghabiskan baterai. */
export default function HeroCanvas({ fade = false }: { fade?: boolean }) {
  const hostRef = useRef<HTMLDivElement>(null);
  /* Komponen ini hanya dirender di klien, jadi preferensi gerak bisa dibaca
     saat state pertama dibuat — bukan lewat setState di dalam effect. */
  const [fallback, setFallback] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    const host = hostRef.current;
    if (!host || fallback) return;

    let disposed = false;
    let cleanup = () => {};

    const boot = async () => {
      try {
        const THREE = await import("three");
        if (disposed || !hostRef.current) return;

        const renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: true,
          powerPreference: "low-power",
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setClearColor(0x000000, 0);
        renderer.domElement.className = styles.gl;
        host.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 20);
        camera.position.set(0, 0, 4.4);

        const group = new THREE.Group();
        scene.add(group);

        /* Sebaran titik dijaga di bidang yang lebar dan dangkal supaya
           terbaca sebagai jaringan dokumen, bukan bola. */
        const count = 30;
        const nodes: InstanceType<typeof THREE.Vector3>[] = [];
        for (let i = 0; i < count; i += 1) {
          nodes.push(
            new THREE.Vector3(
              (Math.random() - 0.5) * 4.4,
              (Math.random() - 0.5) * 2.4,
              (Math.random() - 0.5) * 1.4,
            ),
          );
        }

        const pointGeometry = new THREE.BufferGeometry();
        pointGeometry.setAttribute(
          "position",
          new THREE.Float32BufferAttribute(
            nodes.flatMap((node) => [node.x, node.y, node.z]),
            3,
          ),
        );

        const pointMaterial = new THREE.PointsMaterial({
          size: 0.045,
          sizeAttenuation: true,
          transparent: true,
          opacity: 0.95,
          depthWrite: false,
        });

        const points = new THREE.Points(pointGeometry, pointMaterial);
        group.add(points);

        /* Tiap titik tersambung ke dua tetangga terdekat. Garis yang sama
           tidak digambar dua kali. */
        const seen = new Set<string>();
        const segments: number[] = [];
        nodes.forEach((node, index) => {
          const nearest = nodes
            .map((other, otherIndex) => ({
              otherIndex,
              distance: node.distanceToSquared(other),
            }))
            .filter((entry) => entry.otherIndex !== index)
            .sort((a, b) => a.distance - b.distance)
            .slice(0, 2);

          nearest.forEach((entry) => {
            const key =
              index < entry.otherIndex
                ? `${index}:${entry.otherIndex}`
                : `${entry.otherIndex}:${index}`;
            if (seen.has(key)) return;
            seen.add(key);
            const other = nodes[entry.otherIndex];
            segments.push(node.x, node.y, node.z, other.x, other.y, other.z);
          });
        });

        const lineGeometry = new THREE.BufferGeometry();
        lineGeometry.setAttribute(
          "position",
          new THREE.Float32BufferAttribute(segments, 3),
        );

        const lineMaterial = new THREE.LineBasicMaterial({
          transparent: true,
          opacity: 0.38,
          depthWrite: false,
        });

        const lines = new THREE.LineSegments(lineGeometry, lineMaterial);
        group.add(lines);

        const readAccent = () => {
          const value = getComputedStyle(document.documentElement)
            .getPropertyValue("--p-accent")
            .trim();
          const color = new THREE.Color();
          try {
            color.set(value || "#1a4be0");
          } catch {
            color.set("#1a4be0");
          }
          pointMaterial.color.copy(color);
          lineMaterial.color.copy(color);
        };

        readAccent();

        const themeObserver = new MutationObserver(readAccent);
        themeObserver.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ["data-theme"],
        });

        const resize = () => {
          const width = host.clientWidth;
          const height = host.clientHeight;
          if (!width || !height) return;
          renderer.setSize(width, height, false);
          camera.aspect = width / height;
          camera.updateProjectionMatrix();
        };

        resize();

        const resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(host);

        let frame = 0;
        let previous = performance.now();

        const render = (now: number) => {
          const delta = Math.min(now - previous, 48) / 1000;
          previous = now;
          group.rotation.y += delta * 0.075;
          group.rotation.x = Math.sin(now * 0.00016) * 0.08;
          renderer.render(scene, camera);
          frame = requestAnimationFrame(render);
        };

        const start = () => {
          if (frame) return;
          previous = performance.now();
          frame = requestAnimationFrame(render);
        };

        const stop = () => {
          if (!frame) return;
          cancelAnimationFrame(frame);
          frame = 0;
        };

        const visibility = new IntersectionObserver(
          (entries) => {
            if (entries.some((entry) => entry.isIntersecting)) start();
            else stop();
          },
          { threshold: 0.02 },
        );

        visibility.observe(host);

        cleanup = () => {
          stop();
          visibility.disconnect();
          resizeObserver.disconnect();
          themeObserver.disconnect();
          pointGeometry.dispose();
          pointMaterial.dispose();
          lineGeometry.dispose();
          lineMaterial.dispose();
          renderer.dispose();
          renderer.forceContextLoss();
          renderer.domElement.remove();
        };
      } catch {
        if (!disposed) setFallback(true);
      }
    };

    void boot();

    return () => {
      disposed = true;
      cleanup();
    };
  }, [fallback]);

  return (
    <div
      ref={hostRef}
      className={styles.canvas}
      data-fallback={fallback ? "true" : "false"}
      data-fade={fade ? "true" : "false"}
      aria-hidden="true"
    />
  );
}
