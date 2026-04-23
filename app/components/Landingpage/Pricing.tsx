// Pricing.tsx
"use client";

import React from "react";
import { motion } from "framer-motion";

interface PricingProps {
  onGetStarted: (plan?: string) => void;
  onContactSales?: () => void;
}

const tiers = [
  {
    name: "Free",
    price: "$0",
    period: "/mo",
    desc: "Perfect for individuals and small teams exploring AI automation.",
    perks: [
      "1,000 agent actions / month",
      "Up to 3 active workflows",
      "Node-based editor (basic nodes)",
      "Community support",
      "Basic AI memory (last 5 interactions)",
      "Email & chat triggers",
    ],
  },
  {
    name: "Pro",
    price: "$49",
    period: "/mo",
    desc: "For growing teams that need powerful automation and integrations.",
    featured: true,
    perks: [
      "10,000 agent actions / month",
      "Up to 20 active workflows",
      "All node types (LLM, webhook, cron, integrations)",
      "Persistent memory (unlimited history)",
      "Priority email & chat support",
      "Outbound voice calls (Twilio)",
      "Meeting room with AI transcription",
      "Custom integrations via API",
    ],
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "",
    desc: "For organizations requiring scale, security, and dedicated support.",
    perks: [
      "Unlimited agent actions",
      "Unlimited active workflows",
      "Self-hosted option (AWS/GCP/Azure)",
      "SOC2 Type II compliance",
      "SLA guarantee (99.99% uptime)",
      "24/7 dedicated support",
      "Custom AI model fine-tuning",
      "White-label dashboard",
      "SSO & advanced RBAC",
    ],
  },
];

