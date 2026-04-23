"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import EvilEye from "@/components/EvilEye";
import SplashCursor from "@/app/components/SplashCursor";

const Testimonials: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const revealRef = useRef<HTMLDivElement>(null);
  const splashCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const maskCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0.5, y: 0.5 });
  const [isHovered, setIsHovered] = useState(false);

  // Capture the splash canvas ref from SplashCursor
  const handleSplashCanvas = useCallback(
    (canvas: HTMLCanvasElement | null) => {
      splashCanvasRef.current = canvas;
    },
    []
  );

  // Live mask loop: read splash canvas alpha → apply as CSS mask on reveal layer
  useEffect(() => {
    let animId = 0;

    function updateMask() {
      const splashEl = splashCanvasRef.current;
      const revealEl = revealRef.current;

      if (splashEl && revealEl) {
        // Create offscreen 2D canvas once (small resolution for perf)
        if (!maskCanvasRef.current) {
          maskCanvasRef.current = document.createElement("canvas");
          maskCanvasRef.current.width = 128;
          maskCanvasRef.current.height = 72;
        }

        const ctx = maskCanvasRef.current.getContext("2d");
        if (ctx) {
          ctx.clearRect(0, 0, 128, 72);
          ctx.drawImage(splashEl, 0, 0, 128, 72);
          const url = maskCanvasRef.current.toDataURL();
          revealEl.style.maskImage = `url(${url})`;
          revealEl.style.webkitMaskImage = `url(${url})`;
          revealEl.style.maskSize = "100% 100%";
          (revealEl.style as any).webkitMaskSize = "100% 100%";
        }
      }

      animId = requestAnimationFrame(updateMask);
    }

    animId = requestAnimationFrame(updateMask);
    return () => cancelAnimationFrame(animId);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setMousePosition({ x, y });
  };

  return (
    <section className="relative w-full pb-24 bg-white overflow-hidden">
      <div className="mx-auto px-6 sm:px-10 md:px-16 max-w-[1400px]">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-6 mb-12">
          <div className="flex-1">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="font-bold"
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: "12px",
                letterSpacing: "0.2em",
                marginBottom: "16px",
                textTransform: "uppercase",
                background: "linear-gradient(90deg, #00E5FF, #8B5CF6)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              AUTONOMOUS ENTERPRISE
            </motion.p>

            <motion.h2
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              style={{
                fontFamily: "'Georgia', 'Times New Roman', serif",
                fontSize: "clamp(2.5rem, 5vw, 4rem)",
                fontWeight: 700,
                lineHeight: 1.1,
                color: "#1A237E",
                paddingBottom: "10px",
              }}
            >
              Run Your Digital <br />
              <span
                className="inline-block"
                style={{
                  fontStyle: "italic",
                  background: "linear-gradient(90deg, #00E5FF, #8B5CF6)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  paddingRight: "0.1em",
                }}
              >
                Company on Autopilot
              </span>
            </motion.h2>
          </div>

          <div className="md:flex-shrink-0 md:max-w-[320px] md:mb-4">
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="md:text-right text-[14px] leading-relaxed text-[#1A237E]/60"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              From customer support to strategic decisions — autonomous AI agents handle it all, 24/7, with continuous learning.
            </motion.p>
          </div>
        </div>

        {/* Interactive Image Container */}
        <div
          ref={containerRef}
          className="relative w-full h-[400px] md:h-[550px] rounded-3xl shadow-2xl bg-[#0a0a0a] overflow-hidden cursor-none group"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onMouseMove={handleMouseMove}
        >
          {/* Base Layer — always visible */}
          <div className="absolute inset-0 w-full h-full z-0">
            <div
              className="absolute inset-0 w-full h-full opacity-90"
              style={{
                backgroundImage: "url('/img/mou.jpeg')",
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            />
            {/* UBAH DISINI: Lebar container gambar kicau (diperbesar sedikit) */}
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 flex items-end justify-center pointer-events-none w-[90%] md:w-[80%] lg:w-[70%] opacity-35 grayscale-50">
              <Image
                src="/img/woman.png"
                alt="Gambar Awal"
                width={700}
                height={500}
                className="object-contain w-full h-auto transition-transform duration-1000 group-hover:scale-[1.02]"
              />
            </div>
          </div>

          {/* Reveal Layer — CSS-masked by splash canvas alpha */}
          <div
            ref={revealRef}
            className="absolute inset-0 w-full h-full z-10 pointer-events-none"
          >
            <EvilEye
              eyeColor="#00E5FF"
              intensity={1}
              pupilSize={0.1}
              irisWidth={0.8}
              glowIntensity={0.35}
              scale={3.5}
              noiseScale={0.9}
              pupilFollow={1}
              flameSpeed={0.5}
              backgroundColor="#1A237E"
            />
            {/* UBAH DISINI: Lebar container gambar cont (diperbesar sedikit) */}
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 flex items-end justify-center pointer-events-none w-[90%] md:w-[80%] lg:w-[70%]">
              <Image
                src="/img/woman1.png"
                alt="Gambar Hover"
                width={700}
                height={500}
                className="object-contain w-full h-auto contrast-125"
              />
            </div>
          </div>

          {/* Splash Fluid — visible effect + drives the mask */}
          <div
            className="absolute inset-0 w-full h-full z-20 pointer-events-none"
            style={{ mixBlendMode: "screen" }}
          >
            <SplashCursor
              containerRef={containerRef}
              canvasRefCallback={handleSplashCanvas}
              SIM_RESOLUTION={128}
              DYE_RESOLUTION={1024}
              DENSITY_DISSIPATION={0.35}
              VELOCITY_DISSIPATION={1.2}
              PRESSURE={0.1}
              PRESSURE_ITERATIONS={20}
              CURL={12}
              SPLAT_RADIUS={0.45}
              SPLAT_FORCE={10000}
              SHADING={true}
              TRANSPARENT={true}
              COLORS={[
                { r: 0.0, g: 5.5, b: 6.5 },
                { r: 4.0, g: 0.5, b: 6.5 },
                { r: 0.5, g: 3.0, b: 6.5 },
                { r: 5.0, g: 5.0, b: 6.0 },
                { r: 0.0, g: 6.0, b: 5.5 },
              ]}
            />
          </div>

          {/* Cursor center glow — thicker */}
          <div
            className="absolute inset-0 w-full h-full pointer-events-none z-30"
            style={{
              opacity: isHovered ? 1 : 0,
              transition: "opacity 0.2s ease",
              background: `
                radial-gradient(circle 60px at ${mousePosition.x * 100}% ${mousePosition.y * 100}%, rgba(0,229,255,0.4), transparent 60%),
                radial-gradient(circle 24px at ${mousePosition.x * 100}% ${mousePosition.y * 100}%, rgba(255,255,255,0.9), transparent 65%),
                radial-gradient(circle 8px at ${mousePosition.x * 100}% ${mousePosition.y * 100}%, rgba(0,229,255,1), transparent 80%)
              `,
              mixBlendMode: "screen",
            }}
          />
        </div>

        {/* Text Below Image */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
          className="mt-16 text-center"
        >
          <p
            className="text-2xl md:text-4xl font-bold"
            style={{
              fontFamily: "'Georgia', 'Times New Roman', serif",
              color: "#1A237E",
              letterSpacing: "-0.01em",
            }}
          >
            Build a company powered by{" "}
            <span
              className="inline-block"
              style={{
                background: "linear-gradient(90deg, #00E5FF, #8B5CF6)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              100% AI Agents
            </span>
          </p>
          <p
            className="mt-4 text-[16px] text-[#1A237E]/60 max-w-2xl mx-auto leading-relaxed"
            style={{ fontFamily: "'Inter', sans-serif" }}
          >
            Our platform orchestrates specialized autonomous agents that automate workflows, analyze data, and make real‑time decisions. Scale your operations without scaling headcount — your digital enterprise runs itself.
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default Testimonials;