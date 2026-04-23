"use client";

import React, { useRef, useState, useEffect } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import gsap from "gsap";
import ScrollTrigger from "gsap/dist/ScrollTrigger";

// Register GSAP ScrollTrigger
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

// ─── Shared UI Types & Data ─────────────────────────────────────────────────

interface UsecaseItem {
  id: string; // "I", "II", "III"
  title: string;
  category: string;
  image: string;
  metric: string;
  metricLabel: string;
  desc: string;
}

const USECASES: UsecaseItem[] = [
  {
    id: "I",
    title: "Viral Product Prediction",
    category: "E-Commerce",
    image: "/img/usecase1.jpg",
    metric: "94%",
    metricLabel: "Prediction Accuracy",
    desc: "By analyzing unstructured social discourse, we identified the 'glass skin' trend 47 days before peak search volume, allowing early suppliers to dominate the market.",
  },
  {
    id: "II",
    title: "Market Gap Analysis",
    category: "SaaS & Tech",
    image: "/img/usecase2.jpg",
    metric: "3.2x",
    metricLabel: "Faster GTM",
    desc: "Our platform maps saturated product features against unmet user complaints, generating precise feature-roadmaps for B2B software companies.",
  },
  {
    id: "III",
    title: "Supplier Risk Detection",
    category: "Logistics",
    image: "/img/usecase3.jpg",
    metric: "Zero",
    metricLabel: "Supply Chain Disruptions",
    desc: "Continuous monitoring of geopolitical and localized shipment data proactively flags failing suppliers before inventory reaches critical lows.",
  },
];

