"use client";

import { useMemo, useSyncExternalStore } from "react";

/**
 * What a person has typed so far while signing up, kept in this browser so
 * nothing is lost if they close the tab. Passwords are never stored here.
 * In the backend step the same data is saved to Supabase as they go.
 */
export type SignupDraft = {
  account?: {
    name: string;
    email: string;
    phone: string;
    role: string;
    schoolName: string;
  };
  verified?: boolean;
  /** Local testing only: the code, shown while WhatsApp isn't connected. */
  testCode?: string;
  /** Step 2 answers, saved as they are typed. */
  school?: Record<string, unknown>;
  /** Set once they join or register a school. */
  joined?: {
    schoolName: string;
    area?: string;
    city: string;
    pincode?: string;
    registeredNew: boolean;
  };
};

const KEY = "fp-signup-draft";
const SERVER = "__server__";
const listeners = new Set<() => void>();

function read(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** `undefined` until the browser has loaded the draft (first render). */
export function useSignupDraft(): SignupDraft | undefined {
  const raw = useSyncExternalStore(subscribe, read, () => SERVER);
  return useMemo(() => {
    if (raw === SERVER) return undefined;
    try {
      return raw ? (JSON.parse(raw) as SignupDraft) : {};
    } catch {
      return {};
    }
  }, [raw]);
}

export function saveSignupDraft(patch: Partial<SignupDraft>) {
  let current: SignupDraft = {};
  try {
    current = JSON.parse(read() ?? "{}") as SignupDraft;
  } catch {}
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...current, ...patch }));
  } catch {}
  for (const l of listeners) l();
}

/**
 * Saves step 1. If the school form was already started with the old school
 * name, a correction here carries over; a name changed there is kept.
 */
export function saveAccount(account: NonNullable<SignupDraft["account"]>) {
  let current: SignupDraft = {};
  try {
    current = JSON.parse(read() ?? "{}") as SignupDraft;
  } catch {}
  const { school } = current;
  const typed = school?.schoolName;
  const follows = !typed || typed === current.account?.schoolName;
  saveSignupDraft({
    account,
    verified: false,
    ...(school && follows
      ? { school: { ...school, schoolName: account.schoolName } }
      : {}),
  });
}

export function clearSignupDraft() {
  try {
    localStorage.removeItem(KEY);
  } catch {}
  for (const l of listeners) l();
}
