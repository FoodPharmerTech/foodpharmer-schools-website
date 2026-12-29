"use server";

import { reportProblem } from "@/lib/alerts";
import { signupQuestions } from "@/content/signup-questions";
import { staffRoles } from "@/content/registration";
import { type Account, getAccount, startSessionFor } from "@/lib/auth/account";
import { checkCode, sendCode } from "@/lib/auth/codes";
import { problemsWith, readAnswers, splitAnswers } from "@/lib/questions";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import {
  PASSWORD_MIN,
  isEmail,
  isIndianMobile,
  isSchoolName,
  mobileDigits,
} from "@/lib/validate";

/**
 * Sign-up and log-in. Every function here can be called by anyone on the
 * internet, so each one checks its input again on the server.
 */

export type ActionResult =
  | { ok: true; testCode?: string; to?: string }
  | { ok: false; error: string; field?: string };

const fail = (error: string, field?: string): ActionResult => ({
  ok: false,
  error,
  field,
});

const SWITCHED_OFF =
  "This account has been switched off. Please contact us if you think this is a mistake.";

const SOMETHING_WRONG =
  "Something went wrong on our side. Please try again in a minute.";

function cleanEmail(raw: unknown) {
  const email = String(raw ?? "")
    .trim()
    .toLowerCase();
  return isEmail(email) ? email : null;
}

function cleanPhone(raw: unknown) {
  const phone = mobileDigits(String(raw ?? ""));
  return isIndianMobile(phone) ? phone : null;
}

/** Step 1: create the account (not usable yet) and email a code. */
export async function startSignup(input: {
  name: string;
  email: string;
  phone: string;
  role: string;
  schoolName: string;
  password: string;
  consent: boolean;
  details?: unknown;
}): Promise<ActionResult> {
  const name = String(input.name ?? "")
    .trim()
    .slice(0, 120);
  const email = String(input.email ?? "")
    .trim()
    .toLowerCase();
  const phone = cleanPhone(input.phone);
  const role = String(input.role ?? "");
  const schoolName = String(input.schoolName ?? "")
    .trim()
    .slice(0, 200);
  const password = String(input.password ?? "");
  const details = readAnswers(input.details);

  if (!name) return fail("Please enter your full name.", "name");
  if (!isEmail(email))
    return fail("Please enter a valid email address.", "email");
  if (!phone) return fail("Please enter a 10-digit mobile number.", "phone");
  if (!staffRoles.some((r) => r.value === role))
    return fail("Please choose your role.", "role");
  if (!isSchoolName(schoolName))
    return fail("Please enter your school's name.", "schoolName");
  if (password.length < PASSWORD_MIN || password.length > 72)
    return fail(`Use ${PASSWORD_MIN} to 72 characters.`, "password");
  if (input.consent !== true)
    return fail("Please agree to continue.", "consent");
  const problems = problemsWith(signupQuestions, details);
  const firstProblem = Object.keys(problems)[0];
  if (firstProblem) return fail(problems[firstProblem], firstProblem);

  const db = createAdminClient();
  try {
    // Two lookups, not one "or" filter: an email may contain characters
    // that filter syntax treats specially.
    const cols = "id, phone, email, phone_verified_at";
    const [byPhone, byEmail] = await Promise.all([
      db.from("profiles").select(cols).eq("phone", phone),
      db.from("profiles").select(cols).eq("email", email),
    ]);
    if (byPhone.error) throw byPhone.error;
    if (byEmail.error) throw byEmail.error;
    const existing = [...byPhone.data, ...byEmail.data].filter(
      (p, i, all) => all.findIndex((q) => q.id === p.id) === i,
    );
    for (const p of existing) {
      if (!p.phone_verified_at) continue;
      return p.phone === phone
        ? fail(
            "This mobile number already has an account. Please log in instead.",
            "phone",
          )
        : fail(
            "This email already has an account. Please log in instead.",
            "email",
          );
    }
    // Unconfirmed sign-ups with this number or email are started again.
    for (const p of existing) {
      const { error: delError } = await db.auth.admin.deleteUser(p.id);
      if (delError) throw delError;
    }

    const { data: created, error: createError } =
      await db.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { name },
      });
    if (createError) {
      if (createError.code === "email_exists")
        return fail(
          "This email already has an account. Please log in instead.",
          "email",
        );
      throw createError;
    }

    const { error: profileError } = await db.from("profiles").insert({
      id: created.user.id,
      full_name: name,
      email,
      phone,
      role,
      school_name_input: schoolName,
      details: splitAnswers(signupQuestions, details).shared,
      consent_at: new Date().toISOString(),
    });
    if (profileError) {
      await db.auth.admin.deleteUser(created.user.id);
      throw profileError;
    }

    const sent = await sendCode(email, "signup");
    return sent.ok ? { ok: true, testCode: sent.testCode } : fail(sent.error);
  } catch (e) {
    reportProblem("startSignup", e);
    return fail(SOMETHING_WRONG);
  }
}

