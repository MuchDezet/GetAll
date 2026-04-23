"use client";

import React from "react";
import { motion } from "framer-motion";

const bentoFeatures = [
  {
    title: "Visual AI Orchestrator",
    desc: "Design autonomous workflows with a drag-and-drop node interface. Bridge LLMs with on-chain actions in seconds.",
    image: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600&q=80",
    imageAlt: "AI workflow orchestration visualization",
    size: "col-span-12 md:col-span-8",
    sizes: "(max-width: 768px) 100vw, 70vw",
    bg: "bg-[#F8FAFC]",
    delay: 0.1,
  },
  {
    title: "On-Chain Identity",
    desc: "Secure decentralized authentication. Manage your digital footprint with zero-knowledge proofs.",
    image: "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=600&q=80",
    imageAlt: "Blockchain identity and security",
    size: "col-span-12 md:col-span-4",
    sizes: "(max-width: 768px) 100vw, 33vw",
    bg: "bg-[#F1F5F9]",
    delay: 0.2,
  },
  {
    title: "Market Intelligence",
    desc: "Real-time data aggregation from global marketplaces. Track trends with AI-powered scraping precision.",
    image: "./img/hero.png",
    imageAlt: "Market data and analytics dashboard",
    size: "col-span-12 md:col-span-5",
    sizes: "(max-width: 768px) 100vw, 42vw",
    bg: "bg-[#F1F5F9]",
    delay: 0.3,
  },
  {
    title: "Autonomous Trading",
    desc: "Deploy intelligent agents using the OpenClaw framework. Navigate volatile markets with 24/7 execution.",
    image: "https://images.unsplash.com/photo-1642790551116-18e4f468e3b4?w=600&q=80",
    imageAlt: "Autonomous trading bot and crypto market",
    size: "col-span-12 md:col-span-7",
    sizes: "(max-width: 768px) 100vw, 58vw",
    bg: "bg-[#F8FAFC]",
    delay: 0.4,
  },
];

const Features: React.FC = () => {
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap');

        .feature-card {
          border-radius: 24px;
          position: relative;
          overflow: hidden;
          transition: all 0.5s cubic-bezier(0.23, 1, 0.32, 1);
          border: 1px solid rgba(26, 35, 126, 0.05);
        }

        .feature-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 20px 40px rgba(26, 35, 126, 0.05);
        }

        .gradient-text-sub {
          background: linear-gradient(90deg, #00E5FF, #8B5CF6);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .mock-element {
          background: white;
          border-radius: 12px;
          box-shadow: 0 10px 25px rgba(26, 35, 126, 0.08);
          position: absolute;
          z-index: 10;
        }
      `}</style>

      <section
        id="features"
        className="bg-white overflow-hidden"
        style={{ paddingTop: "40px", paddingBottom: "120px" }}
      >
        <div className="w-full max-w-[1300px] mx-auto px-6 md:px-12">
          {/* Header — persis seperti Hero: flex row, justify-between, items-start */}
          <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-6 md:gap-12 mb-16">
            {/* Kolom Kiri: Label + Title */}
            <div className="flex-1">
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="gradient-text-sub font-bold"
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "12px",
                  letterSpacing: "0.2em",
                  marginBottom: "16px",
                  textTransform: "uppercase",
                }}
              >
                The Ecosystem
              </motion.p>

              <motion.h2
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                style={{
                  fontFamily: "'Georgia', 'Times New Roman', serif",
                  fontSize: "clamp(2rem, 4vw, 3.5rem)",
                  fontWeight: 700,
                  lineHeight: 1.1,
                  maxWidth: "25ch",
                  color: "#1A237E",
                }}
              >
                We’ve built the core, <br />
                <span
                  style={{
                    fontStyle: "italic",
                    background: "linear-gradient(90deg, #00E5FF, #8B5CF6)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  now it’s your turn to scale.
                </span>
              </motion.h2>
            </div>

            {/* Kolom Kanan: Deskripsi — sejajar secara visual dengan h2 */}
            <div className="md:flex-shrink-0 md:max-w-[290px] md:mt-[30px]">
              <motion.p
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                className="text-right text-[13px] leading-relaxed text-[#1A237E]/60"
              >
                Whether you are automating workflows or managing Web3 assets,
                everything is designed to flow effortlessly within a single interface.
              </motion.p>
            </div>
          </div>

          {/* Grid Bento (tidak berubah) */}
          <div className="grid grid-cols-12 gap-5">
            {bentoFeatures.map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: feature.delay }}
                viewport={{ once: true }}
                className={`feature-card ${feature.bg} ${feature.size} min-h-[380px] p-8 flex flex-col justify-between`}
              >
                {/* Text Content */}
                <div className="relative z-20">
                  <h3
                    className="mb-3"
                    style={{
                      fontFamily: "'Georgia', 'Times New Roman', serif",
                      fontSize: "22px",
                      fontWeight: 700,
                      color: "#1A237E",
                    }}
                  >
                    {feature.title}
                  </h3>
                  <p
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "13.5px",
                      lineHeight: 1.6,
                      color: "rgba(26, 35, 126, 0.7)",
                      maxWidth: "32ch",
                    }}
                  >
                    {feature.desc}
                  </p>
                </div>

                {/* Decorative Image Elements */}
                <div className="absolute right-[-10%] bottom-[-5%] w-[70%] h-[60%] opacity-90 pointer-events-none">
                  <div className="w-full h-full bg-white rounded-t-2xl shadow-xl border border-[cd]/5 overflow-hidden">
                    <div className="w-full h-full overflow-hidden">
                      <img
                        src={feature.image}
                        alt={feature.imageAlt}
                        className="w-full h-full object-cover"
                        style={{ filter: "saturate(0.85) brightness(1.05)" }}
                      />
                    </div>
                  </div>

                  <motion.div
                    animate={{ y: [0, -10, 0] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                    className="mock-element p-3 w-32 left-[-20px] top-[20%]"
                  >
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#00E5FF] mb-1">
                      Active
                    </div>
                    <div className="h-1 w-full bg-[#00E5FF]/20 rounded" />
                  </motion.div>
                </div>

                {/* Footer Link */}
                <div className="relative z-20">
                  <div className="flex items-center gap-2 text-[12px] font-bold text-[#1A237E] group cursor-pointer">
                    Explore Module
                    <span className="text-[#00E5FF] transition-transform group-hover:translate-x-1">
                      →
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default Features;