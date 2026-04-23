// Hero.tsx
"use client";

import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface HeroProps {
  onGetStarted: () => void;
  onDocsClick?: () => void;          // ← NEW: navigates to Docs page
  mockupSrc?: string;
}

const Hero: React.FC<HeroProps> = ({
  onGetStarted,
  onDocsClick,
  mockupSrc = "/img/mockup.png",
}) => {
  const mockupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mockupRef.current) return;
    const tween = gsap.to(mockupRef.current, {
      y: -40,
      ease: "none",
      scrollTrigger: {
        trigger: mockupRef.current,
        start: "top bottom",
        end: "bottom top",
        scrub: true,
      },
    });
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, []);

  return (
    <section className="bg-white min-h-screen flex flex-col relative overflow-visible pb-32">

      {/* ——————— KONTEN (HEADLINE & CTA) ——————— */}
      <div className="relative z-10 w-full max-w-[1400px] mx-auto px-6 sm:px-10 md:px-16 pt-[184px]">
        <div className="flex items-start justify-between gap-12">

          {/* Left: Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="flex-1 leading-[1.06] text-[#1A237E] whitespace-nowrap"
            style={{
              fontFamily: "'Georgia', 'Times New Roman', serif",
              fontSize: "clamp(2rem, 3.8vw, 3.5rem)",
              fontWeight: 700,
            }}
          >
            Build AI agents.
            <br />
            <span
              style={{
                fontStyle: "italic",
                background: "linear-gradient(90deg, #00E5FF, #8B5CF6)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Automate anything.
            </span>
          </motion.h1>

          {/* Right: Description + Button (desktop) */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="hidden md:flex flex-col items-end gap-5 flex-shrink-0 max-w-[290px] pt-1"
          >
            <p className="text-right leading-relaxed text-[#1A237E]/60 text-[13px]">
              AI-native platform for modern teams.
              <br />
              Deploy agents that call, schedule, and support.
            </p>
            <div className="flex gap-2.5">
              <button
                onClick={onDocsClick}
                className="bg-[#00E5FF] text-[#1A237E] border border-[#00E5FF] rounded-lg text-[13px] font-bold px-[18px] py-2.5 cursor-pointer transition-all duration-200 hover:brightness-110 hover:-translate-y-px active:translate-y-0 shadow-lg shadow-[#00E5FF]/20"
              >
                Our Docs →
              </button>
            </div>
          </motion.div>
        </div>

        {/* Mobile CTA */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.26 }}
          className="flex md:hidden flex-col gap-4 mt-6"
        >
          <p className="text-[13px] text-[#1A237E]/60 leading-relaxed max-w-[32ch]">
            AI-native platform for modern teams. Deploy agents that call, schedule, and support.
          </p>
          <div className="flex gap-2.5">
            <button
              onClick={onDocsClick}
              className="bg-[#00E5FF] text-[#1A237E] rounded-lg text-[13px] font-bold px-[18px] py-2.5"
            >
              Our Docs →
            </button>
          </div>
        </motion.div>
      </div>

      {/* ——————— MOCKUP & CHARACTER ——————— */}
      <motion.div
        ref={mockupRef}
        initial={{ opacity: 0, y: 48 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.4, delay: 0.36, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-20 w-full max-w-[1400px] mx-auto px-6 sm:px-10 md:px-16 will-change-transform mt-11 -mb-40"
      >

        {/* CHARACTER IMAGE */}
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="absolute z-30 pointer-events-none"
          style={{
            left: "50%",
            transform: "translateX(-20%)",
            bottom: "calc(100% - 100px)",
            width: "clamp(280px, 32%, 460px)",
          }}
        >
          <img
            src="/img/cute.png"
            alt="AI Character Mascots"
            className="w-full h-auto object-contain object-bottom"
            style={{
              filter: "drop-shadow(0 8px 24px rgba(0, 229, 255, 0.15))",
              aspectRatio: "16/9",
            }}
          />
        </motion.div>

        {/* Browser Mockup */}
        <div
          className="rounded-[14px] overflow-hidden bg-white"
          style={{
            boxShadow: "0 24px 80px rgba(26, 35, 126, 0.1)",
          }}
        >
          <div className="bg-[#1A237E] h-[42px] flex items-center px-4 gap-3">
            <div className="flex gap-1.5">
              <div className="w-[11px] h-[11px] rounded-full bg-[#ff5f57]" />
              <div className="w-[11px] h-[11px] rounded-full bg-[#febc2e]" />
              <div className="w-[11px] h-[11px] rounded-full bg-[#28c840]" />
            </div>
          </div>

          <div className="relative leading-[0]">
            <img
              src="img/hero.png"
              alt="Product Mockup"
              className="w-full h-auto block max-h-[60vh] object-cover object-top"
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: "linear-gradient(to bottom, transparent 60%, white 100%)",
              }}
            />
          </div>
        </div>
      </motion.div>

    </section>
  );
};

export default Hero;