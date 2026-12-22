import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { connection } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

/** The signed-in person, from the database (never from the browser). */
export type Account = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  /** school_staff, parent, or admin (Food Pharmer's team). */
  accountType: string;
  schoolId: string | null;
  registeredSchool: boolean;
  /** The school name they typed at sign-up. */
  schoolNameInput: string;
};

/**
 * Who is signed in, or null. Only accounts whose mobile number has been
 * confirmed, and that the team hasn't switched off, count as signed in.
 * Reads cookies, so pages calling it must render inside <Suspense>.
 *
 * Fast path: the login token is checked on our server against Supabase's
 * public signing key (cached after the first request), so there is no call
 * to the login service; the profile read below still confirms the account
 * exists and is switched on. Remembered for the rest of the request, so
 * calling it again in the same page costs nothing.
 */
export const getAccount = cache(async (): Promise<Account | null> => {
  // Always per visitor, never built ahead of time (the login library reads
  // the clock).
  await connection();
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return null;
  const { data: p, error } = await createAdminClient()
    .from("profiles")
    .select(
      "id, full_name, email, phone, role, account_type, school_id, registered_school, school_name_input, phone_verified_at, is_active",
    )
    .eq("id", userId)
    .maybeSingle();
  if (error) throw error;
  if (!p || !p.phone_verified_at || !p.is_active) return null;
  return {
    id: p.id,
    name: p.full_name,
    email: p.email,
    phone: p.phone,
    role: p.role,
    accountType: p.account_type,
    schoolId: p.school_id,
    registeredSchool: p.registered_school,
    schoolNameInput: p.school_name_input ?? "",
  };
});

/** Food Pharmer's team only. Anyone else goes to their own page. */
export async function requireAdmin(): Promise<Account> {
  const account = await getAccount();
  if (!account) redirect("/login");
  if (account.accountType !== "admin") redirect("/dashboard");
  return account;
}

/** For server actions and downloads: the team member asking, or null. */
export async function adminOrNull(): Promise<Account | null> {
  const account = await getAccount();
  return account?.accountType === "admin" ? account : null;
}

/**
 * Starts a session for an account whose WhatsApp code was just confirmed.
 * Supabase signs people in with a one-time link; we create that link here
 * and use it straight away, so no email is sent.
 */
export async function startSessionFor(email: string) {
  const { data, error } = await createAdminClient().auth.admin.generateLink({
    type: "magiclink",
    email,
  });
  if (error) throw error;
  const supabase = await createClient();
  const { error: verifyError } = await supabase.auth.verifyOtp({
    token_hash: data.properties.hashed_token,
    type: "email",
  });
  if (verifyError) throw verifyError;
}
