/**
 * Turns saved answers back into readable "question: answer" pairs for the
 * team, using the question files. Answers to questions that were removed
 * later are still shown, under their saved key.
 */

import {
  type Answer,
  type Answers,
  type Question,
  schoolQuestions,
  schoolSections,
} from "@/content/school-questions";
import { optionsOf } from "@/lib/questions";

export type ReadableAnswer = { key: string; label: string; value: string };

/** 9876543210 → +91 98765 43210 */
export const formatMobile = (digits: string) =>
  /^\d{10}$/.test(digits)
    ? `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`
    : digits;

function readable(q: Question, v: Answer, all: Answers): string {
  if (q.key === "coordinator" && v === "me") return "The person who registered";
  const label = (x: string) =>
    optionsOf(q, all).find((o) => o.value === x)?.label ?? x;
  if (Array.isArray(v)) return v.map(label).join(", ");
  if (typeof v === "boolean") return v ? "Yes" : "No";
  if (q.type === "radio") return label(v);
  if (q.type === "phone") return formatMobile(v);
  return v;
}

const isBlank = (v: Answer | undefined) =>
  v === undefined || v === "" || (Array.isArray(v) && v.length === 0);

/** One group per form section, then any answers to retired questions. */
export function schoolAnswerGroups(answers: Answers) {
  const groups = schoolSections.map((s) => ({
    title: s.title,
    answers: s.questions
      .filter((q) => q.type !== "isMe" && !isBlank(answers[q.key]))
      .map((q) => ({
        key: q.key,
        label: q.label,
        value: readable(q, answers[q.key], answers),
      })),
  }));
  const known = new Set(schoolQuestions().map((q) => q.key));
  const other = Object.entries(answers)
    .filter(([k, v]) => !known.has(k) && !isBlank(v))
    .map(([k, v]) => ({
      key: k,
      label: k,
      value: Array.isArray(v) ? v.join(", ") : String(v),
    }));
  if (other.length) groups.push({ title: "Other answers", answers: other });
  return groups.filter((g) => g.answers.length);
}

/** Flat list for spreadsheets: every current question, in form order. */
export function schoolAnswerColumns() {
  return schoolQuestions().filter((q) => q.type !== "isMe");
}

/** Mobile numbers stay as plain 10 digits, which spreadsheets handle best. */
export function answerCell(q: Question, answers: Answers) {
  const v = answers[q.key];
  if (isBlank(v)) return "";
  if (q.type === "phone") return String(v);
  return readable(q, v, answers);
}
