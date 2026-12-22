/**
 * Rules shared by the browser and the server for question lists such as
 * src/content/school-questions.ts. The server runs the same checks again, so
 * nothing the browser skips can get saved.
 */

import type { Option } from "@/content/registration";
import type { Answer, Answers, Question } from "@/content/school-questions";
import { isEmail, isIndianMobile } from "@/lib/validate";

export const optionsOf = (q: Question, a: Answers): Option[] =>
  typeof q.options === "function" ? q.options(a) : (q.options ?? []);

export const isShown = (q: Question, a: Answers) => !q.showIf || q.showIf(a);

const isEmpty = (v: Answer | undefined) =>
  v === undefined ||
  v === false ||
  (Array.isArray(v) ? v.length === 0 : !String(v).trim());

/** Questions that must be answered, given the answers so far. */
export const requiredQuestions = (qs: Question[], a: Answers) =>
  qs.filter((q) => !q.optional && q.type !== "isMe" && isShown(q, a));

export const isAnswered = (q: Question, a: Answers) => !isEmpty(a[q.key]);

const NUMBER = /^0*[1-9]\d{0,5}$/;

/** What's wrong with one answer, if anything. */
export function problemWith(q: Question, a: Answers): string | undefined {
  if (!isShown(q, a) || q.type === "isMe") return undefined;
  const v = a[q.key];
  if (isEmpty(v)) {
    return q.optional ? undefined : (q.missing ?? "Please answer this.");
  }
  const text = String(v).trim();
  switch (q.type) {
    case "number":
      return NUMBER.test(text) ? undefined : "Please enter a number, e.g. 800.";
    case "phone":
      return isIndianMobile(text)
        ? undefined
        : "Please enter a 10-digit mobile number.";
    case "email":
      return isEmail(text) ? undefined : "Please enter a valid email address.";
    case "radio":
      return optionsOf(q, a).some((o) => o.value === v)
        ? undefined
        : (q.missing ?? "Please choose one.");
    case "checkboxes": {
      const values = new Set(optionsOf(q, a).map((o) => o.value));
      return Array.isArray(v) && v.every((x) => values.has(x))
        ? undefined
        : (q.missing ?? "Please choose from the list.");
    }
    default:
      return text.length > 2000 ? "Please keep this shorter." : undefined;
  }
}

export function problemsWith(qs: Question[], a: Answers) {
  const out: Record<string, string> = {};
  for (const q of qs) {
    const problem = problemWith(q, a);
    if (problem) out[q.key] = problem;
  }
  return out;
}

/**
 * Keeps only answers to questions that are shown, tidied up, split into what
 * the school's staff may see and the private contact details.
 */
export function splitAnswers(qs: Question[], a: Answers) {
  const shared: Answers = {};
  const contacts: Answers = {};
  for (const q of qs) {
    if (!isShown(q, a)) continue;
    const v = a[q.key];
    let clean: Answer | undefined;
    if (q.type === "isMe") clean = v === true;
    else if (q.type === "checkboxes") clean = Array.isArray(v) ? v : [];
    else if (q.type === "number")
      clean = isEmpty(v) ? undefined : String(Number(String(v).trim()));
    else if (typeof v === "string") clean = v.trim();
    if (clean === undefined || clean === "") continue;
    (q.private ? contacts : shared)[q.key] = clean;
  }
  return { shared, contacts };
}

/** Accepts only the shapes an answer can have (from an untrusted request). */
export function readAnswers(raw: unknown): Answers {
  const out: Answers = {};
  if (!raw || typeof raw !== "object") return out;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof v === "string") out[k] = v.slice(0, 2000);
    else if (typeof v === "boolean") out[k] = v;
    else if (Array.isArray(v) && v.every((x) => typeof x === "string"))
      out[k] = v.slice(0, 50);
  }
  return out;
}
