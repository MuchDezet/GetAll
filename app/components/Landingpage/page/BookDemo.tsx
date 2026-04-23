"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

// ── Floating animated blobs for BookDemo ─────────────────────────────────────
const Blob: React.FC<{ x: number; y: number; r: number; delay: number }> = ({ x, y, r, delay }) => (
  <motion.div
    className="absolute rounded-full bg-[#1A237E]/[0.02] pointer-events-none"
    style={{ left: `${x}%`, top: `${y}%`, width: r, height: r, transform: "translate(-50%,-50%)" }}
    animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
    transition={{ duration: 7 + delay, repeat: Infinity, delay, ease: "easeInOut" }}
  />
);

// ── Floating label input field ──────────────────────────────────────────────
interface FloatInputProps {
  id: string;
  label: string;
  type: string;
  value: string;
  onChange: (v: string) => void;
  focused: string | null;
  onFocus: () => void;
  onBlur: () => void;
  required?: boolean;
}

const FloatInput: React.FC<FloatInputProps> = ({
  id, label, type, value, onChange, focused, onFocus, onBlur, required
}) => {
  const active = focused === id || value.length > 0;
  return (
    <div className="relative">
      <label
        htmlFor={id}
        className={`absolute left-4 pointer-events-none font-black uppercase tracking-[0.2em] transition-all duration-300 z-10 ${
          active 
            ? "top-[0.55rem] text-[8px] text-[#1A237E]/60 bg-transparent" 
            : "top-1/2 -translate-y-1/2 text-[10px] text-[#1A237E]/40"
        }`}
      >
        {label} {required && <span className="text-[#00E5FF]">*</span>}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={onFocus}
        onBlur={onBlur}
        className={`w-full pt-6 pb-2.5 px-4 bg-white/70 backdrop-blur-md border rounded-xl text-sm font-medium text-[#1A237E] outline-none transition-all duration-300 ${
          focused === id
            ? "border-[#00E5FF]/50 shadow-[0_0_0_3px_rgba(0,229,255,0.1)] bg-white"
            : "border-[#1A237E]/10 hover:border-[#1A237E]/20"
        }`}
      />
    </div>
  );
};

