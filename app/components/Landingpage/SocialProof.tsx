// SocialProof.tsx
"use client";

import React from "react";
import { motion } from "framer-motion";

const logos = ["TIKTOK", "ALIBABA", "JD.COM", "FACEBOOK", "SHOPIFY", "NOTION", "LINEAR", "STRIPE"];

const SocialProof: React.FC = () => {
  // Quadruple the logos so the seamless loop never shows a gap
  const allLogos = [...logos, ...logos, ...logos, ...logos];

  return (
    <>
      <style>{`
        @keyframes marquee {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-25%); }
        }

        .marquee-wrapper {
          overflow: hidden;
          position: relative;
          /* Fade masks on both sides */
          -webkit-mask-image: linear-gradient(
            to right,
            transparent 0%,
            black 120px,
            black calc(100% - 120px),
            transparent 100%
          );
          mask-image: linear-gradient(
            to right,
            transparent 0%,
            black 120px,
            black calc(100% - 120px),
            transparent 100%
          );
        }

        @media (max-width: 640px) {
          .marquee-wrapper {
            -webkit-mask-image: linear-gradient(
              to right,
              transparent 0%,
              black 60px,
              black calc(100% - 60px),
              transparent 100%
            );
            mask-image: linear-gradient(
              to right,
              transparent 0%,
              black 60px,
              black calc(100% - 60px),
              transparent 100%
            );
          }
        }

        .marquee-track {
          display: flex;
          align-items: center;
          width: max-content;
          /* translateX(-25%) moves exactly one set of logos (4 copies → 25% each) */
          animation: marquee 32s linear infinite;
          will-change: transform;
        }

        /* Pause on hover if desired — remove if not wanted */
        /* .marquee-wrapper:hover .marquee-track { animation-play-state: paused; } */
      `}</style>

      <section className="relative bg-white">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 w-full max-w-[1400px] mx-auto px-6 sm:px-10 md:px-16 pt-16 pb-12"
        >
          <div className="marquee-wrapper">
            <div className="marquee-track">
              {allLogos.map((logo, idx) => (
                <React.Fragment key={idx}>
                  <span className="font-sans text-[16px] font-medium text-black/15 cursor-default whitespace-nowrap tracking-wide transition-colors duration-200 hover:text-black/35 px-5">
                    {logo}
                  </span>
                  {/* Subtle vertical divider between items */}
                  <span className="w-px h-5 bg-black/10 flex-shrink-0" />
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Soft horizontal separator */}
          <div
            className="w-full h-px mt-20 opacity-[0.45]"
            style={{
              background:
                "linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.06) 20%, rgba(0,0,0,0.08) 50%, rgba(0,0,0,0.06) 80%, transparent 100%)",
            }}
          />
        </motion.div>
      </section>
    </>
  );
};

export default SocialProof;