/** `phone_verified_at` means "typed the right code": by email for now. */
async function unconfirmedSignup(email: string | null) {
  if (!email) return null;
  const { data, error } = await createAdminClient()
    .from("profiles")
    .select("id, email")
    .eq("email", email)
    .is("phone_verified_at", null)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function resendSignupCode(
  rawEmail: string,
): Promise<ActionResult> {
  try {
    const email = cleanEmail(rawEmail);
    if (!(await unconfirmedSignup(email)) || !email)
      return fail("We couldn't find your sign-up. Please start again.");
    const sent = await sendCode(email, "signup");
    return sent.ok ? { ok: true, testCode: sent.testCode } : fail(sent.error);
  } catch (e) {
    reportProblem("resendSignupCode", e);
    return fail(SOMETHING_WRONG);
  }
}

/** Step 1b: the code is right, so the account is confirmed and signed in. */
export async function verifySignupCode(
  rawEmail: string,
  code: string,
): Promise<ActionResult> {
  try {
    const email = cleanEmail(rawEmail);
    const signup = await unconfirmedSignup(email);
    if (!signup || !email)
      return fail("We couldn't find your sign-up. Please start again.");
    if (!/^\d{6}$/.test(code)) return fail("Enter all 6 digits.");
    const checked = await checkCode(email, "signup", code);
    if (!checked.ok) return fail(checked.error);
    const { error } = await createAdminClient()
      .from("profiles")
      .update({ phone_verified_at: new Date().toISOString() })
      .eq("id", signup.id);
    if (error) throw error;
    await startSessionFor(signup.email);
    return { ok: true };
  } catch (e) {
    reportProblem("verifySignupCode", e);
    return fail(SOMETHING_WRONG);
  }
}

export async function loginWithPassword(
  rawEmail: string,
  password: string,
): Promise<ActionResult> {
  const email = String(rawEmail ?? "")
    .trim()
    .toLowerCase();
  if (!isEmail(email) || !password)
    return fail("Please enter your email and password.");
  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) return fail("That email and password don't match.");
    const account = await getAccount();
    if (!account) {
      const { data: user } = await supabase.auth.getUser();
      await supabase.auth.signOut();
      const { data: profile } = await createAdminClient()
        .from("profiles")
        .select("is_active, phone_verified_at")
        .eq("id", user.user?.id ?? "")
        .maybeSingle();
      if (profile?.phone_verified_at && !profile.is_active)
        return fail(SWITCHED_OFF);
      return fail(
        "Your email isn't confirmed yet. Please sign up again to get a new code.",
      );
    }
    // Send the team straight to Admin (no extra stop at the dashboard).
    return {
      ok: true,
      to: account.accountType === "admin" ? "/admin" : "/dashboard",
    };
  } catch (e) {
    reportProblem("loginWithPassword", e);
    return fail(SOMETHING_WRONG);
  }
}

async function confirmedAccountWith(email: string | null) {
  if (!email) return null;
  const { data, error } = await createAdminClient()
    .from("profiles")
    .select("email")
    .eq("email", email)
    .eq("is_active", true)
    .not("phone_verified_at", "is", null)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function sendLoginCode(rawEmail: string): Promise<ActionResult> {
  try {
    const email = cleanEmail(rawEmail);
    if (!email) return fail("Please enter a valid email address.", "email");
    if (!(await confirmedAccountWith(email)))
      return fail(
        "We couldn't find an account with this email. Please check it, or sign up.",
        "email",
      );
    const sent = await sendCode(email, "login");
    return sent.ok ? { ok: true, testCode: sent.testCode } : fail(sent.error);
  } catch (e) {
    reportProblem("sendLoginCode", e);
    return fail(SOMETHING_WRONG);
  }
}

export async function verifyLoginCode(
  rawEmail: string,
  code: string,
): Promise<ActionResult> {
  try {
    const email = cleanEmail(rawEmail);
    const account = await confirmedAccountWith(email);
    if (!account || !email) return fail("Please start again.");
    if (!/^\d{6}$/.test(code)) return fail("Enter all 6 digits.");
    const checked = await checkCode(email, "login", code);
    if (!checked.ok) return fail(checked.error);
    await startSessionFor(account.email);
    return { ok: true };
  } catch (e) {
    reportProblem("verifyLoginCode", e);
    return fail(SOMETHING_WRONG);
  }
}

export async function logOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
}

export async function changePassword(password: string): Promise<ActionResult> {
  const account: Account | null = await getAccount();
  if (!account) return fail("Please log in again.");
  if (password.length < PASSWORD_MIN || password.length > 72)
    return fail(`Use ${PASSWORD_MIN} to 72 characters.`);
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error?.code === "same_password")
    return fail("That's your current password. Please choose a new one.");
  if (error) {
    reportProblem("changePassword", error);
    return fail(SOMETHING_WRONG);
  }
  return { ok: true };
}
