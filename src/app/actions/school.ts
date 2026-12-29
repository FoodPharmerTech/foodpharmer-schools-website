"use server";

import { reportProblem } from "@/lib/alerts";
import { type ListedSchool, indianStates } from "@/content/registration";
import {
  answersFromMe,
  fillFromMe,
  schoolQuestions,
  tidySchoolAnswers,
} from "@/content/school-questions";
import { getAccount } from "@/lib/auth/account";
import { problemsWith, readAnswers, splitAnswers } from "@/lib/questions";
import {
  type SchoolMatch,
  findSimilarSchools,
  listedCity,
} from "@/lib/school-match";
import { createAdminClient } from "@/lib/supabase/admin";
import { isPincode, isSchoolName } from "@/lib/validate";
import { staffRoles } from "@/content/registration";

/**
 * Finding, joining and registering schools. Only signed-in people with a
 * confirmed mobile number can call these, and only public school details
 * (name and place) ever leave the server.
 */

const PUBLIC_COLUMNS = "id, name, area, city, state, pincode";
const SOMETHING_WRONG =
  "Something went wrong on our side. Please try again in a minute.";

/** Every registered school in a state, for the search on the browser. */
export async function schoolsInState(state: string): Promise<ListedSchool[]> {
  if (!(await getAccount())) return [];
  if (!(indianStates as readonly string[]).includes(state)) return [];
  const { data, error } = await createAdminClient()
    .from("schools")
    .select(PUBLIC_COLUMNS)
    .eq("state", state)
    .limit(5000);
  if (error) {
    reportProblem("schoolsInState", error);
    return [];
  }
  return data;
}

export type JoinResult = { ok: true } | { ok: false; error: string };

export async function joinSchool(schoolId: string): Promise<JoinResult> {
  const account = await getAccount();
  if (!account) return { ok: false, error: "Please log in again." };
  if (account.accountType === "admin")
    return { ok: false, error: "Team accounts can't join a school." };
  if (account.schoolId)
    return { ok: false, error: "Your account is already linked to a school." };
  const db = createAdminClient();
  const { data: school } = await db
    .from("schools")
    .select("id")
    .eq("id", schoolId)
    .maybeSingle();
  if (!school) return { ok: false, error: "We couldn't find that school." };
  const { error } = await db
    .from("profiles")
    .update({
      school_id: school.id,
      joined_school_at: new Date().toISOString(),
      registered_school: false,
    })
    .eq("id", account.id)
    .is("school_id", null);
  if (error) {
    reportProblem("joinSchool", error);
    return { ok: false, error: SOMETHING_WRONG };
  }
  return { ok: true };
}

export type RegisterInput = {
  schoolName: string;
  state: string;
  city: string;
  area: string;
  pincode: string;
  answers: unknown;
  /** They said "No, mine is different" to the similar schools. */
  notListed: boolean;
};

export type RegisterResult =
  | { ok: true }
  | { ok: false; error?: string; errors?: Record<string, string> }
  | { ok: false; duplicates: SchoolMatch[] };

export async function registerSchool(
  input: RegisterInput,
): Promise<RegisterResult> {
  const account = await getAccount();
  if (!account) return { ok: false, error: "Please log in again." };
  if (account.accountType === "admin")
    return { ok: false, error: "Team accounts can't join a school." };
  if (account.schoolId)
    return { ok: false, error: "Your account is already linked to a school." };

  const place = {
    schoolName: String(input.schoolName ?? "")
      .trim()
      .slice(0, 200),
    state: String(input.state ?? ""),
    city: String(input.city ?? "")
      .trim()
      .slice(0, 100),
    area: String(input.area ?? "")
      .trim()
      .slice(0, 100),
    pincode: String(input.pincode ?? ""),
  };
  const errors: Record<string, string> = {};
  if (!isSchoolName(place.schoolName))
    errors.schoolName = "Please enter the school's name.";
  if (!(indianStates as readonly string[]).includes(place.state))
    errors.state = "Please choose the state.";
  if (!place.city) errors.city = "Please enter the city.";
  if (!place.area) errors.area = "Please enter the area or locality.";
  if (!isPincode(place.pincode))
    errors.pincode = "Please enter a 6-digit PIN code.";
  place.city = listedCity(place.state, place.city) ?? place.city;

  const me = {
    name: account.name,
    role: staffRoles.find((r) => r.value === account.role)?.label ?? "",
    phone: account.phone,
    email: account.email,
  };
  const answers = fillFromMe(tidySchoolAnswers(readAnswers(input.answers)), me);
  Object.assign(errors, problemsWith(schoolQuestions(), answers));
  if (Object.keys(errors).length) return { ok: false, errors };

  const db = createAdminClient();
  try {
    if (!input.notListed) {
      const others = await schoolsInState(place.state);
      const duplicates = findSimilarSchools(others, place);
      if (duplicates.length) return { ok: false, duplicates };
    }

    const { shared, contacts } = splitAnswers(schoolQuestions(), answers);
    // "This is me" hides the contact questions; keep the details they stand for.
    Object.assign(contacts, answersFromMe(answers, me));
    const { data: school, error } = await db
      .from("schools")
      .insert({
        name: place.schoolName,
        area: place.area,
        city: place.city,
        state: place.state,
        pincode: place.pincode,
        details: shared,
        created_by: account.id,
      })
      .select("id")
      .single();
    if (error) throw error;

    const saved = await Promise.all([
      db
        .from("school_private")
        .insert({ school_id: school.id, answers: contacts }),
      db
        .from("profiles")
        .update({
          school_id: school.id,
          joined_school_at: new Date().toISOString(),
          registered_school: true,
        })
        .eq("id", account.id),
    ]);
    const failed = saved.find((r) => r.error);
    if (failed) {
      await db.from("schools").delete().eq("id", school.id);
      throw failed.error;
    }
    return { ok: true };
  } catch (e) {
    reportProblem("registerSchool", e);
    return { ok: false, error: SOMETHING_WRONG };
  }
}
