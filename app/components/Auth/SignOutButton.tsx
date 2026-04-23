"use client";

import React, { useState } from "react";
import { useAuth } from "@/app/lib/auth/useAuth";

interface SignOutButtonProps {
  className?: string;
  children?: React.ReactNode;
}

/**
 * SignOut Button Component
 * Provides sign out functionality with loading state
 */
export const SignOutButton: React.FC<SignOutButtonProps> = ({
  className = "px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors",
  children = "Sign Out",
}) => {
  const { signOut, loading } = useAuth();
  const [error, setError] = useState<string | null>(null);

  const handleSignOut = async () => {
    try {
      setError(null);
      await signOut();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign out failed");
    }
  };

  return (
    <>
      <button
        onClick={handleSignOut}
        disabled={loading}
        className={className}
      >
        {loading ? "Signing out..." : children}
      </button>
      {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
    </>
  );
};

export default SignOutButton;
