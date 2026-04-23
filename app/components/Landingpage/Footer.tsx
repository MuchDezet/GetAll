"use client";

import React from "react";
import Image from "next/image";

interface FooterProps {
  onNavigateHome?: () => void;
  onGetStarted?: () => void;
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

const Footer: React.FC<FooterProps> = ({ onNavigateHome }) => {
  return (
    <footer
      style={{
        /* Continues seamlessly from CTA — same gradient, no border-top */
        background:
          "linear-gradient(160deg, #fdf6f0 0%, #f7f0fb 35%, #eef4fd 65%, #f5f4f0 100%)",
        paddingTop: "56px",
        paddingBottom: "48px",
        overflow: "hidden",
        position: "relative",
      }}
    >
      {/* Subtle radial glows that mirror CTA */}
      <div
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 50% 100%, rgba(200,180,240,0.10) 0%, transparent 70%), radial-gradient(ellipse 40% 30% at 20% 40%, rgba(180,210,255,0.08) 0%, transparent 70%)",
        }}
      />

      <div className="relative z-10 w-full max-w-[1400px] mx-auto px-6 sm:px-10 md:px-16">

        {/* Link columns + decorative dot grid */}
        <div className="flex flex-col md:flex-row justify-between gap-12">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-10 flex-1">
            {footerLinks.map((col) => (
              <div key={col.heading}>
                <h4
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: "13px",
                    fontWeight: 500,
                    color: "#111",
                    marginBottom: "16px",
                  }}
                >
                  {col.heading}
                </h4>
                <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
                  {col.items.map((item) => (
                    <li key={item.label} style={{ marginBottom: "10px" }}>
                      <a
                        href={item.href}
                        style={{
                          fontFamily: "'Inter', sans-serif",
                          fontSize: "13px",
                          fontWeight: 400,
                          color: "rgba(0,0,0,0.38)",
                          textDecoration: "none",
                          transition: "color 0.15s",
                        }}
                        onMouseEnter={(e) =>
                          ((e.target as HTMLElement).style.color = "rgba(0,0,0,0.75)")
                        }
                        onMouseLeave={(e) =>
                          ((e.target as HTMLElement).style.color = "rgba(0,0,0,0.38)")
                        }
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Decorative grid dot — top right */}
          <div
            style={{
              alignSelf: "flex-start",
              opacity: 0.15,
              display: "grid",
              gridTemplateColumns: "repeat(4, 6px)",
              gap: "4px",
            }}
          >
            {Array.from({ length: 16 }).map((_, i) => (
              <div
                key={i}
                style={{
                  width: "6px",
                  height: "6px",
                  borderRadius: "1px",
                  background: "#111",
                }}
              />
            ))}
          </div>
        </div>

        {/* Centered logo image watermark */}
        <div
          style={{
            marginTop: "64px",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            pointerEvents: onNavigateHome ? "auto" : "none",
            cursor: onNavigateHome ? "pointer" : "default",
            opacity: 0.12,
          }}
          onClick={onNavigateHome}
        >
          <Image
            src="/img/cuit.png"
            alt="AgentFlow"
            width={560}
            height={140}
            style={{
              objectFit: "contain",
              width: "clamp(280px, 50vw, 560px)",
              height: "auto",
              filter: "grayscale(1)",
            }}
            priority
          />
        </div>

      </div>
    </footer>
  );
};

export default Footer;