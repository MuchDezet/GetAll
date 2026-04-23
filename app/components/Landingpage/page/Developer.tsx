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

// ── Shared UI Types & Components ─────────────────────────────────────────────

interface TeamMember {
  id: string;
  name: string;
  role: string;
  image: string;
  focus: string;
  bio: string;
}

const TEAM_MEMBERS: TeamMember[] = [
  {
    id: "01",
    name: "Sarah Chen",
    role: "Lead ML Engineer",
    image: "/img/developer/3.jpg",
    focus: "Predictive Models",
    bio: "Architecture of our core trend-detection pipeline. Prev: DeepMind.",
  },
  {
    id: "02",
    name: "Marcus Reid",
    role: "Head of Design",
    image: "/img/developer/1.jpg",
    focus: "User Experience",
    bio: "Translating complex data streams into intuitive, human-centric interfaces.",
  },
  {
    id: "03",
    name: "Dr. Elena Rostova",
    role: "Chief Data Scientist",
    image: "/img/developer/4.jpg",
    focus: "Algorithmic Integrity",
    bio: "PhD in Applied Mathematics. Specializes in noise reduction in volatile market sets.",
  },
  {
    id: "04",
    name: "James Voltis",
    role: "Infrastructure Lead",
    image: "/img/developer/2.jpg",
    focus: "System Scalability",
    bio: "Ensuring zero-latency API responses under massive parallel loads.",
  },
];