// ─── Main Component ─────────────────────────────────────────────────────────
export default function Usecase() {
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const sectionsRef = useRef<(HTMLElement | null)[]>([]);

  // Mount state untuk hydration safety
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => setIsMounted(true), []);

  // Framer Motion untuk animasi header sticky
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });
  const headerY = useTransform(scrollYProgress, [0, 0.2], [0, -50]);
  const headerOpacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);

  // GSAP animations
  useEffect(() => {
    if (!isMounted || !containerRef.current) return;

    const ctx = gsap.context(() => {
      // Title reveal (seperti di Developer)
      if (titleRef.current) {
        gsap.fromTo(
          titleRef.current,
          { y: 100, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1.2,
            ease: "expo.out",
            delay: 0.2,
          }
        );
      }

      // Animasi setiap section use case
      sectionsRef.current.forEach((section) => {
        if (!section) return;
        const img = section.querySelector(".uc-img");
        const text = section.querySelector(".uc-text");

        gsap.fromTo(
          img,
          { scale: 1.1, opacity: 0, y: 40 },
          {
            scale: 1,
            opacity: 1,
            y: 0,
            duration: 1.2,
            ease: "expo.out",
            scrollTrigger: {
              trigger: section,
              start: "top 75%",
            },
          }
        );

        gsap.fromTo(
          text,
          { opacity: 0, x: -30 },
          {
            opacity: 1,
            x: 0,
            duration: 1,
            delay: 0.2,
            ease: "power2.out",
            scrollTrigger: {
              trigger: section,
              start: "top 75%",
            },
          }
        );
      });
    }, containerRef);

    return () => ctx.revert();
  }, [isMounted]);

  return (
    <div
      ref={containerRef}
      className="min-h-screen bg-white text-[#1A237E] font-sans overflow-x-hidden selection:bg-[#00E5FF]/30 selection:text-[#1A237E]"
    >
      {/* ─── Hero Section (Disamakan dengan Developer.tsx) ─── */}
      <section className="relative h-[80vh] flex flex-col items-center justify-center px-4 md:px-8 border-b border-[#1A237E]/10 overflow-hidden">
        {/* Noise texture */}
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.03]"
          style={{ backgroundImage: 'url("/noise.png")' }}
        />

        <motion.div
          className="text-center max-w-4xl z-10"
          style={{ opacity: headerOpacity, y: headerY }}
        >
          {/* Pill badge (seperti di Developer) */}
          <div className="mb-6 flex justify-center">
            <span className="px-4 py-1.5 rounded-full border border-[#1A237E]/15 text-[10px] uppercase tracking-[0.2em] font-black text-[#1A237E]/60 bg-white/50 backdrop-blur-sm">
              Applied Intelligence
            </span>
          </div>

          {/* Judul utama */}
          <h1
            ref={titleRef}
            className="text-5xl md:text-7xl lg:text-8xl w-full text-center tracking-tighter uppercase mb-8"
            style={{
              fontFamily: "'Georgia', 'Times New Roman', serif",
              fontWeight: 700,
            }}
          >
            Proof Of
            <br />
            <span
              style={{
                background: "linear-gradient(90deg, #00E5FF, #8B5CF6)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Concept.
            </span>
          </h1>

          {/* Deskripsi pendek */}
          <p className="max-w-xl mx-auto text-sm md:text-base text-[#1A237E]/60 font-medium leading-relaxed">
            Real‑world results from our data intelligence engine — validated
            across e‑commerce, SaaS, and global supply chains.
          </p>
        </motion.div>
      </section>

      {/* ─── Content Section (Use Cases Grid) ─── */}
      <div ref={triggerRef} className="pb-32">
        {USECASES.map((uc, i) => (
          <section
            key={uc.id}
            ref={(el) => {
              sectionsRef.current[i] = el;
            }}
            className={`relative py-24 md:py-32 px-4 md:px-8 max-w-7xl mx-auto border-b border-[#1A237E]/10 flex flex-col ${
              i % 2 !== 0 ? "md:flex-row-reverse" : "md:flex-row"
            } gap-12 md:gap-24 items-center`}
          >
            {/* Roman Numeral Background */}
            <div
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[20vw] md:text-[15vw] font-black text-[#1A237E]/[0.02] pointer-events-none z-0 tracking-tighter"
              style={{ fontFamily: "'Georgia', 'Times New Roman', serif" }}
            >
              {uc.id}
            </div>

            {/* Image */}
            <div className="w-full md:w-1/2 relative z-10 group">
              <div className="uc-img relative aspect-[4/5] md:aspect-square w-full overflow-hidden rounded-2xl bg-[#1A237E]/5">
                <div className="absolute inset-0 bg-gradient-to-tr from-[#00E5FF]/10 to-[#8B5CF6]/10 opacity-0 group-hover:opacity-100 transition-opacity duration-700 z-10 mix-blend-overlay" />
                <Image
                  src={uc.image}
                  alt={uc.title}
                  fill
                  className="object-cover grayscale group-hover:grayscale-0 transition-all duration-700 group-hover:scale-105"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              </div>
            </div>

            {/* Text Content */}
            <div className="w-full md:w-1/2 relative z-10 uc-text flex flex-col justify-center">
              <div className="flex items-center gap-4 mb-6">
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#00E5FF]">
                  {uc.id}
                </span>
                <span className="w-12 h-[1px] bg-[#1A237E]/20" />
                <span className="text-[9px] font-black uppercase tracking-[0.2em] text-[#1A237E]/50">
                  {uc.category}
                </span>
              </div>

              <h2
                className="text-4xl md:text-5xl uppercase tracking-tight text-[#1A237E] mb-8"
                style={{
                  fontFamily: "'Georgia', 'Times New Roman', serif",
                  fontWeight: 700,
                }}
              >
                {uc.title}
              </h2>

              <p className="text-sm md:text-base text-[#1A237E]/70 leading-relaxed font-medium mb-12 max-w-md">
                {uc.desc}
              </p>

              <div className="flex flex-col border-l-2 border-[#00E5FF] pl-6 py-2">
                <span className="text-5xl md:text-6xl font-black text-[#1A237E] tracking-tighter mb-1">
                  {uc.metric}
                </span>
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#1A237E]/40">
                  {uc.metricLabel}
                </span>
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}