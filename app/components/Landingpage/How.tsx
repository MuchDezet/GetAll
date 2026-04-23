"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

type SectionData = {
  tag: string;
  title: string;
  items: {
    title: string;
    description?: string;
  }[];
  defaultActive: number;
  mockupBg: string;
  mockupElement: React.ReactNode;
};

const HOW_DATA: SectionData[] = [
  {
    tag: "Inbound Q&A agent",
    title: "Help leads validate with AI chat",
    items: [
      {
        title: "Engages visitors and answers their questions",
      },
      {
        title: "Qualifies leads and nudges them towards next steps",
        description:
          "Identifies intent, filters high-value leads, and guides prospects toward the right next action.",
      },
      {
        title: "Retains memory and passes context",
      },
    ],
    defaultActive: 1,
    mockupBg: "bg-gradient-to-br from-[#00E5FF]/20 via-[#8B5CF6]/10 to-[#1A237E]/5",
    mockupElement: (
      <div className="flex flex-col gap-3 w-64 text-xs p-4 relative z-10 pointer-events-none">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="self-start bg-white shadow-sm text-[#1A237E] px-4 py-3 rounded-2xl rounded-bl-sm border border-[#1A237E]/5"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          Are you using some kind of eCommerce platform already?
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="self-end bg-white shadow-sm text-[#1A237E] px-4 py-3 rounded-2xl rounded-br-sm border border-[#1A237E]/5"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          I'm using Shopify
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className="self-start bg-white shadow-sm text-[#1A237E] px-4 py-3 rounded-2xl rounded-bl-sm border border-[#1A237E]/5"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          Got it! I'll make sure to cover Shopify integration in our demo.
        </motion.div>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
          className="mt-2 w-full flex items-center bg-white shadow-sm border border-[#1A237E]/10 p-2 rounded-full text-[#1A237E]/40"
        >
          <div className="flex-1 px-2" style={{ fontFamily: "'Inter', sans-serif" }}>
            Chat with me...
          </div>
          <div className="w-6 h-6 rounded-full bg-gradient-to-r from-[#00E5FF]/20 to-[#8B5CF6]/20 flex items-center justify-center text-[#00E5FF]">
            ↓
          </div>
        </motion.div>
      </div>
    ),
  },
  {
    tag: "Demo agent",
    title: "Give 1:1 demos at scale with an AI expert",
    items: [
      {
        title: "Runs deep-dive demo sessions",
      },
      {
        title: "Gathers insights from conversations",
        description:
          "Captures key signals, needs, and preferences directly from each interaction.",
      },
      {
        title: "Turns visitors into customers",
      },
    ],
    defaultActive: 1,
    mockupBg: "bg-gradient-to-tr from-[#8B5CF6]/20 via-[#00E5FF]/10 to-[#1A237E]/5",
    mockupElement: (
      <div className="relative w-64 h-40 bg-white/40 backdrop-blur-md rounded-2xl border border-[#1A237E]/5 shadow-xl overflow-hidden flex items-center justify-center pointer-events-none">
        <div className="w-16 h-24 border border-[#1A237E]/10 bg-white/50 rounded-xl mr-2 ml-4"></div>
        <div className="flex-1 h-24 border border-[#1A237E]/10 bg-white/50 rounded-xl mr-4 flex items-center justify-center relative">
          <motion.div
            animate={{ x: [0, 5, 0] }}
            transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
            className="w-0 h-0 border-t-[6px] border-t-transparent border-l-[10px] border-l-[#00E5FF] border-b-[6px] border-b-transparent"
          />
        </div>
      </div>
    ),
  },
  {
    tag: "Onboarding agent",
    title: "Provide tailored onboarding with an AI guide",
    items: [
      {
        title: "Knows your product inside out",
      },
      {
        title: "Navigates directly inside your UI",
        description:
          "Shows new customers how to use your product with a second cursor.",
      },
      {
        title: "Helps your users reach their goals",
      },
    ],
    defaultActive: 1,
    mockupBg: "bg-gradient-to-tl from-[#1A237E]/10 via-[#00E5FF]/10 to-[#8B5CF6]/10",
    mockupElement: (
      <div className="relative w-72 h-48 pointer-events-none">
        <div className="absolute inset-0 bg-white/60 backdrop-blur-md rounded-xl shadow-lg border border-[#1A237E]/5 flex flex-col p-3 gap-2">
          <div className="flex gap-2 mb-1">
            <div className="w-3 h-3 rounded-full border border-[#1A237E]/20" />
            <div className="flex-1 border border-[#1A237E]/10 rounded-sm" />
            <div className="flex-1 border border-[#1A237E]/10 rounded-sm" />
          </div>
          <div className="flex-1 flex gap-2">
            <div className="w-6 h-full border border-[#1A237E]/10 rounded-sm" />
            <div className="flex-1 border border-[#1A237E]/10 rounded-sm bg-white/60 flex flex-col items-center justify-center" />
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
          className="absolute bottom-2 left-6 w-56 bg-white rounded-xl shadow-lg border border-[#1A237E]/5 p-3 flex flex-col gap-2 z-20"
        >
          <div
            className="flex items-center gap-2 text-[10px] text-[#1A237E]/70 font-medium"
            style={{ fontFamily: "'Inter', sans-serif" }}
          >
            <div className="w-4 h-4 bg-gradient-to-r from-[#00E5FF]/20 to-[#8B5CF6]/20 rounded flex items-center justify-center">
              ✨
            </div>
            Holly · AI onboarding agent
          </div>
          <div
            className="bg-[#F8FAFC] p-2 rounded text-xs text-[#1A237E] font-medium"
            style={{ fontFamily: "'Inter', sans-serif" }}
          >
            First, click on "Organization"
          </div>
        </motion.div>

        <motion.div
          animate={{ x: [0, 20, 0], y: [0, -10, 0] }}
          transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
          className="absolute bottom-16 left-12 z-30"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M5.5 3.5L18.5 10.5L12 12.5L10 19L5.5 3.5Z"
              fill="#00E5FF"
              stroke="white"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
        </motion.div>
      </div>
    ),
  },
];

