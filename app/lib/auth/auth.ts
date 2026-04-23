/**
 * Auth Utilities
 * Server-side and client-side auth helper functions
 */

import { createClient as createServerClient } from "@/app/lib/supabase/server";
import { createClient as createBrowserClient } from "@/app/lib/supabase/client";

/**
 * Sign out user (client-side)
 */
export async function signOutUser() {
  const supabase = createBrowserClient();
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
  window.location.href = "/";
}

/**
 * Get current user session (server-side)
 */
export async function getCurrentUser() {
  try {
    const supabase = await createServerClient();
    const { data, error } = await supabase.auth.getUser();
    if (error) throw error;
    return data.user;
  } catch (error) {
    return null;
  }
}

/**
 * Get session (server-side)
 */
export async function getSession() {
  try {
    const supabase = await createServerClient();
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    return data.session;
  } catch (error) {
    return null;
  }
}

/**
 * Verify user email (client-side)
 * Call this after user signs up to check if email verification is required
 */
export async function sendEmailVerification(email: string) {
  const supabase = createBrowserClient();
  const { error } = await supabase.auth.resendEnvelope({
    type: "signup",
    email,
  });
  if (error) throw error;
}

/**
 * Sign in with Google (client-side)
 */
export async function signInWithGoogle(redirectUrl?: string) {
  const supabase = createBrowserClient();
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: redirectUrl || `${window.location.origin}/auth/callback?next=/dashboard`,
    },
  });
  if (error) throw error;
}

/**
 * Sign up with email and password (client-side)
 */
export async function signUpWithEmail(
  email: string,
  password: string,
  fullName?: string
) {
  const supabase = createBrowserClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName },
      emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
    },
  });
  if (error) throw error;
  return data;
}

/**
 * Sign in with email and password (client-side)
 */
export async function signInWithEmail(email: string, password: string) {
  const supabase = createBrowserClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw error;
  return data;
}

/**
 * Reset password (client-side)
 */
export async function resetPassword(email: string) {
  const supabase = createBrowserClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/auth/reset-password`,
  });
  if (error) throw error;
}

/**
 * Update password (client-side)
 * Use this after user clicks reset password link
 */
export async function updatePassword(newPassword: string) {
  const supabase = createBrowserClient();
  const { error } = await supabase.auth.updateUser({
    password: newPassword,
  });
  if (error) throw error;
}
