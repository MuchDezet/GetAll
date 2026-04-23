// FAQ.tsx
"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const faqs = [
  {
    q: "How does persistent memory work?",
    a: "Our AI agents maintain long-term memory across sessions using vector embeddings. Each interaction is stored with context, allowing agents to recall past conversations, user preferences, and historical data — just like a human would.",
  },
  {
    q: "Can I deploy agents to make outbound calls?",
    a: "Yes. Our platform integrates with Twilio and ElevenLabs. You can configure voice agents to proactively call customers for appointment reminders, follow-ups, or support escalations — all from the workflow builder.",
  },
  {
    q: "What integrations are supported?",
    a: "Native connectors for Slack, Notion, Salesforce, HubSpot, Google Calendar, and 100+ others via webhooks. You can also build custom integrations using our API.",
  },
  {
    q: "Is the code editor real-time?",
    a: "Absolutely. The live coding environment supports syntax highlighting, IntelliSense, and sandboxed execution for Python, JavaScript, and Go. Candidates can run code and see output instantly during technical interviews.",
  },
  {
    q: "How is the meeting translation handled?",
    a: "We use low-latency speech-to-text and neural machine translation. Participants can select their preferred language, and the AI translates speech in real-time while preserving tone and intent.",
  },
  {
    q: "Can I self-host?",
    a: "Our enterprise plan includes on-premise or VPC deployment. All data stays within your infrastructure, with optional air-gapped support for regulated industries.",
  },
];

const FAQ: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap');

        .faq-item {
          border-bottom: 1px solid rgba(26, 35, 126, 0.06);
          transition: all 0.3s ease;
        }

        .faq-item:hover {
          border-bottom-color: rgba(0, 229, 255, 0.2);
        }

        .faq-button {
          width: 100%;
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 16px;
          text-align: left;
          padding: 20px 0;
          background: transparent;
          border: none;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .faq-button:hover .faq-icon {
          border-color: #00E5FF;
          box-shadow: 0 0 0 3px rgba(0, 229, 255, 0.1);
        }

        .faq-button:hover .faq-question {
          color: #1A237E;
        }

        .faq-icon {
          width: 28px;
          height: 28px;
          border-radius: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid rgba(26, 35, 126, 0.1);
          background: white;
          transition: all 0.25s cubic-bezier(0.23, 1, 0.32, 1);
          flex-shrink: 0;
        }

        .faq-icon span {
          font-size: 18px;
          font-weight: 400;
          line-height: 1;
          background: linear-gradient(90deg, #00E5FF, #8B5CF6);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .faq-answer {
          overflow: hidden;
          padding-right: 44px;
          padding-bottom: 0;
        }

        .faq-answer p {
          font-family: 'Inter', sans-serif;
          font-size: 13.5px;
          line-height: 1.7;
          color: rgba(26, 35, 126, 0.65);
          margin: 0 0 20px 0;
        }
      `}</style>

      <section
        id="faq"
        className="bg-white overflow-hidden"
        style={{ paddingTop: "100px", paddingBottom: "120px" }}
      >
        <div className="w-full max-w-[1300px] mx-auto px-6 md:px-12">
          {/* Header — dua kolom identik Features & Pricing */}
          <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-6 md:gap-12 mb-16">
            {/* Kolom Kiri: Label + Title */}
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
                Knowledge Base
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
                Got questions?{" "}
                <span
                  style={{
                    fontStyle: "italic",
                    background: "linear-gradient(90deg, #00E5FF, #8B5CF6)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  We've got answers.
                </span>
              </motion.h2>
            </div>

            {/* Kolom Kanan: Deskripsi */}
            <div className="md:flex-shrink-0 md:max-w-[290px] md:mt-[30px]">
              <motion.p
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                className="text-right text-[13px] leading-relaxed text-[#1A237E]/60"
              >
                Everything you need to know <br />
                about our platform, answered.
              </motion.p>
            </div>
          </div>

          {/* FAQ Grid — dua kolom */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 lg:gap-x-16">
            {faqs.map((faq, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.04 }}
                className="faq-item"
              >
                <button
                  onClick={() => setOpenIndex(openIndex === i ? null : i)}
                  className="faq-button group"
                >
                  <h4
                    className="faq-question"
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "15px",
                      fontWeight: 600,
                      color: openIndex === i ? "#1A237E" : "rgba(26, 35, 126, 0.8)",
                      transition: "color 0.2s ease",
                      lineHeight: 1.5,
                    }}
                  >
                    {faq.q}
                  </h4>

                  <div className="faq-icon">
                    <motion.span
                      animate={{ rotate: openIndex === i ? 45 : 0 }}
                      transition={{ duration: 0.25 }}
                      style={{ display: "inline-block" }}
                    >
                      +
                    </motion.span>
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {openIndex === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
                      className="faq-answer"
                    >
                      <p>{faq.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default FAQ;