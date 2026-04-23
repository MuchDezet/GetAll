"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";

interface AuthGateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onHasAccount: () => void;
  onNoAccount: () => void;
}

const AuthGateModal: React.FC<AuthGateModalProps> = ({
  isOpen,
  onClose,
  onHasAccount,
  onNoAccount,
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* ── Backdrop ── */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            onClick={onClose}
            className="fixed inset-0 z-[1300] bg-[#1A237E]/40 backdrop-blur-md"
          />

          {/* ── Modal ── */}
          <motion.div
            key="modal"
            initial={{ opacity: 0, scale: 0.92, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 20 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-[1400] flex items-center justify-center px-4 pointer-events-none"
          >
            <div
              className="relative w-full max-w-sm bg-white rounded-[2rem] overflow-hidden pointer-events-auto shadow-2xl"
              style={{
                border: "1px solid rgba(26, 35, 126, 0.08)",
                boxShadow: "0 25px 50px -12px rgba(26, 35, 126, 0.25)",
              }}
            >
              {/* Top hairline gradient */}
              <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#00E5FF] via-[#8B5CF6] to-[#00E5FF] opacity-80" />

              <div className="relative z-10 p-10 text-center">
                {/* Close button */}
                <button
                  onClick={onClose}
                  className="absolute top-5 right-5 w-8 h-8 flex items-center justify-center text-[#1A237E]/40 hover:text-[#00E5FF] transition-colors duration-200"
                >
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path
                      d="M1 1l10 10M11 1L1 11"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>

                {/* Logo Section */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.1, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  className="mb-8 flex items-center justify-center"
                >
                  <div className="relative w-28 h-20 flex items-center justify-center overflow-hidden drop-shadow-md">
                    <img
                      src="./img/poin.png"
                      alt="Logo"
                      className="w-full h-full object-contain"
                    />
                  </div>
                </motion.div>

                {/* Copy */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15, duration: 0.7 }}
                >
                  <p
                    className="mb-3 font-black uppercase tracking-[0.3em]"
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "10px",
                      background: "linear-gradient(90deg, #00E5FF, #8B5CF6)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                    }}
                  >
                    One quick question
                  </p>
                  <h2
                    className="mb-3 tracking-tight"
                    style={{
                      fontFamily: "'Georgia', 'Times New Roman', serif",
                      fontWeight: 700,
                      fontSize: "2.1rem",
                      color: "#1A237E",
                      lineHeight: 1.1,
                    }}
                  >
                    Already have
                    <br />
                    an account?
                  </h2>
                  <p
                    className="mb-9 leading-relaxed font-medium"
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "13px",
                      color: "rgba(26, 35, 126, 0.6)",
                    }}
                  >
                    We&apos;ll take you to the right place.
                  </p>
                </motion.div>

                {/* Action buttons */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25, duration: 0.7 }}
                  className="flex flex-col gap-3"
                >
                  {/* Yes → Sign In */}
                  <button
                    onClick={onHasAccount}
                    className="group w-full py-4 text-white text-xs font-black uppercase tracking-[0.25em] rounded-xl flex items-center justify-center gap-3 hover:-translate-y-[1px] active:translate-y-0 transition-all duration-300"
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      background: "linear-gradient(90deg, #00E5FF, #8B5CF6)",
                      boxShadow: "0 8px 20px rgba(0, 229, 255, 0.2)",
                    }}
                  >
                    Yes, log me in
                    <span className="inline-block w-4 h-[2px] bg-white group-hover:w-6 transition-all duration-300" />
                  </button>

                  {/* No → Sign Up */}
                  <button
                    onClick={onNoAccount}
                    className="group w-full py-4 border border-[#1A237E]/15 text-[#1A237E]/60 text-xs font-black uppercase tracking-[0.25em] rounded-xl flex items-center justify-center gap-3 hover:text-[#1A237E] hover:border-[#1A237E]/30 hover:bg-[#1A237E]/[0.03] active:translate-y-0 transition-all duration-300"
                    style={{
                      fontFamily: "'Inter', sans-serif",
                    }}
                  >
                    No, create account
                    <span className="inline-block w-4 h-[1.5px] bg-[#1A237E]/30 group-hover:w-6 group-hover:bg-[#1A237E]/60 transition-all duration-300" />
                  </button>
                </motion.div>

                {/* Footer label */}
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.45 }}
                  className="mt-8 font-black uppercase tracking-[0.45em]"
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: "8px",
                    background: "linear-gradient(90deg, #00E5FF, #8B5CF6)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  Core.Systems.Nominal
                </motion.p>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default AuthGateModal;