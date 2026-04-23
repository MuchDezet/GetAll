"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/app/lib/supabase/client";

/**
 * Email Verification Component
 * Handles email verification after sign up
 * User lands here after clicking the email confirmation link
 */
export default function VerifyEmail() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("Verifying your email...");

  useEffect(() => {
    const verifyEmail = async () => {
      try {
        // Check if there's an error in the URL
        const error = searchParams.get("error");
        const errorCode = searchParams.get("error_code");
        
        if (error) {
          setStatus("error");
          setMessage(
            error === "access_denied"
              ? "Email verification was denied. Please try signing up again."
              : `Verification error: ${error}`
          );
          return;
        }

        // If we get here, the auth/callback route already handled the code exchange
        // Just check if user is authenticated
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (user) {
          setStatus("success");
          setMessage("Email verified successfully! Redirecting to dashboard...");
          
          // Redirect to dashboard after 2 seconds
          setTimeout(() => {
            router.push("/dashboard");
          }, 2000);
        } else {
          setStatus("error");
          setMessage("Verification failed. Please try signing up again.");
        }
      } catch (error) {
        setStatus("error");
        setMessage(
          error instanceof Error
            ? error.message
            : "An error occurred during verification"
        );
      }
    };

    verifyEmail();
  }, [router, searchParams]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f9f6ee]">
      <div className="max-w-md w-full mx-auto px-4 py-8 text-center">
        <h1 className="text-3xl font-black text-black mb-4 uppercase tracking-tight">
          {status === "loading" && "Verifying..."}
          {status === "success" && "Success!"}
          {status === "error" && "Verification Failed"}
        </h1>
        
        <p className="text-black/60 mb-8">{message}</p>

        {status === "loading" && (
          <div className="flex justify-center">
            <svg
              className="animate-spin w-8 h-8 text-black/40"
              viewBox="0 0 24 24"
              fill="none"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v8z"
              />
            </svg>
          </div>
        )}

        {status === "error" && (
          <div className="flex flex-col gap-4">
            <button
              onClick={() => router.push("/signup")}
              className="px-6 py-3 bg-black text-white font-black uppercase tracking-wide rounded-lg hover:bg-black/80 transition-colors"
            >
              Try Again
            </button>
            <button
              onClick={() => router.push("/")}
              className="px-6 py-3 bg-white border border-black/20 text-black font-black uppercase tracking-wide rounded-lg hover:bg-black/5 transition-colors"
            >
              Go Home
            </button>
          </div>
        )}

        {status === "success" && (
          <button
            onClick={() => router.push("/dashboard")}
            className="px-6 py-3 bg-black text-white font-black uppercase tracking-wide rounded-lg hover:bg-black/80 transition-colors"
          >
            Go to Dashboard
          </button>
        )}
      </div>
    </div>
  );
}
