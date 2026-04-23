// Navbar.tsx
"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Image from "next/image";

interface NavbarProps {
  onNavigateUsecase: () => void;
  onNavigateHome: () => void;
  onNavigateBookDemo: () => void;
  onNavigateDeveloper: () => void;
  onGetStarted: () => void;
  currentView: "landing" | "usecase" | "bookdemo" | "developer" | "app";
}

const Navbar: React.FC<NavbarProps> = ({
  onNavigateUsecase,
  onNavigateHome,
  onNavigateBookDemo,
  onNavigateDeveloper,
  onGetStarted,
  currentView,
}) => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (sectionId: string) => {
    if (currentView !== "landing") {
      onNavigateHome();
      setTimeout(() => {
        const nav = document.querySelector("nav");
        const navHeight = nav?.getBoundingClientRect().height ?? 80;
        const section = document.getElementById(sectionId);
        if (section) {
          window.scrollTo({
            top: section.getBoundingClientRect().top + window.scrollY - navHeight,
            behavior: "smooth",
          });
        }
      }, 300);
      return;
    }
    const nav = document.querySelector("nav");
    const navHeight = nav?.getBoundingClientRect().height ?? 80;
    const section = document.getElementById(sectionId);
    if (section) {
      window.scrollTo({
        top: section.getBoundingClientRect().top + window.scrollY - navHeight,
        behavior: "smooth",
      });
    }
  };

  const links = [
    { name: "Use case", action: onNavigateUsecase, view: "usecase" as const },
    { name: "Developer", action: onNavigateDeveloper, view: "developer" as const },
    { name: "Pricing", action: () => scrollToSection("pricing"), view: null },
    { name: "Book demo", action: onNavigateBookDemo, view: "bookdemo" as const },
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap');

        .nav-link {
          font-family: 'Inter', sans-serif;
          font-size: 13px;
          font-weight: 500;
          /* Menggunakan Navy Blue dengan opacity rendah untuk kesan minimal */
          color: rgba(26, 35, 126, 0.6);
          transition: color 0.2s;
          position: relative;
          background: transparent;
          border: none;
          outline: none;
          cursor: pointer;
          padding: 0;
          letter-spacing: 0;
        }
        .nav-link:hover, .nav-link.active {
          color: #1A237E; /* Navy Blue solid */
        }
        .nav-link .underline-bar {
          position: absolute;
          bottom: -3px;
          left: 0;
          height: 1.5px;
          /* Menggunakan Electric Cyan untuk aksen aktif */
          background: #00E5FF;
          width: 0;
          transition: width 0.3s ease;
        }
        .nav-link.active .underline-bar,
        .nav-link:hover .underline-bar {
          width: 100%;
        }

        .nav-cta-primary {
          font-family: 'Inter', sans-serif;
          font-size: 13px;
          font-weight: 600;
          /* Teks Navy Blue di atas Button Cyan */
          color: #1A237E;
          background: #00E5FF;
          border: 1px solid #00E5FF;
          border-radius: 8px;
          padding: 8px 18px;
          cursor: pointer;
          transition: all 0.2s, transform 0.15s;
          outline: none;
          white-space: nowrap;
          box-shadow: 0 4px 12px rgba(0, 229, 255, 0.15);
        }
        .nav-cta-primary:hover {
          background: #00d4eb;
          transform: translateY(-1px);
          box-shadow: 0 6px 16px rgba(0, 229, 255, 0.25);
        }
        .nav-cta-primary:active {
          transform: translateY(0);
        }
      `}</style>

      <nav
        className={`fixed top-0 left-0 right-0 z-[1200] transition-all duration-400 ${
          scrolled
            // Ganti backdrop-blur dengan background solid putih agar tetap clean
            ? "bg-   border-b border-[#1A237E]/10 shadow-sm"
            : "bg-transparent"
        }`}
      >
        <div
          className="mx-auto px-6 sm:px-10 md:px-16 flex items-center justify-between max-w-[1400px]"
          style={{ height: "64px" }}
        >
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center cursor-pointer flex-shrink-0 -ml-2"
            onClick={onNavigateHome}
          >
            <div className="relative w-28 h-14 sm:w-32 sm:h-16">
              <Image
                src="/img/logo.png"
                alt="Logo"
                fill
                className="object-contain object-left"
                priority
              />
            </div>
          </motion.div>

          {/* Center nav links */}
          <div className="hidden lg:flex items-center gap-8 absolute left-1/2 -translate-x-1/2">
            {links.map((link, i) => {
              const active = link.view !== null && currentView === link.view;
              return (
                <motion.button
                  key={link.name}
                  onClick={link.action}
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.08 + i * 0.07, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className={`nav-link ${active ? "active" : ""}`}
                >
                  {link.name}
                  <span className="underline-bar" />
                </motion.button>
              );
            })}
          </div>

          {/* Right CTAs */}
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center gap-3"
          >
            <button
              onClick={onGetStarted}
              className="nav-cta-primary"
            >
              Get started →
            </button>
          </motion.div>
        </div>
      </nav>
    </>
  );
};

export default Navbar;