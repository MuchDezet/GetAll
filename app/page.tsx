"use client";

import React, { useState, useRef, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import ArtisticLoader from "./components/ArtisticLoader";
import Main from "./components/Ui/Main";

// Landing Page Components
import Navbar         from "./components/Landingpage/Navbar";
import Hero           from "./components/Landingpage/Hero";
import SocialProof    from "./components/Landingpage/SocialProof";
import Features       from "./components/Landingpage/Features";
import Process        from "./components/Landingpage/Process";
import Pricing        from "./components/Landingpage/Pricing";
import Testimonials   from "./components/Landingpage/Testimonials";
import FAQ            from "./components/Landingpage/FAQ";
import CTAWithFooter  from "./components/Landingpage/CTAWithFooter";
import GuidedUI       from "./components/Landingpage/GuidedUI";
import How            from "./components/Landingpage/How";
import Footer         from "./components/Landingpage/Footer";
import UsecasePage    from "./components/Landingpage/page/Usecase";
import BookDemoPage   from "./components/Landingpage/page/BookDemo";
import DeveloperPage  from "./components/Landingpage/page/Developer";
import Docs           from "./components/Landingpage/Docs"; 

// Auth
import AuthGateModal  from "./components/Landingpage/page/AuthGateModal";
import SignIn         from "./components/Landingpage/page/SignIn";
import SignUp         from "./components/Landingpage/page/SignUp";

type View = "landing" | "usecase" | "bookdemo" | "developer" | "docs" | "app" | "signin" | "signup"; // ← docs added

export default function Home() {
  const [view, setView]           = useState<View>("landing");
  const [phase, setPhase]         = useState<"loading" | "transition" | "completed">("loading");
  const [showContent, setShowContent] = useState(false);
  const [authGateOpen, setAuthGateOpen] = useState(false);

  const mainContentRef   = useRef<HTMLDivElement>(null);
  const revealOverlayRef = useRef<HTMLDivElement>(null);

  // ── Loader landing ─────────────────────────────────────────────────────────
  const onLandingLoaderReady = useCallback(() => {
    setShowContent(true);
  }, []);

  const onLandingLoaderComplete = useCallback(() => {
    setPhase("completed");
  }, []);

  // ── Navigation helpers ──────────────────────────────────────────────────────
  const goTo = (v: View) => { setView(v); window.scrollTo({ top: 0 }); };

  const goToLanding   = () => goTo("landing");
  const goToUsecase   = () => goTo("usecase");
  const goToBookDemo  = () => goTo("bookdemo");
  const goToDeveloper = () => goTo("developer");
  const goToSignIn    = () => goTo("signin");
  const goToSignUp    = () => goTo("signup");
  const goToDocs      = () => goTo("docs");   // ← NEW

  const handleGetStarted = () => setAuthGateOpen(true);

  const handleHasAccount = () => { setAuthGateOpen(false); goToSignIn(); };
  const handleNoAccount  = () => { setAuthGateOpen(false); goToSignUp(); };

  const enterApp = () => {
    setShowContent(false);
    setPhase("loading");
    setView("app");
  };

  // ── GSAP reveal transition ──────────────────────────────────────────────────
  const startTransition = () => {
    setPhase("transition");
    setTimeout(() => {
      const tl = gsap.timeline({ onComplete: () => setPhase("completed") });

      tl.fromTo(
        revealOverlayRef.current,
        { clipPath: "circle(100% at 50% 50%)" },
        { clipPath: "circle(0% at 50% 50%)", duration: 1.8, ease: "power4.inOut" },
        0
      );
      tl.fromTo(
        mainContentRef.current,
        { scale: 1.05, filter: "blur(20px)", opacity: 0 },
        { scale: 1, filter: "blur(0px)", opacity: 1, duration: 2.2, ease: "power3.out" },
        0.3
      );

      if (mainContentRef.current) {
        const header  = mainContentRef.current.querySelector("header");
        const sidebar = mainContentRef.current.querySelector("aside");
        const cards   = mainContentRef.current.querySelectorAll(".grid > div");
        tl.fromTo(header,  { y: -20, opacity: 0 }, { y: 0, opacity: 1, duration: 1 }, 0.8);
        tl.fromTo(sidebar, { x: -20, opacity: 0 }, { x: 0, opacity: 1, duration: 1 }, 1.0);
        tl.fromTo(cards,   { y: 20, opacity: 0 },  { y: 0, opacity: 1, duration: 0.8, stagger: 0.05 }, 1.2);
      }
    }, 100);
  };

  const onAppLoaderComplete = () => startTransition();

  // ── Shared Navbar props ─────────────────────────────────────────────────────
  const navbarProps = {
    onNavigateUsecase:   goToUsecase,
    onNavigateHome:      goToLanding,
    onNavigateBookDemo:  goToBookDemo,
    onNavigateDeveloper: goToDeveloper,
    onGetStarted:        handleGetStarted,
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // RENDER — Sign In
  // ═══════════════════════════════════════════════════════════════════════════
  if (view === "signin") {
    return (
      <>
        <AuthGateModal
          isOpen={authGateOpen}
          onClose={() => setAuthGateOpen(false)}
          onHasAccount={handleHasAccount}
          onNoAccount={handleNoAccount}
        />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        >
          <SignIn
            onNavigateHome={goToLanding}
            onNavigateSignUp={goToSignUp}
          />
        </motion.div>
      </>
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // RENDER — Sign Up
  // ═══════════════════════════════════════════════════════════════════════════
  if (view === "signup") {
    return (
      <>
        <AuthGateModal
          isOpen={authGateOpen}
          onClose={() => setAuthGateOpen(false)}
          onHasAccount={handleHasAccount}
          onNoAccount={handleNoAccount}
        />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        >
          <SignUp
            onNavigateHome={goToLanding}
            onNavigateSignIn={goToSignIn}
          />
        </motion.div>
      </>
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // RENDER — Docs  ← TANPA NAVBAR (sesuai permintaan)
  // ═══════════════════════════════════════════════════════════════════════════
  if (view === "docs") {
    return (
      <>
        <AuthGateModal
          isOpen={authGateOpen}
          onClose={() => setAuthGateOpen(false)}
          onHasAccount={handleHasAccount}
          onNoAccount={handleNoAccount}
        />
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Navbar dihapus — langsung render Docs */}
          <Docs onNavigateHome={goToLanding} />
        </motion.div>
      </>
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // RENDER — Use Case
  // ═══════════════════════════════════════════════════════════════════════════
  if (view === "usecase") {
    return (
      <>
        <AuthGateModal
          isOpen={authGateOpen}
          onClose={() => setAuthGateOpen(false)}
          onHasAccount={handleHasAccount}
          onNoAccount={handleNoAccount}
        />
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="bg-[#f5f4f0] min-h-screen"
        >
          <Navbar {...navbarProps} currentView="usecase" />
          <UsecasePage />
          <CTAWithFooter
            onGetStarted={handleGetStarted}
            onContactSales={goToBookDemo}
            onNavigateHome={goToLanding}
          />
        </motion.div>
      </>
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // RENDER — Book Demo
  // ═══════════════════════════════════════════════════════════════════════════
  if (view === "bookdemo") {
    return (
      <>
        <AuthGateModal
          isOpen={authGateOpen}
          onClose={() => setAuthGateOpen(false)}
          onHasAccount={handleHasAccount}
          onNoAccount={handleNoAccount}
        />
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="bg-[#f9f6ee] min-h-screen"
        >
          <Navbar {...navbarProps} currentView="bookdemo" />
          <BookDemoPage />
          <CTAWithFooter
            onGetStarted={handleGetStarted}
            onContactSales={goToBookDemo}
            onNavigateHome={goToLanding}
          />
        </motion.div>
      </>
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // RENDER — Developer
  // ═══════════════════════════════════════════════════════════════════════════
  if (view === "developer") {
    return (
      <>
        <AuthGateModal
          isOpen={authGateOpen}
          onClose={() => setAuthGateOpen(false)}
          onHasAccount={handleHasAccount}
          onNoAccount={handleNoAccount}
        />
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="bg-[#f9f6ee] min-h-screen"
        >
          <Navbar {...navbarProps} currentView="developer" />
          <DeveloperPage />
          <CTAWithFooter
            onGetStarted={handleGetStarted}
            onContactSales={goToBookDemo}
            onNavigateHome={goToLanding}
          />
        </motion.div>
      </>
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // RENDER — Landing
  // ═══════════════════════════════════════════════════════════════════════════
  if (view === "landing") {
    return (
      <>
        <AuthGateModal
          isOpen={authGateOpen}
          onClose={() => setAuthGateOpen(false)}
          onHasAccount={handleHasAccount}
          onNoAccount={handleNoAccount}
        />

        <AnimatePresence mode="wait">
          {phase === "loading" && (
            <div key="loader" className="fixed inset-0 z-[1100]">
              <ArtisticLoader
                onReadyToShow={onLandingLoaderReady}
                onComplete={onLandingLoaderComplete}
              />
            </div>
          )}
        </AnimatePresence>

        {showContent && (
          <motion.main
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="bg-[#f9f6ee] selection:bg-black selection:text-white min-h-screen"
          >
            <Navbar {...navbarProps} currentView="landing" />

            {/* Pass onDocsClick to Hero so "Our Docs →" navigates to /docs */}
            <Hero
              onGetStarted={handleGetStarted}
              onDocsClick={goToDocs}
            />

            <SocialProof />
            <Features />
            <Testimonials />
            <Process />
            <GuidedUI />
            <How />
            <Pricing />
            <FAQ />

            <CTAWithFooter
              onGetStarted={handleGetStarted}
              onContactSales={goToBookDemo}
              onNavigateHome={goToLanding}
            />
          </motion.main>
        )}
      </>
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // RENDER — App (dashboard)
  // ═══════════════════════════════════════════════════════════════════════════
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#f9f6ee]">
      {(phase === "transition" || phase === "completed") && (
        <div ref={mainContentRef} className="opacity-0">
          <Main />
        </div>
      )}

      {phase === "transition" && (
        <div
          ref={revealOverlayRef}
          className="fixed inset-0 z-[1000] bg-[#f9f6ee] pointer-events-none"
          style={{ clipPath: "circle(100% at 50% 50%)" }}
        />
      )}

      <AnimatePresence mode="wait">
        {phase === "loading" && (
          <motion.div
            key="app-loader"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.9, filter: "blur(15px)" }}
            transition={{ duration: 1.2, ease: "easeInOut" }}
            className="fixed inset-0 z-[1100]"
          >
            <ArtisticLoader onComplete={onAppLoaderComplete} />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}