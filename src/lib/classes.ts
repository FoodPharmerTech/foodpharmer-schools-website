/**
 * The classes a class day is for, and which class video they watch.
 * Shared by the browser and the server.
 */

export type Level = "junior" | "senior";

export const LEVELS: { level: Level; name: string; classes: number[] }[] = [
  { level: "junior", name: "Juniors", classes: [1, 2, 3, 4] },
  { level: "senior", name: "Seniors", classes: [5, 6, 7, 8, 9, 10, 11, 12] },
];

export const NO_CLASSES = "Please choose at least one class.";

export const isLevel = (v: unknown): v is Level =>
  v === "junior" || v === "senior";

/** Real classes only, each once, in order. */
export function cleanClasses(raw: unknown): number[] {
  if (!Array.isArray(raw)) return [];
  const all = LEVELS.flatMap((l) => l.classes);
  return all.filter((c) => raw.includes(c));
}

/**
 * The videos for a class day. Days booked before classes were asked for
 * have none, so both videos are offered.
 */
export function levelsFor(classes: number[]): Level[] {
  if (!classes.length) return LEVELS.map((l) => l.level);
  return LEVELS.filter((l) => l.classes.some((c) => classes.includes(c))).map(
    (l) => l.level,
  );
}

/** [5, 6, 7, 9] -> "Classes 5 to 7 and 9". */
export function formatClasses(classes: number[]) {
  const sorted = cleanClasses(classes);
  if (!sorted.length) return "";
  if (sorted.length === 1) return `Class ${sorted[0]}`;
  const parts: string[] = [];
  for (let i = 0; i < sorted.length; i++) {
    let j = i;
    while (sorted[j + 1] === sorted[j] + 1) j++;
    if (j - i >= 2) {
      parts.push(`${sorted[i]} to ${sorted[j]}`);
      i = j;
    } else parts.push(String(sorted[i]));
  }
  const last = parts.pop()!;
  return `Classes ${parts.length ? `${parts.join(", ")} and ` : ""}${last}`;
}

/** "Classes 5 and 6 · A and B": the classes, then the school's own note. */
export const classesAndLabel = (d: {
  classes: number[];
  label: string | null;
}) => [formatClasses(d.classes), d.label].filter(Boolean).join(" · ") || null;
