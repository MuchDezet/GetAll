"use client";

import React from "react";
import { motion } from "framer-motion";

interface EmailConfirmationProps {
  email: string;
  onResendEmail?: () => void;
  resendLoading?: boolean;
}

/**
 * Email Confirmation Message Component
 * Shows after user signs up to confirm email
 */
const EmailConfirmation: React.FC<EmailConfirmationProps> = ({
  email,
  onResendEmail,
  resendLoading = false,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="w-full max-w-sm mx-auto text-center py-12"
    >
      {/* Email Icon */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="mb-6 flex justify-center"
      >
        <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center">
          <svg
            width="32"
            height="32"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#10b981"
            strokeWidth="2"
          >
            <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        </div>
      </motion.div>

      {/* Heading */}
      <motion.h2
        initial={{ y: 10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="text-2xl font-black text-black mb-2 uppercase tracking-tight"
      >
        Check your email
      </motion.h2>

      {/* Description */}
      <motion.p
        initial={{ y: 10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="text-black/60 mb-6 leading-relaxed"
      >
        We&apos;ve sent a confirmation link to <br />
        <span className="font-black text-black">{email}</span>
        <br />
        Click the link to verify your account.
      </motion.p>

      {/* Info box */}
      <motion.div
        initial={{ y: 10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 text-left"
      >
        <p className="text-sm text-blue-900">
          <span className="font-bold">Tip:</span> Check your spam folder if you don&apos;t see the email.
        </p>
      </motion.div>

      {/* Resend button */}
      {onResendEmail && (
        <motion.button
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6 }}
          onClick={onResendEmail}
          disabled={resendLoading}
          className="text-black/50 hover:text-black/80 text-sm font-bold uppercase tracking-wide transition-colors disabled:opacity-50"
        >
          {resendLoading ? "Sending..." : "Didn't receive it? Resend email"}
        </motion.button>
      )}
    </motion.div>
  );
};

export default EmailConfirmation;
