/**
 * EXTRA SIGN-UP QUESTIONS (step 1). Add a question here and it appears on the
 * sign-up form after "School name", is checked on the server and is saved
 * with the person's account. No database change is needed.
 *
 * Name, email, mobile number, role, school name and password are fixed
 * fields (logging in and finding schools depend on them), so they are not
 * listed here. Question types and options: see school-questions.ts.
 *
 * Example:
 *   { key: "heardFrom", type: "radio", label: "How did you hear about us?",
 *     optional: true, options: [{ value: "instagram", label: "Instagram" }] }
 */

import type { Question } from "@/content/school-questions";

export const signupQuestions: Question[] = [];