// ── Developer Component ──────────────────────────────────────────────────────
export default function Developer() {
  const containerRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  
  // Framer Motion for sticky header fade
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });
  
  const headerOpacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);
  const headerY = useTransform(scrollYProgress, [0, 0.2], [0, -50]);

  // Use state to track mounted status for hydration safety
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Set up GSAP animations
  useEffect(() => {
    if (!isMounted || !containerRef.current || !gridRef.current) return;

    const ctx = gsap.context(() => {
      // Title reveal
      if (titleRef.current) {
        gsap.fromTo(titleRef.current.chars || titleRef.current, 
          { y: 100, opacity: 0 },
          { 
            y: 0, 
            opacity: 1, 
            duration: 1.2, 
            stagger: 0.05, 
            ease: "expo.out",
            delay: 0.2
          }
        );
      }

      // Parallax for images
      const images = gsap.utils.toArray<HTMLElement>('.dev-image-wrapper');
      images.forEach((img) => {
        gsap.to(img, {
          yPercent: 15,
          ease: "none",
          scrollTrigger: {
            trigger: img,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          }
        });
      });

      // Fade up info blocks
      const infoBlocks = gsap.utils.toArray<HTMLElement>('.dev-info-block');
      infoBlocks.forEach((block) => {
        gsap.fromTo(block,
          { opacity: 0, y: 30 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: {
              trigger: block,
              start: "top 85%",
            }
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
      {/* ── Hero Section ── */}
      <section className="relative h-[80vh] flex flex-col items-center justify-center px-4 md:px-8 border-b border-[#1A237E]/10 overflow-hidden">
        {/* Abstract shapes/grain behind hero */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.03]" style={{backgroundImage: 'url("/noise.png")'}} />
        
        <motion.div 
          className="text-center max-w-4xl z-10"
          style={{ opacity: headerOpacity, y: headerY }}
        >
          <div className="mb-6 flex justify-center">
            <span className="px-4 py-1.5 rounded-full border border-[#1A237E]/15 text-[10px] uppercase tracking-[0.2em] font-black text-[#1A237E]/60 bg-white/50 backdrop-blur-sm">
              The Engine Room
            </span>
          </div>
          <h1 
            ref={titleRef}
            className="text-5xl md:text-7xl lg:text-8xl w-full text-center tracking-tighter uppercase mb-8"
            style={{ fontFamily: "'Georgia', 'Times New Roman', serif", fontWeight: 700 }}
          >
            Driven by
            <br />
            <span style={{ 
              background: "linear-gradient(90deg, #00E5FF, #8B5CF6)", 
              WebkitBackgroundClip: "text", 
              WebkitTextFillColor: "transparent"
            }}>
              Curiosity.
            </span>
          </h1>
          <p className="max-w-xl mx-auto text-sm md:text-base text-[#1A237E]/60 font-medium leading-relaxed">
            We are a collective of researchers, engineers, and designers obsessed with extracting signal from noise. Meet the minds building Core.Systems.
          </p>
        </motion.div>
      </section>

      {/* ── Grid Section ── */}
      <section ref={gridRef} className="py-24 md:py-32 px-4 md:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 md:gap-x-12 gap-y-24 md:gap-y-32">
          {TEAM_MEMBERS.map((member, index) => {
            // Layout offsets for a masonry-like feel
            const isEven = index % 2 === 0;
            const mtClass = !isEven && index !== 0 ? "md:mt-32" : "";

            return (
              <div key={member.id} className={`flex flex-col group ${mtClass}`}>
                
                {/* Image Container */}
                <div className="relative h-[60vh] md:h-[70vh] w-full overflow-hidden rounded-2xl mb-8 bg-[#1A237E]/5">
                  <div className="absolute inset-0 bg-[#00E5FF]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700 z-10 mix-blend-overlay" />
                  <div className="dev-image-wrapper absolute inset-[-15%] w-[130%] h-[130%]">
                    <Image
                      src={member.image}
                      alt={member.name}
                      fill
                      className="object-cover grayscale group-hover:grayscale-0 transition-all duration-700 ease-in-out scale-105 group-hover:scale-100"
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                  </div>
                </div>

                {/* Info Container */}
                <div className="dev-info-block flex flex-col">
                  <div className="flex justify-between items-end border-b border-[#1A237E]/15 pb-4 mb-4">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#00E5FF] mb-2 block">
                        {member.id}
                      </span>
                      <h2 
                        className="text-3xl md:text-4xl text-[#1A237E] uppercase tracking-tight"
                        style={{ fontFamily: "'Georgia', 'Times New Roman', serif", fontWeight: 700 }}
                      >
                        {member.name}
                      </h2>
                    </div>
                    <div className="text-right pb-1">
                      <span className="text-[10px] font-black uppercase tracking-[0.1em] text-[#1A237E]/40">
                        Role
                      </span>
                      <p className="text-sm font-semibold text-[#1A237E] uppercase">{member.role}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-[9px] font-black uppercase tracking-[0.15em] text-[#1A237E]/40 block mb-1">
                        Focus
                      </span>
                      <p className="text-xs font-medium text-[#1A237E]">{member.focus}</p>
                    </div>
                    <div>
                      <span className="text-[9px] font-black uppercase tracking-[0.15em] text-[#1A237E]/40 block mb-1">
                        Bio
                      </span>
                      <p className="text-xs text-[#1A237E]/70 leading-relaxed">
                        {member.bio}
                      </p>
                    </div>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      </section>

      {/* ── Outro Section ── */}
      <section className="h-[60vh] flex flex-col items-center justify-center border-t border-[#1A237E]/10 relative overflow-hidden">
        <h2 
          className="text-4xl md:text-6xl text-center uppercase tracking-tighter text-[#1A237E] mb-6"
          style={{ fontFamily: "'Georgia', 'Times New Roman', serif", fontWeight: 700 }}
        >
          Join The
          <br />
          <span style={{ 
            background: "linear-gradient(90deg, #00E5FF, #8B5CF6)", 
            WebkitBackgroundClip: "text", 
            WebkitTextFillColor: "transparent"
          }}>
            Collective.
          </span>
        </h2>
        <button 
          className="group px-8 py-4 bg-[#1A237E] text-white rounded-full text-[10px] font-black uppercase tracking-[0.2em] hover:-translate-y-1 transition-all duration-300 shadow-lg shadow-[#1A237E]/20"
        >
          View Open Roles
          <span className="block h-[1px] w-0 bg-[#00E5FF] group-hover:w-full transition-all duration-300 mt-1" />
        </button>

        {/* Ambient footer background */}
        <div className="absolute bottom-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#00E5FF]/40 to-transparent" />
      </section>
    </div>
  );
}