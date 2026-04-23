"use client";

import { useState, useEffect, useCallback } from "react";

const TRIAL_KEY = "ai_trial_count";
const TRIAL_DATE_KEY = "ai_trial_date";
const MAX_TRIALS = 10;

function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10); // "YYYY-MM-DD"
}

function getStoredUsed(): number {
  try {
    const storedDate = localStorage.getItem(TRIAL_DATE_KEY);
    const today = getTodayKey();

    // If stored date is not today, reset count automatically
    if (storedDate !== today) {
      localStorage.setItem(TRIAL_DATE_KEY, today);
      localStorage.setItem(TRIAL_KEY, "0");
      return 0;
    }

    return parseInt(localStorage.getItem(TRIAL_KEY) || "0", 10);
  } catch {
    return 0;
  }
}

export interface TrialState {
  used: number;
  remaining: number;
  isExhausted: boolean;
  resetsAt: Date | null; // next midnight reset time
  increment: () => boolean; // returns false if exhausted
  reset: () => void;
}

export function useFreeTrial(): TrialState {
  const [used, setUsed] = useState(0);

  useEffect(() => {
    const currentUsed = getStoredUsed();
    setUsed(currentUsed);
  }, []);

  // Calculate next midnight (local time) for reset countdown
  const getResetsAt = (): Date | null => {
    if (used < MAX_TRIALS) return null;
    const tomorrow = new Date();
    tomorrow.setHours(24, 0, 0, 0); // next local midnight
    return tomorrow;
  };

  const increment = useCallback((): boolean => {
    const currentUsed = getStoredUsed(); // re-check in case day rolled over
    if (currentUsed >= MAX_TRIALS) return false;

    const next = currentUsed + 1;
    try {
      localStorage.setItem(TRIAL_KEY, String(next));
      localStorage.setItem(TRIAL_DATE_KEY, getTodayKey());
    } catch {}

    setUsed(next);
    return true;
  }, []);

  const reset = useCallback(() => {
    try {
      localStorage.removeItem(TRIAL_KEY);
      localStorage.removeItem(TRIAL_DATE_KEY);
    } catch {}
    setUsed(0);
  }, []);

  return {
    used,
    remaining: Math.max(0, MAX_TRIALS - used),
    isExhausted: used >= MAX_TRIALS,
    resetsAt: getResetsAt(),
    increment,
    reset,
  };
}