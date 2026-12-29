"use server";

import { reportProblem } from "@/lib/alerts";
import { randomInt } from "node:crypto";
import { refresh } from "next/cache";
import { schoolStatuses } from "@/content/registration";
import { adminOrNull } from "@/lib/auth/account";
import { sendEmail } from "@/lib/email/send";
import { testEmail } from "@/lib/email/templates";
import { createAdminClient } from "@/lib/supabase/admin";
import { isEmail, isIndianMobile, mobileDigits } from "@/lib/validate";

/**
 * Changes made by Food Pharmer's team in the admin pages. Anyone on the
 * internet can call a server action, so each one checks that the caller is a
 * signed-in team member first.
 */

export type AdminResult =
  | { ok: true; tempPassword?: string; promoted?: boolean }
  | { ok: false; error: string };

const NOT_ALLOWED: AdminResult = {
  ok: false,
  error: "Please log in with a team account.",
};
const SOMETHING_WRONG: AdminResult = {
  ok: false,
  error: "Something went wrong on our side. Please try again.",
};
const isId = (v: unknown): v is string =>
  typeof v === "string" && /^[0-9a-f-]{36}$/i.test(v);

/** Status and private notes for one school. */
export async function saveSchool(
  id: string,
  input: { status: string; notes: string },
): Promise<AdminResult> {
  if (!(await adminOrNull())) return NOT_ALLOWED;
  if (!isId(id)) return { ok: false, error: "We couldn't find that school." };
  const status = String(input.status ?? "");
  if (!schoolStatuses.some((s) => s.value === status))
    return { ok: false, error: "Please choose a status." };
  const notes = String(input.notes ?? "")
    .trim()
    .slice(0, 5000);
  const { error } = await createAdminClient()
    .from("schools")
    .update({ status, admin_notes: notes || null })
    .eq("id", id);
  if (error) {
    reportProblem("saveSchool", error);
    return SOMETHING_WRONG;
  }
  refresh();
  return { ok: true };
}

/** Removes someone from their school (e.g. a stranger who joined it). */
export async function unlinkFromSchool(
  profileId: string,
): Promise<AdminResult> {
  if (!(await adminOrNull())) return NOT_ALLOWED;
  if (!isId(profileId)) return SOMETHING_WRONG;
  const { error } = await createAdminClient()
    .from("profiles")
    .update({
      school_id: null,
      joined_school_at: null,
      registered_school: false,
    })
    .eq("id", profileId)
    .neq("account_type", "admin");
  if (error) {
    reportProblem("unlinkFromSchool", error);
    return SOMETHING_WRONG;
  }
  refresh();
  return { ok: true };
}

/**
 * Switches an account off (can't log in) or back on. Nothing is deleted.
 * Works for school staff, parents and team members, but never yourself.
 */
export async function setAccountOn(
  profileId: string,
  on: boolean,
): Promise<AdminResult> {
  const me = await adminOrNull();
  if (!me) return NOT_ALLOWED;
  if (!isId(profileId)) return SOMETHING_WRONG;
  if (profileId === me.id)
    return { ok: false, error: "You can't switch off your own account." };
  const db = createAdminClient();
  const { error } = await db
    .from("profiles")
    .update({ is_active: on === true })
    .eq("id", profileId);
  if (error) {
    reportProblem("setAccountOn", error);
    return SOMETHING_WRONG;
  }
  // Log them out everywhere straight away.
  if (!on) await db.auth.admin.signOut(profileId).catch(() => undefined);
  refresh();
  return { ok: true };
}

/** 12 letters and digits, without look-alikes such as 0/O and 1/l. */
function temporaryPassword() {
  const chars = "abcdefghjkmnpqrstuvwxyz23456789";
  let out = "";
  for (let i = 0; i < 12; i++) out += chars[randomInt(chars.length)];
  return `${out.slice(0, 4)}-${out.slice(4, 8)}-${out.slice(8)}`;
}

