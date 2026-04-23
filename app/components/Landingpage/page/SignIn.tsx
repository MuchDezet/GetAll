"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { createClient } from "@/app/lib/supabase/client";

interface SignInProps {
  onNavigateHome: () => void;
  onNavigateSignUp: () => void;
}

// ── Animated floating blob ──────────────────────────────────────────────────
const Blob: React.FC<{ x: number; y: number; r: number; delay: number }> = ({ x, y, r, delay }) => (
  <motion.div
    className="absolute rounded-full bg-[#f9f6ee]/[0.035] pointer-events-none"
    style={{ left: `${x}%`, top: `${y}%`, width: r, height: r, transform: "translate(-50%,-50%)" }}
    animate={{ scale: [1, 1.18, 1], opacity: [0.35, 0.65, 0.35] }}
    transition={{ duration: 6 + delay, repeat: Infinity, delay, ease: "easeInOut" }}
  />
);

// ── Floating label input ────────────────────────────────────────────────────
interface FloatInputProps {
  id: string;
  label: string;
  type: string;
  value: string;
  onChange: (v: string) => void;
  focused: string | null;
  onFocus: () => void;
  onBlur: () => void;
  children?: React.ReactNode;
}

const FloatInput: React.FC<FloatInputProps> = ({
  id, label, type, value, onChange, focused, onFocus, onBlur, children,
}) => {
  const active = focused === id || value.length > 0;
  return (
    <div className="relative">
      <label
        htmlFor={id}
        className={`absolute left-4 pointer-events-none font-black uppercase tracking-[0.2em] transition-all duration-300 ${
          active ? "top-[0.55rem] text-[8px] text-[#1A237E]/60" : "top-1/2 -translate-y-1/2 text-[10px] text-[#1A237E]/40"
        }`}
      >
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={onFocus}
        onBlur={onBlur}
        className={`w-full pt-6 pb-2.5 px-4 ${children ? "pr-12" : ""} bg-white/60 border rounded-xl text-sm font-medium text-[#1A237E] outline-none transition-all duration-300 ${
          focused === id
            ? "border-[#00E5FF]/60 bg-white shadow-[0_0_0_3px_rgba(0,229,255,0.1)]"
            : "border-[#1A237E]/15 hover:border-[#1A237E]/30"
        }`}
      />
      {children}
    </div>
  );
};

