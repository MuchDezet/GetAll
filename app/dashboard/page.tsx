"use client";

import { useAuth } from "@/app/lib/auth/useAuth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Main from "@/app/components/Ui/Main";

/**
 * Protected Dashboard Page
 * Only accessible to authenticated users
 * Redirects to home if not authenticated
 */
export default function Dashboard() {
  const { user, loading, isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Redirect to home if not authenticated
    if (!loading && !isAuthenticated) {
      router.push("/");
    }
  }, [loading, isAuthenticated, router]);

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f9f6ee]">
        <div className="text-center">
          <svg
            className="animate-spin w-12 h-12 text-black/40 mx-auto mb-4"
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
          <p className="text-black/60 font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  // Show dashboard only if authenticated
  if (!isAuthenticated || !user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#f9f6ee]">
      <Main />
    </div>
  );
}
