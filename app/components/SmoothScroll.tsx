"use client";

import { useEffect, useRef, useCallback } from "react";
import Lenis from "lenis";

export default function SmoothScroll({
  children,
}: {
  children: React.ReactNode;
}) {
  const lenisRef = useRef<Lenis | null>(null);
  const rafRef = useRef<number | null>(null);

  // Quintic ease-out — lebih smooth dari expo, ini yang dipakai
  // website ultra-luxury: Rolls-Royce, Porsche, Awwwards winners
  // Decelerasinya sangat gradual, scroll "landing" terasa kayak jatuh di atas bantal
  const easing = useCallback((t: number) => 1 - Math.pow(1 - t, 5), []);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.8,
      easing,

      orientation: "vertical",
      gestureOrientation: "vertical",

      // Wheel multiplier sedikit dikurangi = lebih "berat" dan terkontrol
      // Tiap scroll terasa intentional, bukan reaktif
      smoothWheel: true,
      wheelMultiplier: 0.85,

      smoothTouch: false,
      touchMultiplier: 1.6,
    });

    lenisRef.current = lenis;

    // Gunakan timestamps presisi tinggi dari RAF
    // Ini penting agar animasi tidak stuttering di monitor 120Hz+
    function raf(time: number) {
      lenis.raf(time);
      rafRef.current = requestAnimationFrame(raf);
    }

    rafRef.current = requestAnimationFrame(raf);

    // Anchor scroll — pakai easing yang sama agar konsisten
    const handleAnchorClick = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement).closest(
        "a[href^='#']"
      ) as HTMLAnchorElement | null;
      if (!anchor) return;

      const id = anchor.getAttribute("href")?.slice(1);
      if (!id) return;

      const el = document.getElementById(id);
      if (!el) return;

      e.preventDefault();
      lenis.scrollTo(el, {
        duration: 2.0,
        easing,
      });
    };

    document.addEventListener("click", handleAnchorClick);

    // Pause saat tab tidak aktif — cegah drift saat kembali ke tab
    const handleVisibilityChange = () => {
      if (document.hidden) {
        lenis.stop();
      } else {
        lenis.start();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      document.removeEventListener("click", handleAnchorClick);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      lenis.destroy();
    };
  }, [easing]);

  return <>{children}</>;
}