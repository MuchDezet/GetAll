"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";

interface CTAWithFooterProps {
  onGetStarted: () => void;
  onContactSales?: () => void;
  onNavigateHome?: () => void;
  onBookDemo?: () => void;
}

const footerLinks = [
  {
    heading: "Company",
    items: [
      { label: "Blog", href: "#" },
      { label: "Careers", href: "#" },
      { label: "Changelog", href: "#" },
      { label: "Contact", href: "#" },
      { label: "Roadmap", href: "#" },
      { label: "Documentation", href: "#" },
    ],
  },
  {
    heading: "Legal",
    items: [
      { label: "Cookie Policy", href: "#" },
      { label: "Privacy Policy", href: "#" },
      { label: "Terms of Service", href: "#" },
    ],
  },
  {
    heading: "Social",
    items: [
      { label: "X", href: "#" },
      { label: "LinkedIn", href: "#" },
      { label: "Discord", href: "#" },
    ],
  },
];

const CTAWithFooter: React.FC<CTAWithFooterProps> = ({
  onGetStarted,
  onContactSales,
  onNavigateHome,
}) => {
  return (
    <>
      <style>{`
        /* Import Inter untuk body & button, Georgia sudah default di heading */
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap');

        /* Gradient teks sama persis seperti di Features */
        .gradient-text-footer {
          background: linear-gradient(90deg, #00E5FF, #8B5CF6);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        /* Styling untuk link footer agar selaras dengan typography Features */
        .footer-link {
          font-family: 'Inter', sans-serif;
          font-size: 13px;
          color: rgba(26, 35, 126, 0.7);
          transition: color 0.2s;
          text-decoration: none;
        }
        .footer-link:hover {
          color: #1A237E;
        }

        .footer-heading {
          font-family: 'Inter', sans-serif;
          font-size: 13px;
          font-weight: 500;
          color: #1A237E;
          letter-spacing: -0.01em;
          margin-bottom: 16px;
        }

        /* Tombol menyesuaikan gaya Features: Inter, border radius, warna */
        .cta-button-primary {
          font-family: 'Inter', sans-serif;
          font-size: 13px;
          font-weight: 600;
          padding: 10px 24px;
          border-radius: 8px;
          background: #1A237E;
          color: white;
          border: none;
          letter-spacing: -0.01em;
          transition: all 0.2s;
          cursor: pointer;
        }
        .cta-button-primary:hover {
          background: #111B5E;
          opacity: 0.95;
        }

        .cta-button-secondary {
          font-family: 'Inter', sans-serif;
          font-size: 13px;
          font-weight: 500;
          padding: 10px 24px;
          border-radius: 8px;
          background: white;
          color: #1A237E;
          border: 1px solid rgba(26, 35, 126, 0.15);
          box-shadow: 0 1px 3px rgba(0,0,0,0.04);
          cursor: pointer;
          transition: all 0.2s;
        }
        .cta-button-secondary:hover {
          border-color: rgba(26, 35, 126, 0.3);
          background: #fafbff;
        }
      `}</style>

      <div
        className="relative overflow-hidden"
        style={{
          background: "linear-gradient(160deg, #fdf6f0 0%, #f7f0fb 35%, #eef4fd 65%, #f5f4f0 100%)",
        }}
      >
        {/* Glow */}
        <div
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background:
              "radial-gradient(ellipse 60% 45% at 50% 0%, rgba(200,180,240,0.18) 0%, transparent 70%), radial-gradient(ellipse 40% 30% at 80% 50%, rgba(180,210,255,0.14) 0%, transparent 70%)",
          }}
        />

        {/* CTA */}
        <section
          className="relative z-10"
          style={{ paddingTop: "120px", paddingBottom: "80px" }}
        >
          <div
            className="w-full max-w-[1400px] mx-auto px-6 sm:px-10 md:px-16"
            style={{ textAlign: "center" }}
          >
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              style={{
                fontFamily: "'Georgia', 'Times New Roman', serif",
                fontSize: "clamp(2.5rem, 6vw, 5rem)",
                fontWeight: 700,
                lineHeight: 1.05,
                color: "#1A237E", // sesuai warna heading Features
                marginBottom: "28px",
                letterSpacing: "-0.02em",
              }}
            >
              Build the future of{" "}
              <span className="gradient-text-footer">autonomous</span>{" "}
              <em className="gradient-text-footer" style={{ fontStyle: "italic" }}>
                intelligence.
              </em>
            </motion.h2>

            {/* Subheading singkat — meniru deskripsi kecil di Features */}
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: "14px",
                color: "rgba(26, 35, 126, 0.65)",
                maxWidth: "480px",
                margin: "0 auto 32px",
                lineHeight: 1.6,
              }}
            >
              Whether you’re automating workflows or managing Web3 assets,
              everything flows seamlessly in one unified interface.
            </motion.p>

            {/* Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col sm:flex-row items-center justify-center gap-3"
            >
              <button onClick={onGetStarted} className="cta-button-secondary">
                Join the waitlist
              </button>

              <button
                onClick={onContactSales ?? onGetStarted}
                className="cta-button-primary"
              >
                Request early access
              </button>
            </motion.div>
          </div>
        </section>

        {/* FOOTER */}
        <footer
          className="relative z-10"
          style={{
            borderTop: "1px solid rgba(26, 35, 126, 0.08)", // sedikit lebih selaras
            paddingTop: "56px",
          }}
        >
          <div className="w-full max-w-[1400px] mx-auto px-6 sm:px-10 md:px-16">
            <div className="flex flex-col md:flex-row justify-between gap-12 pb-12">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-10 flex-1">
                {footerLinks.map((col) => (
                  <div key={col.heading}>
                    <h4 className="footer-heading">{col.heading}</h4>
                    <ul style={{ listStyle: "none", padding: 0 }}>
                      {col.items.map((item) => (
                        <li key={item.label} style={{ marginBottom: "10px" }}>
                          <a href={item.href} className="footer-link">
                            {item.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              {/* Spacer decorative (unchanged) */}
              <div style={{ opacity: 0.15 }}>
                {Array.from({ length: 16 }).map((_, i) => (
                  <div key={i} />
                ))}
              </div>
            </div>
          </div>

          {/* Logo watermark (tetap seperti aslinya) */}
          <div
            onClick={onNavigateHome}
            style={{
              position: "relative",
              width: "100%",
              height: "140px",
              overflow: "visible",
              cursor: onNavigateHome ? "pointer" : "default",
            }}
          >
            <div
              style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                height: "450px",
                width: "85%",
              }}
            >
              <Image
                src="/img/cuit.png"
                alt="AgentFlow"
                width={800}
                height={360}
                style={{
                  height: "360px",
                  width: "100%",
                  opacity: 0.13,
                  filter: "grayscale(1)",
                  objectFit: "cover",
                }}
                priority
              />
            </div>
          </div>
        </footer>
      </div>
    </>
  );
};

export default CTAWithFooter;