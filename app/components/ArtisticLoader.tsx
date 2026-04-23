"use client";

import React, { useState, useEffect, useId, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { logoPaths } from "./Paths";

// --- CUSTOM EASING (Ultra Smooth & Cinematic) ---
const easeOut = [0.22, 1, 0.36, 1] as const;
const easeDraw = [0.45, 0, 0.55, 1] as const;
const easeWarp = [0.76, 0, 0.24, 1] as const; // Easing dramatis untuk efek tembus pandang
const easeFlash = [0.33, 1, 0.68, 1] as const;

type Phase = "intro" | "hold" | "exit";

export type ArtisticLoaderProps = {
  /** Dipanggil segera sebelum curtain exit — konten (Hero) bisa mount di bawah overlay. */
  onReadyToShow?: () => void;
  /** Setelah animasi exit selesai. */
  onComplete?: () => void;
};

const ArtisticLoader: React.FC<ArtisticLoaderProps> = ({ onReadyToShow, onComplete }) => {
  const uid = useId().replace(/:/g, "");
  const filterSoft = `loader-soft-${uid}`;
  const gradId = `loader-grad-${uid}`;

  const [phase, setPhase] = useState<Phase>("intro");
  const [isDrawn, setIsDrawn] = useState(false);
  const readyFired = useRef(false);

  const fireReady = useCallback(() => {
    if (readyFired.current) return;
    readyFired.current = true;
    onReadyToShow?.();
  }, [onReadyToShow]);

  // Timings
  useEffect(() => {
    const t = requestAnimationFrame(() => setIsDrawn(true));
    return () => cancelAnimationFrame(t);
  }, []);

  useEffect(() => {
    if (!isDrawn) return;
    // Waktu tunggu sebelum bersiap untuk exit
    const hold = setTimeout(() => setPhase("hold"), 2600);
    return () => clearTimeout(hold);
  }, [isDrawn]);

  useEffect(() => {
    if (phase !== "hold") return;
    const t0 = setTimeout(() => {
      fireReady();
      setPhase("exit");
    }, 420);
    return () => clearTimeout(t0);
  }, [phase, fireReady]);

  useEffect(() => {
    if (phase !== "exit") return;
    const done = setTimeout(() => {
      onComplete?.();
    }, 1500); // Durasi total sebelum unmount
    return () => clearTimeout(done);
  }, [phase, onComplete]);

  const exiting = phase === "exit";

  return (
    <AnimatePresence mode="wait">
      {/* Wrapper Utama dengan perspective untuk efek 3D */}
      <motion.div
        key="loader-root"
        className="fixed inset-0 z-[1100] flex items-center justify-center overflow-hidden pointer-events-none"
        style={{ perspective: "1200px" }}
      >
        {/* === BACKGROUND ATMOSFER === */}
        {/* Saat exit, background akan membesar dan memudar halus */}
        <motion.div
          aria-hidden
          className="absolute inset-0 z-0 origin-center bg-white"
          initial={{ scale: 1.05, opacity: 1 }}
          animate={
            exiting
              ? { scale: 1.3, opacity: 0, filter: "blur(24px)" }
              : { scale: 1, opacity: 1, filter: "blur(0px)" }
          }
          transition={{ duration: 1.2, ease: easeWarp }}
        >
          {/* Cinematic Ambient Video */}
          <video
            src="/video/buklak.mp4"
            autoPlay
            loop
            muted
            playsInline
            className="absolute inset-0 w-full h-full object-cover opacity-[0.55]"
          />
          
          {/* Soft Glass & Gradients on top of video */}
          <div 
            className="absolute inset-0"
            style={{
              background: `
                radial-gradient(ellipse 120% 80% at 20% 20%, rgb(168 200 248 / 0.45), transparent 60%),
                radial-gradient(ellipse 100% 70% at 85% 75%, rgb(240 168 208 / 0.35), transparent 50%),
                radial-gradient(ellipse 80% 60% at 50% 100%, rgb(200 168 240 / 0.3), transparent 50%),
                linear-gradient(165deg, rgba(244,246,251,0.45) 0%, rgba(238,241,248,0.5) 40%, rgba(248,245,251,0.45) 100%)
              `,
              backdropFilter: "blur(16px)",
              WebkitBackdropFilter: "blur(16px)",
            }}
          />

          {/* Grain halus */}
          <div
            className="absolute inset-0 opacity-[0.22] mix-blend-overlay"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
              backgroundSize: "200px 200px",
            }}
          />
          {/* Grid tipis */}
          <div
            className="absolute inset-0 opacity-[0.2]"
            style={{
              backgroundImage:
                "linear-gradient(rgb(15 23 42 / 0.04) 1px, transparent 1px), linear-gradient(90deg, rgb(15 23 42 / 0.04) 1px, transparent 1px)",
              backgroundSize: "56px 56px",
            }}
          />
        </motion.div>

        {/* Sinar sapuan diagonal (hanya intro / hold) */}
        {!exiting && (
          <motion.div
            aria-hidden
            className="absolute -inset-[40%] z-0 rotate-12 opacity-0"
            initial={{ opacity: 0, x: "-30%" }}
            animate={{ opacity: [0, 0.45, 0], x: ["-30%", "120%"] }}
            transition={{ duration: 2.8, delay: 0.6, ease: easeDraw }}
            style={{
              background: `linear-gradient(90deg, transparent 0%, rgb(255 255 255 / 0.5) 45%, transparent 70%)`,
              width: "45%",
            }}
          />
        )}

        {/* === KONTEN TENGAH (LOGO & TEXT) === */}
        <div className="relative z-10 flex flex-col items-center justify-center px-4 w-full h-full">
          
          {/* LOGO FLY-THROUGH 3D EFFECT */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, rotateX: -5, y: 10 }}
            animate={
              exiting
                // Cinematic Dive: Logo terlempar ke depan menembus layar
                ? { 
                    opacity: 0, 
                    scale: 6, 
                    y: "-15vh", // Bergerak sedikit ke atas saat membesar
                    rotateX: 10, 
                    filter: "blur(20px)",
                  }
                : isDrawn
                  ? { opacity: 1, scale: 1, rotateX: 0, y: 0, filter: "blur(0px)" }
                  : {}
            }
            transition={
              exiting
                ? { duration: 1.1, ease: easeWarp }
                : { duration: 0.85, ease: easeOut }
            }
            className="relative transform-gpu" // Memastikan hardware acceleration
          >
            <svg
              viewBox="0 0 2048 790"
              className="h-auto w-[min(90vw,800px)] max-w-[880px] overflow-visible"
              style={{
                filter: exiting ? undefined : "drop-shadow(0 28px 48px rgb(31 125 197 / 0.15))",
              }}
              role="img"
              aria-label="Memuat"
            >
              <defs>
                <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#1F7DC5" stopOpacity="0.45" />
                  <stop offset="50%" stopColor="#DD2475" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#8544AF" stopOpacity="0.45" />
                </linearGradient>
                <filter id={filterSoft} x="-10%" y="-10%" width="120%" height="120%">
                  <feGaussianBlur in="SourceGraphic" stdDeviation="0.4" result="b" />
                  <feColorMatrix
                    in="b"
                    type="matrix"
                    values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.94 0"
                  />
                </filter>
              </defs>

              {/* Halo Tipis Background memancar dari logo */}
              <ellipse
                cx="1024"
                cy="395"
                rx="560"
                ry="240"
                fill={`url(#${gradId})`}
                opacity={0.65}
                style={{ filter: "blur(48px)" }}
              />

              {logoPaths.map((item, i) => (
                <g key={i} transform={item.transform}>
                  <motion.path
                    d={item.d}
                    fill="none"
                    stroke={item.fill}
                    strokeWidth={1.35}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={isDrawn ? { pathLength: 1, opacity: 1 } : {}}
                    transition={{
                      pathLength: { delay: i * 0.1, duration: 1.45, ease: easeDraw },
                      opacity: { delay: i * 0.1, duration: 0.4 },
                    }}
                    style={{ filter: `url(#${filterSoft})` }}
                  />
                  <motion.path
                    d={item.d}
                    fill={item.fill}
                    initial={{ opacity: 0 }}
                    animate={isDrawn ? { opacity: 1 } : {}}
                    transition={{ delay: 0.85 + i * 0.08, duration: 0.75, ease: easeOut }}
                  />
                </g>
              ))}
            </svg>
          </motion.div>

          {/* TEKS LOADING - Terhisap ke bawah saat exit */}
          <motion.div
            className="absolute bottom-[20%] md:bottom-[25%] flex flex-col items-center gap-3"
            initial={{ opacity: 0, y: 15 }}
            animate={
              exiting
                ? { opacity: 0, y: 40, scale: 0.9, filter: "blur(10px)" }
                : isDrawn
                  ? { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }
                  : {}
            }
            transition={
              exiting
                ? { duration: 0.6, ease: easeOut }
                : { delay: 1.1, duration: 0.55, ease: easeOut }
            }
          >
            <span className="text-[10px] font-bold uppercase tracking-[0.65em] text-slate-500/80 drop-shadow-sm">
              Memuat pengalaman
            </span>
            <div className="flex gap-1.5">
              {[0, 1, 2].map((j) => (
                <motion.span
                  key={j}
                  className="h-1.5 w-1.5 rounded-full bg-blue-400/60"
                  animate={exiting ? {} : { opacity: [0.3, 1, 0.3], scale: [0.8, 1.2, 0.8] }}
                  transition={{
                    duration: 1.4,
                    repeat: Infinity,
                    delay: j * 0.2,
                    ease: "easeInOut",
                  }}
                />
              ))}
            </div>
          </motion.div>
        </div>

        {/* === LIGHT BURST EFFECT === */}
        {/* Kilatan cahaya putih halus sesaat sebelum transisi untuk menjembatani pergantian halaman */}
        {exiting && (
          <motion.div
            className="absolute inset-0 z-50 bg-white"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.85, 0] }}
            transition={{ duration: 1, ease: easeFlash, delay: 0.2 }}
            style={{ mixBlendMode: "screen" }}
          />
        )}
      </motion.div>
    </AnimatePresence>
  );
};

export default ArtisticLoader;