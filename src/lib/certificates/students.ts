/**
 * The student list for certificates: reading it from a spreadsheet's rows,
 * tidying it and pointing out problems. Runs in the teacher's browser.
 */

export const MAX_STUDENTS = 2000;
export const NAME_MAX = 60;

export type Student = {
  id: number;
  name: string;
  className: string;
  section: string;
};

/** Fold case, spaces and punctuation: "Student's Name " -> "studentsname". */
const key = (cell: unknown) =>
  String(cell ?? "")
    .toLowerCase()
    .replace(/[^a-z]/g, "");

const HEADERS = {
  name: [
    "name",
    "names",
    "studentname",
    "studentnames",
    "studentsname",
    "student",
    "students",
    "nameofstudent",
    "nameofthestudent",
    "nameofstudents",
    "fullname",
    "studentfullname",
    "pupilname",
    "childname",
    "childsname",
  ],
  first: ["firstname"],
  last: ["lastname", "surname"],
  className: ["class", "std", "standard", "grade", "classname", "classstd"],
  section: ["section", "sec", "div", "division"],
  both: ["classsection", "classandsection", "classsec", "stddiv", "classdiv"],
} as const;

const clean = (cell: unknown) =>
  String(cell ?? "")
    .normalize("NFC")
    .replace(/[\u200b-\u200f\ufeff]/g, "")
    .replace(/\s+/g, " ")
    .trim();

export type ReadResult =
  | {
      ok: true;
      students: Omit<Student, "id">[];
      /** Rows with a class but no name, left out. */
      skipped: number;
    }
  | { ok: false; error: string };

/** Finds the header row (schools often put titles above it), then the names. */
export function studentsFromRows(rows: unknown[][]): ReadResult {
  const find = (row: string[], names: readonly string[]) =>
    row.findIndex((h) => names.includes(h));
  let at = -1;
  let col = { name: -1, first: -1, last: -1, className: -1, section: -1 };
  for (let i = 0; i < Math.min(rows.length, 20); i++) {
    const row = Array.from(rows[i] ?? [], key);
    const className = find(row, HEADERS.className);
    const found = {
      name: find(row, HEADERS.name),
      first: find(row, HEADERS.first),
      last: find(row, HEADERS.last),
      className: className >= 0 ? className : find(row, HEADERS.both),
      section: find(row, HEADERS.section),
    };
    if (found.name >= 0 || found.first >= 0) {
      at = i;
      col = found;
      break;
    }
  }
  if (at < 0)
    return {
      ok: false,
      error:
        'We couldn\'t find a column called "Name". Please add column titles (Name, Class, Section) at the top of your list, or use our sample file.',
    };

  const students: Omit<Student, "id">[] = [];
  let skipped = 0;
  for (const row of rows.slice(at + 1)) {
    const cell = (i: number) => (i >= 0 ? clean(row?.[i]) : "");
    const name =
      col.name >= 0
        ? cell(col.name)
        : clean(`${cell(col.first)} ${cell(col.last)}`);
    if (!name) {
      if ((row ?? []).some((c) => clean(c))) skipped++;
      continue;
    }
    students.push({
      name,
      className: cell(col.className),
      section: cell(col.section),
    });
  }
  if (!students.length)
    return { ok: false, error: "We didn't find any names in this file." };
  if (students.length > MAX_STUDENTS)
    return {
      ok: false,
      error: `This file has ${students.length} names. Please upload up to ${MAX_STUDENTS} at a time.`,
    };
  return { ok: true, students, skipped };
}

/** ALL CAPS or all lowercase becomes Title Case; mixed case stays as typed. */
export function certificateName(raw: string) {
  const name = printable(raw);
  if (name !== name.toUpperCase() && name !== name.toLowerCase()) return name;
  return name
    .toLowerCase()
    .replace(/(^|[\s.'’-])(\p{L})/gu, (_, gap, c) => gap + c.toUpperCase());
}

/** "5" + "B" -> "Class 5 B"; "Grade 5" and "Std 5" stay as typed. */
export function classLabel(s: Pick<Student, "className" | "section">) {
  const cls = printable(s.className);
  const section = printable(s.section);
  if (!cls) return section ? `Section ${section}` : "";
  const full = /^(class|std|grade)/i.test(cls)
    ? cls.charAt(0).toUpperCase() + cls.slice(1)
    : `Class ${cls}`;
  return section ? `${full} ${section}` : full;
}

const PRINTABLE = /^[\x20-\x7e\u00c0-\u00ff\u2018\u2019\u2013]$/;

/**
 * The certificate's fonts have English letters and common accents. Rarer
 * accents lose the accent (ā -> a); other scripts are dropped.
 */
export function printable(raw: string) {
  return clean(
    Array.from(clean(raw), (c) => {
      if (PRINTABLE.test(c)) return c;
      const plain = c.normalize("NFD").replace(/\p{M}/gu, "");
      return PRINTABLE.test(plain) ? plain : "";
    }).join(""),
  );
}

/** What must be fixed before a certificate can be made, if anything. */
export function studentProblem(s: Omit<Student, "id">) {
  const name = clean(s.name);
  if (!name) return "Add a name";
  if (/[^\p{Script=Latin}\p{Script=Common}\p{Script=Inherited}]/u.test(name))
    return "Please write this name in English letters";
  if (!/\p{L}/u.test(name)) return "This doesn't look like a name";
  if (name.length > NAME_MAX) return "This name is too long";
  if (
    /[^\p{Script=Latin}\p{Script=Common}\p{Script=Inherited}]/u.test(
      s.className + s.section,
    )
  )
    return "Please write the class in English letters";
  return undefined;
}

const ROMAN = "i ii iii iv v vi vii viii ix x xi xii".split(" ");
const EARLY = ["nursery", "lkg", "jrkg", "ukg", "srkg"];

/** Sorts 2 before 10, V before IX, and nursery before class 1. */
function classRank(className: string) {
  const c = className
    .toLowerCase()
    .replace(/^(class|std|grade)/, "")
    .replace(/[^a-z0-9]/g, "");
  if (EARLY.includes(c)) return EARLY.indexOf(c) - EARLY.length;
  if (ROMAN.includes(c)) return ROMAN.indexOf(c) + 1;
  const n = parseInt(c, 10);
  return Number.isNaN(n) ? 100 : n;
}

const compare = (a: string, b: string) =>
  a.localeCompare(b, "en", { numeric: true, sensitivity: "base" });

/** By class, then section, then name. */
export function sortStudents<T extends Omit<Student, "id">>(students: T[]) {
  return [...students].sort(
    (a, b) =>
      classRank(a.className) - classRank(b.className) ||
      compare(a.className, b.className) ||
      compare(a.section, b.section) ||
      compare(a.name, b.name),
  );
}

/** One group per class and section, in order, for separate PDFs. */
export function groupByClass<T extends Omit<Student, "id">>(students: T[]) {
  const groups = new Map<string, T[]>();
  for (const s of sortStudents(students)) {
    const label = classLabel(s) || "No class";
    groups.set(label, [...(groups.get(label) ?? []), s]);
  }
  return [...groups].map(([label, list]) => ({ label, students: list }));
}

/** Ids of students listed more than once (same name, class and section). */
export function repeatedIds(students: Student[]) {
  const seen = new Set<string>();
  const repeated = new Set<number>();
  for (const s of students) {
    const k = [s.name, s.className, s.section]
      .map((v) => clean(v).toLowerCase())
      .join("|");
    if (!clean(s.name)) continue;
    if (seen.has(k)) repeated.add(s.id);
    seen.add(k);
  }
  return repeated;
}
