/**
 * THE SCHOOL REGISTRATION QUESTIONS. Edit this file to add, remove, reword or
 * reorder a question: the form, the progress bar, the checks on the server
 * and the saving all follow it. No database change is needed.
 *
 * - `key` is where the answer is saved. Keep a key once schools have answered
 *   it; to retire a question, delete its entry (old answers stay saved).
 * - `private: true` means contact details: only Food Pharmer's team sees them,
 *   never other staff of the school.
 * - `showIf` hides a question until it applies; hidden questions are skipped.
 *
 * The school's name, state, city, area and PIN code are fixed fields (the
 * site searches and matches on them), so they are not listed here. They are
 * always asked first, in section 01.
 */

import {
  type Option,
  boards,
  languageMediums,
  participatingClasses,
} from "@/content/registration";

export type Answer = string | string[] | boolean;
export type Answers = Record<string, Answer>;

/** The signed-in person's own details, used by "This is me". */
export type Me = { name: string; role: string; phone: string; email: string };

export type Question = {
  key: string;
  /**
   * text, textarea, number (whole number), phone (Indian mobile), email,
   * radio (pick one), checkboxes (pick any), isMe (a "This is me" tick box)
   */
  type:
    | "text"
    | "textarea"
    | "number"
    | "phone"
    | "email"
    | "radio"
    | "checkboxes"
    | "isMe";
  label: string;
  hint?: string;
  placeholder?: string;
  optional?: boolean;
  /** Shown when a required question is left empty. */
  missing?: string;
  options?: Option[] | ((a: Answers) => Option[]);
  /** Radio and checkbox columns on wide screens. */
  columns?: 2 | 3;
  /** Sits beside the next `half` question on wide screens. */
  half?: boolean;
  showIf?: (a: Answers) => boolean;
  private?: boolean;
  /** isMe only: which answers to fill from the person's own details. */
  fills?: Record<string, keyof Me>;
};

export type Section = {
  number: string;
  title: string;
  intro?: string;
  questions: Question[];
};

const contact = (
  prefix: "dm" | "co",
  showIf: (a: Answers) => boolean,
  roleOptional = false,
): Question[] => [
  {
    key: `${prefix}Name`,
    type: "text",
    label: "Name",
    missing: "Please enter their name.",
    half: true,
    private: true,
    showIf,
  },
  {
    key: `${prefix}Role`,
    type: "text",
    label: "Role",
    placeholder: roleOptional ? "e.g. Science teacher" : "e.g. Principal",
    optional: roleOptional,
    missing: "Please enter their role.",
    half: true,
    private: true,
    showIf,
  },
  {
    key: `${prefix}Phone`,
    type: "phone",
    label: "Mobile number",
    missing: "Please enter their mobile number.",
    half: true,
    private: true,
    showIf,
  },
  {
    key: `${prefix}Email`,
    type: "email",
    label: "Email",
    missing: "Please enter their email.",
    half: true,
    private: true,
    showIf,
  },
];

export const schoolSections: Section[] = [
  {
    number: "01",
    title: "About your school",
    questions: [
      {
        key: "board",
        type: "radio",
        label: "School board",
        options: boards,
        columns: 3,
        missing: "Please choose the board.",
      },
      {
        key: "medium",
        type: "radio",
        label: "Language medium of the school",
        options: languageMediums,
        columns: 3,
        missing: "Please choose the language medium.",
      },
      {
        key: "students",
        type: "number",
        label: "Approximate number of students in the school",
        placeholder: "e.g. 800",
        optional: true,
      },
    ],
  },
  {
    number: "02",
    title: "School decision maker",
    intro: "The principal, director or trustee who approves the programme.",
    questions: [
      {
        key: "dmIsMe",
        type: "isMe",
        label: "This is me",
        optional: true,
        private: true,
        fills: {
          dmName: "name",
          dmRole: "role",
          dmPhone: "phone",
          dmEmail: "email",
        },
      },
      ...contact("dm", (a) => a.dmIsMe !== true),
    ],
  },
  {
    number: "03",
    title: "Health Day coordinator",
    intro:
      "The teacher or staff member who will run the class on the day. We'll train them online beforehand.",
    questions: [
      {
        key: "coordinator",
        type: "radio",
        label: "Who is the coordinator?",
        missing: "Please choose one.",
        private: true,
        options: (a) => [
          { value: "same", label: "Same as the decision maker" },
          ...(a.dmIsMe === true ? [] : [{ value: "me", label: "It's me" }]),
          { value: "other", label: "Someone else" },
        ],
      },
      ...contact("co", (a) => a.coordinator === "other", true),
    ],
  },
  {
    number: "04",
    title: "Planning",
    questions: [
      {
        key: "classes",
        type: "checkboxes",
        label: "Which classes would you like to take part?",
        options: participatingClasses,
        missing: "Choose at least one.",
      },
      {
        key: "dates",
        type: "text",
        label: "Preferred dates or weeks for the Health Day",
        placeholder: "e.g. Second week of January",
        optional: true,
      },
      {
        key: "notes",
        type: "textarea",
        label: "Anything else you'd like us to know?",
        optional: true,
      },
    ],
  },
];

/** "It's me" as coordinator fills their details too. */
export const coordinatorIsMe: Record<string, keyof Me> = {
  coName: "name",
  coRole: "role",
  coPhone: "phone",
  coEmail: "email",
};

/**
 * Keeps answers consistent after a change. Ticking "This is me" for the
 * decision maker removes "It's me" from the coordinator choices.
 */
export function tidySchoolAnswers(a: Answers): Answers {
  if (a.dmIsMe === true && a.coordinator === "me") {
    return { ...a, coordinator: "same" };
  }
  return a;
}

/** The answers that "This is me" or "It's me" stand for. */
export function answersFromMe(a: Answers, me: Me): Answers {
  const out: Answers = {};
  const apply = (fills: Record<string, keyof Me>) => {
    for (const [key, from] of Object.entries(fills)) out[key] = me[from];
  };
  for (const q of schoolQuestions()) {
    if (q.type === "isMe" && q.fills && a[q.key] === true) apply(q.fills);
  }
  if (a.coordinator === "me") apply(coordinatorIsMe);
  return out;
}

/** Answers with "This is me" and "It's me" filled in. */
export const fillFromMe = (a: Answers, me: Me): Answers => ({
  ...a,
  ...answersFromMe(a, me),
});

export const schoolQuestions = () => schoolSections.flatMap((s) => s.questions);