const AccordionItem = ({
  item,
  isActive,
  onClick,
}: {
  item: SectionData["items"][0];
  isActive: boolean;
  onClick: () => void;
}) => {
  return (
    <div className="border-b border-[#1A237E]/10 last:border-0 overflow-hidden">
      <button
        onClick={onClick}
        className="w-full text-left py-5 flex flex-col justify-center transition-colors hover:bg-[#1A237E]/[0.02]"
      >
        <span
          className={`font-medium text-[15px] transition-colors ${
            isActive ? "text-[#1A237E]" : "text-[#1A237E]/60"
          }`}
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          {item.title}
        </span>
        <AnimatePresence initial={false}>
          {isActive && item.description && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              <p
                className="mt-2 text-sm text-[#1A237E]/60 leading-relaxed pr-4"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                {item.description}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </button>
    </div>
  );
};

export default function How() {
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap');

        .gradient-text-sub {
          background: linear-gradient(90deg, #00E5FF, #8B5CF6);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
      `}</style>

      <section
        id="how"
        className="bg-white overflow-hidden"
        style={{ paddingTop: "100px", paddingBottom: "120px" }}
      >
        <div className="w-full max-w-[1300px] mx-auto px-6 md:px-12">
          {/* Header — persis seperti Features: flex row, justify-between, items-start */}
          <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-6 md:gap-12 mb-20">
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
                The Agents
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
                Deploy agents across your{" "}
                <br />
                <span
                  style={{
                    fontStyle: "italic",
                    background: "linear-gradient(90deg, #00E5FF, #8B5CF6)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  customer journey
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
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                Most buyer journeys are full of hurdles, each contributing to drop-off.
                Let our agents handhold your prospects from intent to activation.
              </motion.p>
            </div>
          </div>

          {/* Rows */}
          <div className="flex flex-col gap-24 md:gap-32">
            {HOW_DATA.map((section, idx) => (
              <HowRow key={idx} section={section} index={idx} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

function HowRow({ section, index }: { section: SectionData; index: number }) {
  const [activeIndex, setActiveIndex] = useState(section.defaultActive);
  const isEven = index % 2 === 1;

  return (
    <div
      className={`flex flex-col gap-10 md:gap-16 ${
        isEven ? "md:flex-row-reverse" : "md:flex-row"
      } items-center`}
    >
      {/* Text Context */}
      <div className="w-full md:w-5/12 flex flex-col">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-8"
        >
          <span
            className="inline-block px-3 py-1 bg-[#1A237E]/5 text-[11px] font-medium tracking-wide uppercase text-[#1A237E]/70 rounded-full mb-6"
            style={{ fontFamily: "'Inter', sans-serif" }}
          >
            {section.tag}
          </span>
          <h3
            className="text-3xl md:text-4xl text-[#1A237E] font-bold leading-tight"
            style={{ fontFamily: "'Georgia', 'Times New Roman', serif" }}
          >
            {section.title}
          </h3>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="border-t border-[#1A237E]/10"
        >
          {section.items.map((item, i) => (
            <AccordionItem
              key={i}
              item={item}
              isActive={activeIndex === i}
              onClick={() => setActiveIndex(activeIndex === i ? -1 : i)}
            />
          ))}
        </motion.div>
      </div>

      {/* Visual Mockup */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 0.2, duration: 0.6 }}
        className="w-full md:w-7/12"
      >
        <div
          className={`relative w-full aspect-square md:aspect-[4/3] rounded-[24px] overflow-hidden border border-[#1A237E]/5 shadow-sm ${section.mockupBg}`}
        >
          {/* Subtle noise overlay */}
          <div
            className="absolute inset-0 opacity-[0.03] mix-blend-overlay pointer-events-none"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
              backgroundRepeat: "repeat",
              backgroundSize: "128px 128px",
            }}
          />
          <div className="absolute inset-0 backdrop-blur-[80px]" />
          <div className="absolute inset-0 flex items-center justify-center p-8">
            {section.mockupElement}
          </div>
        </div>
      </motion.div>
    </div>
  );
}