// ── Main component ──────────────────────────────────────────────────────────
const SignIn: React.FC<SignInProps> = ({ onNavigateHome, onNavigateSignUp }) => {
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw]     = useState(false);
  const [focused, setFocused]   = useState<string | null>(null);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const supabase = createClient();

  // Animated radial gradient on dark panel
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const resize = () => {
      canvas.width  = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    let frame = 0;
    let raf: number;
    const draw = () => {
      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);
      const cx = width * 0.45 + Math.sin(frame * 0.008) * 32;
      const cy = height * 0.5  + Math.cos(frame * 0.006) * 22;
      const g  = ctx.createRadialGradient(cx, cy, 0, cx, cy, width * 0.72);
      // Soft cyan glow on navy background
      g.addColorStop(0,   "rgba(0,229,255,0.06)");
      g.addColorStop(0.5, "rgba(0,229,255,0.02)");
      g.addColorStop(1,   "rgba(0,229,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
      frame++;
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, []);

  const handleGoogleSignIn = async () => {
    setError(null);
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
      },
    });
  };

  const handleForgotPassword = async () => {
    if (!email) {
      setError("Enter your email above, then click \"Forgot password?\".");
      return;
    }
    setError(null);
    const { error: err } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });
    if (err) {
      setError(err.message);
    } else {
      setError("Password reset email sent — check your inbox.");
    }
  };

  const handleSubmit = async () => {
    setError(null);
    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }
    setLoading(true);
    const { error: err } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (err) {
      setError(err.message);
    } else {
      window.location.href = "/dashboard";
    }
  };

  const blobs = [
    { x: 18, y: 18, r: 120, delay: 0 },
    { x: 72, y: 12, r: 70,  delay: 1.4 },
    { x: 55, y: 70, r: 100, delay: 0.7 },
    { x: 85, y: 58, r: 55,  delay: 2.1 },
    { x: 28, y: 82, r: 80,  delay: 1.9 },
  ];

  return (
    <section className="relative min-h-screen flex items-stretch bg-[#f9f6ee] font-sans overflow-hidden">
      {/* Grain texture ─────────────────────────────────────────────── */}
      <div
        className="pointer-events-none absolute inset-0 z-0 opacity-[0.035]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
          backgroundRepeat: "repeat",
          backgroundSize:   "128px 128px",
        }}
      />

      {/* ════════════════════════════════════════════════════════════
          LEFT PANEL — Navy Blue
      ════════════════════════════════════════════════════════════ */}
      <motion.div
        initial={{ opacity: 0, x: -60 }}
        animate={{ opacity: 1, x:   0 }}
        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        className="relative hidden lg:flex flex-col justify-between w-[52%] bg-[#1A237E] overflow-hidden p-14 border-r border-[#1A237E]/10"
      >
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />
        {blobs.map((b, i) => <Blob key={i} {...b} />)}

        <div
          className="absolute inset-0 opacity-[0.035] pointer-events-none"
          style={{
            backgroundImage: `linear-gradient(rgba(249,246,238,1) 1px,transparent 1px),linear-gradient(90deg,rgba(249,246,238,1) 1px,transparent 1px)`,
            backgroundSize:  "80px 80px",
          }}
        />

        <div className="absolute top-0 right-0 w-[1px] h-full bg-gradient-to-b from-transparent via-[#00E5FF]/20 to-transparent" />

        <div className="relative z-10 flex items-center justify-between">
          <motion.button
            onClick={onNavigateHome}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="flex items-center gap-3 group"
          >
            <span className="w-8 h-[1.5px] bg-[#f9f6ee]/40 group-hover:w-12 group-hover:bg-[#00E5FF] transition-all duration-300" />
            <span className="text-[9px] font-black uppercase tracking-[0.3em] text-[#f9f6ee]/40 group-hover:text-[#00E5FF] transition-colors">
              Back
            </span>
          </motion.button>
          <span className="text-[9px] font-black uppercase tracking-[0.3em] text-[#00E5FF]/60">
            Core.Systems
          </span>
        </div>

        <div className="relative z-10 flex-1 flex flex-col justify-center py-16">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="text-[9px] font-black uppercase tracking-[0.5em] text-[#00E5FF]/60 mb-8">
              Welcome back
            </p>
            <h2 
              className="text-5xl xl:text-7xl tracking-tighter leading-[0.85] uppercase mb-8 text-[#f9f6ee]"
              style={{ fontFamily: "'Georgia', 'Times New Roman', serif", fontWeight: 700 }}
            >
              Track It
              <br />
              <span style={{ 
                background: "linear-gradient(90deg, #00E5FF, #8B5CF6)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent"
              }}>
                Before
              </span>
              <br />
              Them.
            </h2>
            <p className="text-[13px] text-[#f9f6ee]/50 font-medium leading-relaxed max-w-xs tracking-wide">
              AI-powered supplier intelligence. Know what&apos;s trending before it goes viral.
            </p>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.65, duration: 0.9 }}
            className="flex gap-8 mt-12"
          >
            {[
              { n: "12K+", l: "Suppliers" },
              { n: "98%",  l: "Accuracy" },
              { n: "3s",   l: "Avg. Query" },
            ].map((s) => (
              <div key={s.l} className="flex flex-col gap-1">
                <span className="text-2xl font-black text-[#f9f6ee] tracking-tight">{s.n}</span>
                <span className="text-[9px] font-black uppercase tracking-[0.3em] text-[#f9f6ee]/40">{s.l}</span>
              </div>
            ))}
          </motion.div>
        </div>

        <div className="relative z-10 flex items-end justify-between">
          <div
            className="text-[8px] font-black uppercase tracking-[0.6em] text-[#f9f6ee]/15 whitespace-nowrap"
            style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", height: 120 }}
          >
            Core.Systems.Nominal
          </div>
          <span className="text-[9px] font-black uppercase tracking-[0.25em] text-[#f9f6ee]/20">© 2025</span>
        </div>
      </motion.div>

      {/* ════════════════════════════════════════════════════════════
          RIGHT PANEL — form
      ════════════════════════════════════════════════════════════ */}
      <motion.div
        initial={{ opacity: 0, x: 60 }}
        animate={{ opacity: 1, x:  0 }}
        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        className="flex-1 flex flex-col justify-center px-8 md:px-16 xl:px-24 py-16 relative z-10"
      >
        <motion.button
          onClick={onNavigateHome}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="lg:hidden flex items-center gap-2 mb-12 group"
        >
          <span className="w-6 h-[1.5px] bg-[#1A237E]/30 group-hover:w-8 group-hover:bg-[#00E5FF] transition-all duration-300" />
          <span className="text-[9px] font-black uppercase tracking-[0.3em] text-[#1A237E]/30 group-hover:text-[#00E5FF]">Back</span>
        </motion.button>

        <div className="max-w-sm w-full mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="mb-10"
          >
            <p className="text-[9px] font-black uppercase tracking-[0.45em] text-[#1A237E]/40 mb-4">Sign in</p>
            <h1 
              className="text-[2.2rem] text-[#1A237E] tracking-tight leading-[1] uppercase"
              style={{ fontFamily: "'Georgia', 'Times New Roman', serif", fontWeight: 700 }}
            >
              Login to your
              <br />
              Account
            </h1>
            <p className="mt-4 text-xs text-[#1A237E]/60 font-medium tracking-wide leading-relaxed">
              See what is going on with your business
            </p>
          </motion.div>

          <motion.button
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.32, duration: 0.7 }}
            onClick={handleGoogleSignIn}
            className="w-full flex items-center justify-center gap-3 py-3.5 border border-[#1A237E]/10 rounded-xl text-[10px] font-black uppercase tracking-[0.18em] text-[#1A237E]/60 hover:text-[#1A237E] hover:border-[#1A237E]/30 hover:bg-white/60 hover:shadow-lg transition-all duration-300 mb-4"
          >
            <svg width="15" height="15" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </motion.button>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.38 }}
            className="flex items-center gap-4 mb-6"
          >
            <div className="flex-1 h-[1px] bg-[#1A237E]/10" />
            <span className="text-[8.5px] font-black uppercase tracking-[0.3em] text-[#1A237E]/30">or login via email</span>
            <div className="flex-1 h-[1px] bg-[#1A237E]/10" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.43, duration: 0.7 }}
            className="flex flex-col gap-4 mb-4"
          >
            <FloatInput
              id="email" label="Email" type="email"
              value={email} onChange={setEmail}
              focused={focused}
              onFocus={() => setFocused("email")}
              onBlur={() => setFocused(null)}
            />

            <FloatInput
              id="password" label="Password" type={showPw ? "text" : "password"}
              value={password} onChange={setPassword}
              focused={focused}
              onFocus={() => setFocused("password")}
              onBlur={() => setFocused(null)}
            >
              <button
                tabIndex={-1}
                onClick={() => setShowPw(!showPw)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#1A237E]/40 hover:text-[#00E5FF] transition-colors"
              >
                {showPw ? (
                  <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24" strokeLinecap="round">
                    <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/>
                    <line x1="1" y1="1" x2="23" y2="23"/>
                  </svg>
                ) : (
                  <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24" strokeLinecap="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                    <circle cx="12" cy="12" r="3"/>
                  </svg>
                )}
              </button>
            </FloatInput>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="flex items-center justify-between mb-8"
          >
            <label className="flex items-center gap-2 cursor-pointer group">
              <div className="w-4 h-4 border border-[#1A237E]/20 rounded group-hover:border-[#00E5FF] transition-colors flex items-center justify-center">
                <div className="w-2 h-2 rounded-[2px] bg-transparent group-hover:bg-[#00E5FF]/20 transition-colors" />
              </div>
              <span className="text-[8.5px] font-black uppercase tracking-[0.22em] text-[#1A237E]/50 group-hover:text-[#1A237E]">Remember me</span>
            </label>
            <button onClick={handleForgotPassword} className="text-[8.5px] font-black uppercase tracking-[0.22em] text-[#1A237E]/50 hover:text-[#00E5FF] transition-colors">
              Forgot password?
            </button>
          </motion.div>

          {error && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-[10px] font-medium text-red-500 mb-4 leading-relaxed"
            >
              {error}
            </motion.p>
          )}

          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55, duration: 0.7 }}
            onClick={handleSubmit}
            disabled={loading}
            className="relative w-full py-[1.1rem] text-[#f9f6ee] text-[9.5px] font-black uppercase tracking-[0.28em] rounded-xl overflow-hidden group hover:-translate-y-[1px] active:translate-y-0 transition-all duration-300 disabled:opacity-60 shadow-lg shadow-[#00E5FF]/20"
            style={{ background: "linear-gradient(90deg, #00E5FF, #8B5CF6)" }}
          >
            <AnimatePresence mode="wait">
              {loading ? (
                <motion.span
                  key="spin"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center justify-center gap-2"
                >
                  <svg className="animate-spin w-3.5 h-3.5" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                  </svg>
                  Signing in…
                </motion.span>
              ) : (
                <motion.span
                  key="label"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center justify-center gap-3 drop-shadow-md"
                >
                  Login
                  <span className="inline-block w-5 h-[2px] bg-[#f9f6ee] group-hover:w-7 transition-all duration-300" />
                </motion.span>
              )}
            </AnimatePresence>
            <span className="absolute inset-0 bg-white/0 group-hover:bg-white/[0.1] transition-colors duration-300" />
          </motion.button>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.65 }}
            className="text-center mt-8 text-[9px] font-black uppercase tracking-[0.22em] text-[#1A237E]/40"
          >
            Not registered yet?{" "}
            <button
              onClick={onNavigateSignUp}
              className="text-[#1A237E] hover:text-[#00E5FF] underline underline-offset-4 transition-colors"
            >
              Create an account
            </button>
          </motion.p>
        </div>
      </motion.div>
    </section>
  );
};

export default SignIn;