const Check = ({ featured }: { featured?: boolean }) => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ flexShrink: 0, marginTop: 2 }}>
    <path
      d="M2.5 7L5.5 10L11.5 4"
      stroke={featured ? "white" : "#00E5FF"}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const Pricing: React.FC<PricingProps> = ({ onGetStarted, onContactSales }) => {
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap');

        .pricing-card {
          border-radius: 24px;
          position: relative;
          overflow: hidden;
          transition: all 0.5s cubic-bezier(0.23, 1, 0.32, 1);
          border: 1px solid rgba(26, 35, 126, 0.06);
          background: #F8FAFC;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.02);
          height: 100%;
          display: flex;
          flex-direction: column;
        }

        .pricing-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 20px 40px rgba(26, 35, 126, 0.06);
          border-color: rgba(0, 229, 255, 0.2);
        }

        .pricing-card.featured-card {
          background: #0A0F1C;
          border: 1px solid rgba(0, 229, 255, 0.15);
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
        }

        .pricing-card.featured-card:hover {
          box-shadow: 0 24px 48px -12px rgba(0, 229, 255, 0.2);
          border-color: rgba(0, 229, 255, 0.4);
        }

        .pricing-cta {
          font-family: 'Inter', sans-serif;
          font-weight: 600;
          font-size: 13px;
          letter-spacing: 0.02em;
          transition: all 0.3s cubic-bezier(0.23, 1, 0.32, 1);
          border-radius: 40px;
          padding: 12px 20px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          cursor: pointer;
          background: transparent;
          border: 1px solid rgba(0, 229, 255, 0.4);
          color: #1A237E;
          width: 100%;
          position: relative;
          z-index: 10;
        }

        .pricing-cta:hover {
          background: rgba(0, 229, 255, 0.05);
          border-color: #00E5FF;
          transform: scale(1.02);
        }

        .featured-card .pricing-cta {
          background: linear-gradient(90deg, #00E5FF 0%, #8B5CF6 100%);
          border: none;
          color: #0A0F1C;
          font-weight: 600;
          box-shadow: 0 4px 12px rgba(0, 229, 255, 0.25);
        }

        .featured-card .pricing-cta:hover {
          box-shadow: 0 6px 16px rgba(139, 92, 246, 0.4);
          transform: translateY(-2px) scale(1.02);
        }

        .pricing-perk-item {
          display: flex;
          align-items: flex-start;
          gap: 12px;
        }

        .mock-badge {
          background: white;
          border-radius: 20px;
          padding: 4px 12px;
          box-shadow: 0 8px 20px rgba(26, 35, 126, 0.06);
          border: 1px solid rgba(26, 35, 126, 0.05);
          position: absolute;
          z-index: 5;
        }

        .featured-card .mock-badge {
          background: rgba(255,255,255,0.05);
          backdrop-filter: blur(8px);
          border: 1px solid rgba(255,255,255,0.1);
        }
      `}</style>

      <section
        id="pricing"
        className="bg-white overflow-hidden"
        style={{ paddingTop: "100px", paddingBottom: "120px" }}
      >
        <div className="w-full max-w-[1300px] mx-auto px-6 md:px-12">
          {/* Header — identik dengan Features.tsx */}
          <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-6 md:gap-12 mb-16">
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
                Flexible Plans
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
                Simple pricing,{" "}
                <span
                  style={{
                    fontStyle: "italic",
                    background: "linear-gradient(90deg, #00E5FF, #8B5CF6)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  no surprises.
                </span>
              </motion.h2>
            </div>

            <div className="md:flex-shrink-0 md:max-w-[290px] md:mt-[30px]">
              <motion.p
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                className="text-right text-[13px] leading-relaxed text-[#1A237E]/60"
              >
                Start free, scale as you grow. <br />
                No hidden fees, cancel anytime.
              </motion.p>
            </div>
          </div>

          {/* Pricing Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {tiers.map((tier, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.1 * (i + 1) }}
                viewport={{ once: true }}
                className={`pricing-card ${tier.featured ? "featured-card" : ""} p-8`}
              >
                {/* Decorative background number */}
                <div
                  className="absolute top-5 right-6 select-none pointer-events-none"
                  style={{
                    fontFamily: "'Georgia', serif",
                    fontSize: "clamp(80px, 10vw, 120px)",
                    fontWeight: 700,
                    lineHeight: 1,
                    color: tier.featured
                      ? "rgba(255, 255, 255, 0.025)"
                      : "rgba(26, 35, 126, 0.025)",
                  }}
                >
                  0{i + 1}
                </div>

                {/* Floating mock badge (seperti di Features) */}
                {tier.featured && (
                  <motion.div
                    animate={{ y: [0, -6, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                    className="mock-badge top-6 left-6"
                    style={{ pointerEvents: 'none' }}
                  >
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#00E5FF]">
                      Most Popular
                    </span>
                  </motion.div>
                )}

                {/* Plan Name */}
                <p
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: "12px",
                    fontWeight: 600,
                    letterSpacing: "0.15em",
                    color: tier.featured
                      ? "rgba(255,255,255,0.5)"
                      : "rgba(26,35,126,0.5)",
                    textTransform: "uppercase",
                    marginBottom: "16px",
                  }}
                >
                  {tier.name}
                </p>

                {/* Price */}
                <div className="flex items-baseline gap-1 mb-2">
                  <span
                    style={{
                      fontFamily: "'Georgia', serif",
                      fontSize: "clamp(2rem, 4vw, 3rem)",
                      fontWeight: 700,
                      color: tier.featured ? "#FFFFFF" : "#1A237E",
                    }}
                  >
                    {tier.price}
                  </span>
                  {tier.period && (
                    <span
                      style={{
                        fontSize: "14px",
                        color: tier.featured
                          ? "rgba(255,255,255,0.6)"
                          : "rgba(26,35,126,0.5)",
                      }}
                    >
                      {tier.period}
                    </span>
                  )}
                </div>

                {/* Description */}
                <p
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: "13px",
                    lineHeight: 1.6,
                    color: tier.featured
                      ? "rgba(255,255,255,0.7)"
                      : "rgba(26,35,126,0.65)",
                    marginBottom: "28px",
                  }}
                >
                  {tier.desc}
                </p>

                {/* Perks List */}
                <ul className="flex-1 space-y-3 mb-8">
                  {tier.perks.map((perk, j) => (
                    <li key={j} className="pricing-perk-item">
                      <Check featured={tier.featured} />
                      <span
                        style={{
                          fontFamily: "'Inter', sans-serif",
                          fontSize: "13px",
                          lineHeight: 1.5,
                          color: tier.featured
                            ? "rgba(255,255,255,0.85)"
                            : "rgba(26,35,126,0.7)",
                        }}
                      >
                        {perk}
                      </span>
                    </li>
                  ))}
                </ul>

                {/* CTA Button */}
                <button
                  onClick={() =>
                    tier.name === "Enterprise"
                      ? onContactSales?.()
                      : onGetStarted?.(tier.name.toLowerCase())
                  }
                  className="pricing-cta group"
                >
                  <span>
                    {tier.name === "Enterprise" ? "Contact Sales" : "Start free trial"}
                  </span>
                  <span className="transition-transform duration-200 group-hover:translate-x-1">
                    →
                  </span>
                </button>

                {/* Subtle glow effect untuk featured card */}
                {tier.featured && (
                  <div className="absolute -bottom-20 -right-20 w-40 h-40 bg-gradient-to-br from-[#00E5FF]/15 to-[#8B5CF6]/15 rounded-full blur-3xl pointer-events-none" />
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default Pricing;