// ── Main Component ─────────────────────────────────────────────────────────
export default function BookDemo() {
  const [step, setStep] = useState(1);
  const [focused, setFocused] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    company: "",
    employees: "",
    role: "",
    intent: "",
  });

  const updateForm = (key: keyof typeof formData, value: string) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleNext = () => setStep((s) => Math.min(3, s + 1));
  const handlePrev = () => setStep((s) => Math.max(1, s - 1));

  // Progress Bar
  const progress = (step / 3) * 100;

  const blobs = [
    { x: 10, y: 20, r: 150, delay: 0 },
    { x: 80, y: 15, r: 120, delay: 1.2 },
    { x: 90, y: 80, r: 180, delay: 0.8 },
    { x: 15, y: 85, r: 130, delay: 2.1 },
    { x: 50, y: 50, r: 200, delay: 1.5 },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-stretch bg-white text-[#1A237E] font-sans selection:bg-[#00E5FF]/30 selection:text-[#1A237E] overflow-hidden">
      
      {/* Abstract Texture */}
      <div
        className="pointer-events-none absolute inset-0 z-0 opacity-[0.035]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
          backgroundRepeat: "repeat",
          backgroundSize:   "128px 128px",
        }}
      />
      {blobs.map((b, i) => <Blob key={i} {...b} />)}

      {/* Grid Pattern */}
      <div
        className="absolute inset-0 z-0 opacity-[0.04]"
        style={{
          backgroundImage: `linear-gradient(rgba(26,35,126,1) 1px,transparent 1px),linear-gradient(90deg,rgba(26,35,126,1) 1px,transparent 1px)`,
          backgroundSize:  "80px 80px",
        }}
      />

      {/* Header / Nav */}
      <div className="absolute top-0 left-0 w-full p-6 md:p-10 flex justify-between items-center z-20 pointer-events-none">
        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#1A237E]/60 ml-2">Core.Systems</span>
      </div>

      {/* Main Content Area */}
      <div className="relative flex-1 flex flex-col md:flex-row z-10 w-full max-w-7xl mx-auto h-full px-4 md:px-12 items-center justify-center gap-12 md:gap-24">
        
        {/* Left Side: Copy */}
        <motion.div 
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="w-full md:w-1/2 flex flex-col justify-center max-w-lg mt-16 md:mt-0"
        >
          <p className="text-[9px] font-black uppercase tracking-[0.4em] text-[#00E5FF] mb-6 inline-flex items-center gap-3">
            <span className="w-8 h-[1px] bg-[#00E5FF]" /> Private Demo
          </p>
          <h1 
            className="text-5xl md:text-6xl text-[#1A237E] uppercase tracking-tighter leading-[0.9] mb-8"
            style={{ fontFamily: "'Georgia', 'Times New Roman', serif", fontWeight: 700 }}
          >
            See The
            <br />
            <span style={{ 
              background: "linear-gradient(90deg, #00E5FF, #8B5CF6)", 
              WebkitBackgroundClip: "text", 
              WebkitTextFillColor: "transparent"
            }}>
              Unseen.
            </span>
          </h1>
          <p className="text-[#1A237E]/60 text-sm font-medium leading-relaxed mb-12">
            Schedule a personalized walkthrough of the Core.Systems threat and trend detection platform. See exactly how our models can index your specific vertical.
          </p>

          {/* Social Proof Stats */}
          <div className="flex gap-10 mt-auto border-t border-[#1A237E]/10 pt-8">
            <div className="flex flex-col gap-1">
              <span className="text-3xl font-black text-[#1A237E] tracking-tighter">41m</span>
              <span className="text-[8px] font-black uppercase tracking-[0.2em] text-[#1A237E]/40">Avg Setup Time</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-3xl font-black text-[#1A237E] tracking-tighter">14k</span>
              <span className="text-[8px] font-black uppercase tracking-[0.2em] text-[#1A237E]/40">Companies Hosted</span>
            </div>
          </div>
        </motion.div>

        {/* Right Side: multi-step form */}
        <motion.div 
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
          className="w-full md:w-1/2 max-w-md bg-white/40 backdrop-blur-xl rounded-[2rem] p-8 md:p-12 border border-[#1A237E]/10 shadow-2xl shadow-[#1A237E]/5 relative"
        >
          {/* Progress Bar Container */}
          <div className="absolute top-0 left-0 w-full h-[3px] bg-[#1A237E]/5 rounded-t-[2rem] overflow-hidden">
            <motion.div 
              className="h-full bg-gradient-to-r from-[#00E5FF] to-[#8B5CF6]"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
            />
          </div>

          <div className="mb-8 flex justify-between items-center">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#1A237E]/40">
              Step 0{step} <span className="text-[#1A237E]/20">/ 03</span>
            </span>
          </div>

          <div className="relative min-h-[320px]">
            <AnimatePresence mode="wait">
              {/* STEP 1: Personal Info */}
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.4 }}
                  className="flex flex-col gap-4"
                >
                  <h3 className="text-xl font-bold text-[#1A237E] mb-2 font-serif">Who are you?</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <FloatInput
                      id="firstName" label="First Name" type="text"
                      value={formData.firstName} onChange={(v) => updateForm("firstName", v)}
                      focused={focused} onFocus={() => setFocused("firstName")} onBlur={() => setFocused(null)} required
                    />
                    <FloatInput
                      id="lastName" label="Last Name" type="text"
                      value={formData.lastName} onChange={(v) => updateForm("lastName", v)}
                      focused={focused} onFocus={() => setFocused("lastName")} onBlur={() => setFocused(null)} required
                    />
                  </div>
                  <FloatInput
                    id="email" label="Work Email" type="email"
                    value={formData.email} onChange={(v) => updateForm("email", v)}
                    focused={focused} onFocus={() => setFocused("email")} onBlur={() => setFocused(null)} required
                  />
                  <button 
                    onClick={handleNext}
                    disabled={!formData.firstName || !formData.lastName || !formData.email}
                    className="mt-6 w-full py-4 text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-xl flex justify-center items-center gap-3 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed group shadow-lg shadow-[#1A237E]/10"
                    style={{ background: "linear-gradient(90deg, #1A237E, #1A237E)" }}
                  >
                    Continue
                    <span className="w-4 h-[1.5px] bg-white group-hover:w-6 transition-all" />
                  </button>
                </motion.div>
              )}

              {/* STEP 2: Company Info */}
              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.4 }}
                  className="flex flex-col gap-4"
                >
                  <h3 className="text-xl font-bold text-[#1A237E] mb-2 font-serif">About your team</h3>
                  <FloatInput
                    id="company" label="Company Name" type="text"
                    value={formData.company} onChange={(v) => updateForm("company", v)}
                    focused={focused} onFocus={() => setFocused("company")} onBlur={() => setFocused(null)} required
                  />
                  
                  {/* Select size */}
                  <div className="grid grid-cols-2 gap-3 mt-2">
                    {["1-50", "51-200", "201-1000", "1000+"].map(size => (
                      <button
                        key={size}
                        onClick={() => updateForm("employees", size)}
                        className={`py-3 rounded-xl border text-xs font-bold transition-all duration-200 ${
                          formData.employees === size 
                            ? "border-[#00E5FF] bg-white text-[#1A237E] shadow-sm" 
                            : "border-[#1A237E]/10 text-[#1A237E]/50 hover:border-[#1A237E]/30 bg-transparent"
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>

                  <div className="flex gap-4 mt-6">
                    <button 
                      onClick={handlePrev}
                      className="w-1/3 py-4 border border-[#1A237E]/10 text-[#1A237E] hover:bg-white text-[10px] font-black uppercase tracking-[0.2em] rounded-xl transition-all"
                    >
                      Back
                    </button>
                    <button 
                      onClick={handleNext}
                      disabled={!formData.company || !formData.employees}
                      className="w-2/3 py-4 text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed group"
                      style={{ background: "linear-gradient(90deg, #1A237E, #1A237E)" }}
                    >
                      Continue
                    </button>
                  </div>
                </motion.div>
              )}

              {/* STEP 3: Goals */}
              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.4 }}
                  className="flex flex-col gap-4"
                >
                  <h3 className="text-xl font-bold text-[#1A237E] mb-2 font-serif">Primary Intent</h3>
                  <div className="flex flex-col gap-3">
                    {[
                      "Identify product trends early",
                      "Monitor competitor supply chains",
                      "API & Infrastructure integration",
                      "Other"
                    ].map(intent => (
                      <label 
                        key={intent}
                        className={`flex items-center gap-4 p-4 rounded-xl border cursor-pointer transition-all duration-200 ${
                          formData.intent === intent 
                            ? "border-[#00E5FF] bg-white" 
                            : "border-[#1A237E]/10 hover:border-[#1A237E]/30"
                        }`}
                      >
                        <input 
                          type="radio" 
                          name="intent" 
                          value={intent}
                          checked={formData.intent === intent}
                          onChange={(e) => updateForm("intent", e.target.value)}
                          className="hidden"
                        />
                        <div className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${
                          formData.intent === intent ? "border-[#00E5FF]" : "border-[#1A237E]/20"
                        }`}>
                          {formData.intent === intent && <div className="w-2 h-2 rounded-full bg-[#00E5FF]" />}
                        </div>
                        <span className={`text-sm font-medium ${formData.intent === intent ? "text-[#1A237E]" : "text-[#1A237E]/60"}`}>
                          {intent}
                        </span>
                      </label>
                    ))}
                  </div>

                  <div className="flex gap-4 mt-6">
                    <button 
                      onClick={handlePrev}
                      className="w-1/3 py-4 border border-[#1A237E]/10 text-[#1A237E] hover:bg-white text-[10px] font-black uppercase tracking-[0.2em] rounded-xl transition-all"
                    >
                      Back
                    </button>
                    <button 
                      onClick={onClose}
                      disabled={!formData.intent}
                      className="w-2/3 py-4 text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed group shadow-lg shadow-[#00E5FF]/20"
                      style={{ background: "linear-gradient(90deg, #00E5FF, #8B5CF6)" }}
                    >
                      Submit
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </div>
  );
}