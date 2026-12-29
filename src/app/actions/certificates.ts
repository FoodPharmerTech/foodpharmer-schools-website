"use server";

import { reportProblem } from "@/lib/alerts";
import { refresh } from "next/cache";
import { adminOrNull, getAccount } from "@/lib/auth/account";
import { MAX_STUDENTS } from "@/lib/certificates/students";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Certificates are drawn in the teacher's browser. These only check the
 * rules and record how many were made (migration 0010): no student names
 * are ever sent here.
 */

export type CertificateResult = { ok: true } | { ok: false; error: string };

const fail = (error: string): CertificateResult => ({ ok: false, error });
const WRONG = "Something went wrong on our side. Please try again.";
const SOMETHING_WRONG = fail(WRONG);
const isId = (v: unknown): v is string =>
  typeof v === "string" && /^[0-9a-f-]{36}$/i.test(v);
const isCount = (v: unknown): v is number =>
  typeof v === "number" && Number.isInteger(v) && v >= 1 && v <= MAX_STUDENTS;

const refused: Record<string, string> = {
  "not-held":
    "Certificates open once your class day has taken place. Please contact us if it has.",
  blocked: "Certificates are paused for your school. Please contact us.",
  attended: "Please enter how many students attended.",
  empty: "Please add at least one student.",
  "over-attended":
    "Your list has more names than students who attended. Please check both, or contact us.",
  "over-limit":
    "You have already made certificates for this class day. Please contact us if you need more.",
};

/** Staff: asks to make certificates for a class day that took place. */
export async function recordCertificates(input: {
  dayId: string;
  count: number;
  attended: number;
}): Promise<CertificateResult> {
  const account = await getAccount();
  if (!account?.schoolId || account.accountType === "admin")
    return fail("Please log in again with your school account.");
  if (!isId(input?.dayId) || !isCount(input.count)) return SOMETHING_WRONG;
  if (!isCount(input.attended)) return fail(refused.attended);
  const { data, error } = await createAdminClient().rpc("record_certificates", {
    p_day: input.dayId,
    p_school: account.schoolId,
    p_user: account.id,
    p_count: input.count,
    p_attended: input.attended,
  });
  if (error) {
    reportProblem("recordCertificates", error);
    return SOMETHING_WRONG;
  }
  if (data !== "ok") return fail(refused[data as string] ?? WRONG);
  refresh();
  return { ok: true };
}

const NOT_TEAM = fail("Please log in with a team account.");

/** Team: correct how many students attended (this also sets the limit). */
export async function setStudentsAttended(
  dayId: string,
  attended: number,
): Promise<CertificateResult> {
  if (!(await adminOrNull())) return NOT_TEAM;
  if (!isId(dayId)) return SOMETHING_WRONG;
  if (!isCount(attended))
    return fail(`Please enter a number from 1 to ${MAX_STUDENTS}.`);
  const { error } = await createAdminClient()
    .from("class_days")
    .update({ students_attended: attended })
    .eq("id", dayId)
    .eq("status", "held");
  if (error) {
    reportProblem("setStudentsAttended", error);
    return SOMETHING_WRONG;
  }
  refresh();
  return { ok: true };
}

/** Team: stop a school from making certificates, or allow it again. */
export async function setCertificatesBlocked(
  schoolId: string,
  blocked: boolean,
): Promise<CertificateResult> {
  if (!(await adminOrNull())) return NOT_TEAM;
  if (!isId(schoolId) || typeof blocked !== "boolean") return SOMETHING_WRONG;
  const { error } = await createAdminClient()
    .from("schools")
    .update({ certificates_blocked: blocked })
    .eq("id", schoolId);
  if (error) {
    reportProblem("setCertificatesBlocked", error);
    return SOMETHING_WRONG;
  }
  refresh();
  return { ok: true };
}