/**
 * Adds someone to Food Pharmer's team. If they already have a confirmed
 * account with this email, that account becomes a team account. Otherwise a
 * new one is made with a temporary password, shown once to whoever adds them.
 */
export async function addTeamMember(input: {
  name: string;
  email: string;
  phone: string;
}): Promise<AdminResult> {
  if (!(await adminOrNull())) return NOT_ALLOWED;
  const name = String(input.name ?? "")
    .trim()
    .slice(0, 120);
  const email = String(input.email ?? "")
    .trim()
    .toLowerCase();
  const phone = mobileDigits(String(input.phone ?? ""));
  if (name.length < 2) return { ok: false, error: "Please enter their name." };
  if (!isEmail(email))
    return { ok: false, error: "Please enter a valid email address." };
  if (!isIndianMobile(phone))
    return { ok: false, error: "Please enter a 10-digit mobile number." };

  const db = createAdminClient();
  try {
    const { data: existing, error } = await db
      .from("profiles")
      .select("id, email, phone, account_type, phone_verified_at")
      .or(`phone.eq.${phone},email.ilike."${email.replace(/"/g, "")}"`);
    if (error) throw error;

    const confirmed = existing.filter((p) => p.phone_verified_at);
    const sameEmail = confirmed.find((p) => p.email.toLowerCase() === email);
    if (sameEmail) {
      if (sameEmail.account_type === "admin")
        return { ok: false, error: "They're already on the team." };
      const { error: upError } = await db
        .from("profiles")
        .update({
          account_type: "admin",
          role: "team",
          school_id: null,
          joined_school_at: null,
          registered_school: false,
          is_active: true,
        })
        .eq("id", sameEmail.id);
      if (upError) throw upError;
      refresh();
      return { ok: true, promoted: true };
    }
    if (confirmed.length)
      return {
        ok: false,
        error:
          "This mobile number belongs to another account. Use that account's email, or a different number.",
      };
    for (const p of existing) {
      const { error: delError } = await db.auth.admin.deleteUser(p.id);
      if (delError) throw delError;
    }

    const tempPassword = temporaryPassword();
    const { data: created, error: createError } =
      await db.auth.admin.createUser({
        email,
        password: tempPassword,
        email_confirm: true,
        user_metadata: { name },
      });
    if (createError) {
      if (createError.code === "email_exists")
        return {
          ok: false,
          error: "This email is already in use. Please try another.",
        };
      throw createError;
    }
    const now = new Date().toISOString();
    const { error: profileError } = await db.from("profiles").insert({
      id: created.user.id,
      full_name: name,
      email,
      phone,
      role: "team",
      account_type: "admin",
      phone_verified_at: now,
      consent_at: now,
    });
    if (profileError) {
      await db.auth.admin.deleteUser(created.user.id);
      throw profileError;
    }
    refresh();
    return { ok: true, tempPassword };
  } catch (e) {
    reportProblem("addTeamMember", e);
    return SOMETHING_WRONG;
  }
}

/** Disconnects the Google account used for Meet links and invites. */
export async function disconnectGoogle(): Promise<AdminResult> {
  if (!(await adminOrNull())) return NOT_ALLOWED;
  const { error } = await createAdminClient()
    .from("google_connection")
    .delete()
    .eq("id", 1);
  if (error) return SOMETHING_WRONG;
  refresh();
  return { ok: true };
}

/** Sends a test email to the team member's own address. */
export async function sendTestEmail(): Promise<AdminResult> {
  const me = await adminOrNull();
  if (!me) return NOT_ALLOWED;
  const result = await sendEmail([me.email], testEmail(), "test");
  if (result === "sent") return { ok: true };
  return {
    ok: false,
    error:
      result === "skipped"
        ? "Emails aren't set up on this copy of the site yet, so nothing was sent."
        : "Brevo didn't accept the email. Check in Brevo that the key works, the sender's domain is authenticated, and unknown IP addresses aren't blocked.",
  };
}
