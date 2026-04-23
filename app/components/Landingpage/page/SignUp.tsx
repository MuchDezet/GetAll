"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { createClient } from "@/app/lib/supabase/client";
import EmailConfirmation from "@/app/components/Auth/EmailConfirmation";

interface SignUpProps {
  onNavigateHome: () => void;
  onNavigateSignIn: () => void;
}

// ── Floating blob ───────────────────────────────────────────────────────────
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
        autoComplete="off"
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

// ── Password strength ───────────────────────────────────────────────────────
const strengthMeta = (pw: string) => {
  if (!pw) return { level: 0, label: "", color: "" };
  if (pw.length < 6)  return { level: 1, label: "Weak",   color: "bg-red-400" };
  if (pw.length < 10) return { level: 2, label: "Good",   color: "bg-yellow-400" };
  return                     { level: 3, label: "Strong", color: "bg-green-400" };
};

// ── Main component ──────────────────────────────────────────────────────────
const SignUp: React.FC<SignUpProps> = ({ onNavigateHome, onNavigateSignIn }) => {
  const [name, setName]           = useState("");
  const [email, setEmail]         = useState("");
  const [password, setPassword]   = useState("");
  const [confirm, setConfirm]     = useState("");
  const [showPw, setShowPw]       = useState(false);
  const [focused, setFocused]     = useState<string | null>(null);
  const [loading, setLoading]     = useState(false);
  const [agreed, setAgreed]       = useState(false);
  const [error, setError]         = useState<string | null>(null);
  const [success, setSuccess]     = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const supabase = createClient();

  const { level, label, color } = strengthMeta(password);

  // Animated radial gradient
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    canvas.width  = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    let frame = 0;
    let raf: number;
    const draw = () => {
      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);
      const cx = width * 0.55  + Math.sin(frame * 0.007) * 28;
      const cy = height * 0.45 + Math.cos(frame * 0.005) * 24;
      const g  = ctx.createRadialGradient(cx, cy, 0, cx, cy, width * 0.72);
      g.addColorStop(0,   "rgba(0,229,255,0.06)");
      g.addColorStop(0.55,"rgba(0,229,255,0.02)");
      g.addColorStop(1,   "rgba(0,229,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
      frame++;
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, []);

  const handleGoogleSignUp = async () => {
    setError(null);
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
      },
    });
  };

  const handleSubmit = async () => {
    setError(null);
    if (!agreed) { setError("Please agree to the Terms & Privacy Policy."); return; }
    if (!name || !email || !password) { setError("All fields are required."); return; }
    if (password !== confirm) { setError("Passwords do not match."); return; }
    if (password.length < 8) { setError("Password must be at least 8 characters."); return; }
    setLoading(true);
    const { error: err, data } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: name },
        emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
      },
    });
    setLoading(false);
    if (err) {
      setError(err.message);
    } else {
      setSuccess(true);
    }
  };

  const blobs = [
    { x: 22, y: 16, r: 110, delay: 0   },
    { x: 70, y: 10, r: 65,  delay: 1.3 },
    { x: 50, y: 68, r: 95,  delay: 0.8 },
    { x: 84, y: 55, r: 52,  delay: 2.0 },
    { x: 30, y: 84, r: 78,  delay: 1.7 },
  ];

  const features = [
    "AI-powered trend detection",
    "12,000+ verified suppliers",
    "Real-time market signals",
  ];

  return (
    <section className="relative min-h-screen flex items-stretch bg-[#f9f6ee] font-sans overflow-hidden">
      {/* Grain */}
      <div
        className="pointer-events-none absolute inset-0 z-0 opacity-[0.035]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
          backgroundRepeat: "repeat",
          backgroundSize:   "128px 128px",
        }}
      />

      {/* ════════════════════════════════════════════════════════════
          LEFT PANEL — Navy
      ════════════════════════════════════════════════════════════ */}
      <motion.div
        initial={{ opacity: 0, x: -60 }}
        animate={{ opacity: 1, x:   0 }}
        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        className="relative hidden lg:flex flex-col justify-between w-[52%] bg-[#1A237E] overflow-hidden p-14 border-r border-[#1A237E]/10"
      >
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />
        {blobs.map((b, i) => <Blob key={i} {...b} />)}

        {/* Grid */}
        <div
          className="absolute inset-0 opacity-[0.035] pointer-events-none"
          style={{
            backgroundImage: `linear-gradient(rgba(249,246,238,1) 1px,transparent 1px),linear-gradient(90deg,rgba(249,246,238,1) 1px,transparent 1px)`,
            backgroundSize:  "80px 80px",
          }}
        />
        <div className="absolute top-0 right-0 w-[1px] h-full bg-gradient-to-b from-transparent via-[#00E5FF]/20 to-transparent" />

        {/* Top bar */}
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
          <span className="text-[9px] font-black uppercase tracking-[0.3em] text-[#00E5FF]/60">Core.Systems</span>
        </div>

        {/* Center headline */}
        <div className="relative z-10 flex-1 flex flex-col justify-center py-16">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="text-[9px] font-black uppercase tracking-[0.5em] text-[#00E5FF]/60 mb-8">
              Join the platform
            </p>
            <h2 
              className="text-5xl xl:text-7xl tracking-tighter leading-[0.85] uppercase mb-8 text-[#f9f6ee]"
              style={{ fontFamily: "'Georgia', 'Times New Roman', serif", fontWeight: 700 }}
            >
              Turn
              <br />
              <span style={{ 
                background: "linear-gradient(90deg, #00E5FF, #8B5CF6)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent"
              }}>
                Ideas
              </span>
              <br />
              Into Reality.
            </h2>
            <p className="text-[13px] text-[#f9f6ee]/50 font-medium leading-relaxed max-w-xs tracking-wide">
              Start for free and get attractive insights from the supplier community.
            </p>
          </motion.div>

          {/* Feature list */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.62, duration: 0.9 }}
            className="flex flex-col gap-4 mt-12"
          >
            {features.map((item, i) => (
              <motion.div
                key={item}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7 + i * 0.1 }}
                className="flex items-center gap-3"
              >
                <div className="w-[5px] h-[5px] rounded-full bg-[#f9f6ee]/40 flex-shrink-0" />
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#f9f6ee]/40">{item}</span>
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* Bottom */}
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
        className="flex-1 flex flex-col justify-center px-8 md:px-16 xl:px-24 py-16 relative z-10 overflow-y-auto"
      >
        {/* Mobile back */}
        <motion.button
          onClick={onNavigateHome}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="lg:hidden flex items-center gap-2 mb-10 group"
        >
          <span className="w-6 h-[1.5px] bg-[#1A237E]/30 group-hover:w-8 group-hover:bg-[#00E5FF] transition-all duration-300" />
          <span className="text-[9px] font-black uppercase tracking-[0.3em] text-[#1A237E]/30 group-hover:text-[#00E5FF]">Back</span>
        </motion.button>

        <div className="max-w-sm w-full mx-auto">

          {success && (
            <EmailConfirmation
              email={email}
              onResendEmail={async () => {
                try {
                  setLoading(true);
                  await supabase.auth.resendEnvelope({
                    type: "signup",
                    email,
                  });
                  setError("Email resent successfully! Check your inbox.");
                } catch (err) {
                  setError(err instanceof Error ? err.message : "Failed to resend email");
                } finally {
                  setLoading(false);
                }
              }}
              resendLoading={loading}
            />
          )}

          <AnimatePresence>
            {!success && (
              <motion.div
                exit={{ opacity: 0, y: 20 }}
                transition={{ duration: 0.3 }}
              >
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.8 }}
                  className="mb-8"
                >
            <p className="text-[9px] font-black uppercase tracking-[0.45em] text-[#1A237E]/40 mb-4">Sign up</p>
            <h1 
              className="text-[2rem] text-[#1A237E] tracking-tighter leading-[0.9] uppercase"
              style={{ fontFamily: "'Georgia', 'Times New Roman', serif", fontWeight: 700 }}
            >
              Create your
              <br />
              Account
            </h1>
            <p className="mt-4 text-xs text-[#1A237E]/60 font-medium tracking-wide leading-relaxed">
              Start for free and get attractive offers from the community
            </p>
          </motion.div>

          <motion.button
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.7 }}
            onClick={handleGoogleSignUp}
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
            transition={{ delay: 0.35 }}
            className="flex items-center gap-4 mb-5"
          >
            <div className="flex-1 h-[1px] bg-[#1A237E]/10" />
            <span className="text-[8.5px] font-black uppercase tracking-[0.3em] text-[#1A237E]/30">or via email</span>
            <div className="flex-1 h-[1px] bg-[#1A237E]/10" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.7 }}
            className="flex flex-col gap-3.5 mb-3"
          >
            <FloatInput
              id="name" label="Full Name" type="text"
              value={name} onChange={setName}
              focused={focused}
              onFocus={() => setFocused("name")}
              onBlur={() => setFocused(null)}
            />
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

            <AnimatePresence>
              {password.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex items-center gap-2 px-1"
                >
                  <div className="flex gap-1 flex-1">
                    {[1, 2, 3].map((l) => (
                      <div
                        key={l}
                        className={`h-[2px] flex-1 rounded-full transition-all duration-400 ${level >= l ? color : "bg-[#1A237E]/10"}`}
                      />
                    ))}
                  </div>
                  <span className="text-[8px] font-black uppercase tracking-[0.28em] text-[#1A237E]/40">{label}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <FloatInput
              id="confirm" label="Confirm Password" type="password"
              value={confirm} onChange={setConfirm}
              focused={focused}
              onFocus={() => setFocused("confirm")}
              onBlur={() => setFocused(null)}
            />

            <AnimatePresence>
              {confirm.length > 0 && confirm !== password && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="text-[8.5px] font-black uppercase tracking-[0.22em] text-red-500 px-1"
                >
                  Passwords do not match
                </motion.p>
              )}
            </AnimatePresence>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mb-6"
          >
            <label className="flex items-start gap-2.5 cursor-pointer group">
              <button
                type="button"
                onClick={() => setAgreed(!agreed)}
                className={`flex-shrink-0 mt-[1px] w-4 h-4 border rounded transition-all duration-200 flex items-center justify-center ${
                  agreed ? "bg-transparent border-[#00E5FF]" : "border-[#1A237E]/20 group-hover:border-[#00E5FF]"
                }`}
              >
                {agreed && (
                  <div className="w-2 h-2 rounded-[2px] bg-[#00E5FF]" />
                )}
              </button>
              <span className="text-[9px] font-black uppercase tracking-[0.15em] text-[#1A237E]/40 leading-relaxed">
                I agree to the{" "}
                <span className="text-[#1A237E] underline underline-offset-2 hover:text-[#00E5FF] transition-colors">
                  Terms of Service
                </span>
                {" "}and{" "}
                <span className="text-[#1A237E] underline underline-offset-2 hover:text-[#00E5FF] transition-colors">
                  Privacy Policy
                </span>
              </span>
            </label>
          </motion.div>

          {error && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-[10px] font-medium text-red-500 mb-4 px-1"
            >
              {error}
            </motion.p>
          )}

          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55, duration: 0.7 }}
            type="button"
            onClick={handleSubmit}
            disabled={loading || !agreed || (confirm.length > 0 && confirm !== password)}
            className={`relative w-full py-[1.1rem] text-[9.5px] font-black uppercase tracking-[0.28em] rounded-xl overflow-hidden drop-shadow-md transition-all duration-300 ${
              agreed && (confirm === password || confirm.length === 0)
                ? "text-[#f9f6ee] group hover:-translate-y-[1px] active:translate-y-0 shadow-lg shadow-[#00E5FF]/20"
                : "bg-[#1A237E]/10 text-[#1A237E]/30 cursor-not-allowed"
            }`}
             style={
              agreed && (confirm === password || confirm.length === 0)
                ? { background: "linear-gradient(90deg, #00E5FF, #8B5CF6)" }
                : {}
            }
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
                  Creating account…
                </motion.span>
              ) : (
                <motion.span
                  key="label"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center justify-center gap-3 drop-shadow-md"
                >
                  Get Started
                  {agreed && (
                    <span className="inline-block w-5 h-[2px] bg-[#f9f6ee] group-hover:w-7 transition-all duration-300" />
                  )}
                </motion.span>
              )}
            </AnimatePresence>
            {agreed && <span className="absolute inset-0 bg-white/0 group-hover:bg-white/[0.1] transition-colors duration-300" />}
          </motion.button>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.65 }}
            className="text-center mt-7 text-[9px] font-black uppercase tracking-[0.22em] text-[#1A237E]/40"
          >
            Already have an account?{" "}
            <button
              onClick={onNavigateSignIn}
              className="text-[#1A237E] hover:text-[#00E5FF] underline underline-offset-4 transition-colors"
            >
              Sign in
            </button>
          </motion.p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </section>
  );
};

export default SignUp;
