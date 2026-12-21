import { type City, citiesIn } from "@/content/cities";
import type { ListedSchool } from "@/content/registration";
import { isPincode } from "@/lib/validate";

/** Lower-case letters and digits only: "New  Delhi." becomes "newdelhi". */
const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, "");

const namesOf = (c: City) => [c.name, ...c.aliases].map(norm);

/** Edit distance, counting two swapped neighbouring letters as one slip. */
function distance(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j ? 0 : i)),
  );
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(
        d[i - 1][j] + 1,
        d[i][j - 1] + 1,
        d[i - 1][j - 1] + cost,
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

/** A likely typo: one slip in a short name, two in a longer one. */
function looksLike(a: string, b: string) {
  const shorter = Math.min(a.length, b.length);
  if (shorter < 4) return a === b;
  return distance(a, b) <= (shorter >= 8 ? 2 : 1);
}

/** The listed name for a city typed in full ("Bangalore" → "Bengaluru"). */
export function listedCity(state: string, typed: string) {
  const q = norm(typed);
  if (!q) return undefined;
  const all = citiesIn(state);
  return (
    all.find((c) => norm(c.name) === q) ??
    all.find((c) => namesOf(c).includes(q))
  )?.name;
}

export type CitySuggestion = { name: string; alsoKnownAs?: string };

/** Cities to offer while someone types; typos only if nothing else fits. */
export function suggestCities(
  state: string,
  typed: string,
  limit = 6,
): CitySuggestion[] {
  const q = norm(typed);
  if (!q) return [];
  const find = (test: (name: string) => boolean) =>
    citiesIn(state).flatMap((c): CitySuggestion[] => {
      if (test(norm(c.name))) return [{ name: c.name }];
      const alias = c.aliases.find((a) => test(norm(a)));
      return alias ? [{ name: c.name, alsoKnownAs: alias }] : [];
    });
  const starts = find((n) => n.startsWith(q));
  if (starts.length) return starts.slice(0, limit);
  const contains = q.length >= 3 ? find((n) => n.includes(q)) : [];
  if (contains.length) return contains.slice(0, limit);
  const whole = find((n) => looksLike(n, q));
  if (whole.length) return whole.slice(0, limit);
  // A slip in a name that is still being typed ("Bangl…").
  return find((n) => looksLike(n.slice(0, q.length), q)).slice(0, limit);
}

/** Drops the city when the state changes to one it doesn't belong to. */
export function cityForState(city: string, from: string, to: string) {
  return listedCity(from, city) && !listedCity(to, city) ? "" : city;
}

/** Same place, allowing for old names and typing slips. */
export function sameCity(state: string, a: string, b: string) {
  const la = listedCity(state, a);
  const lb = listedCity(state, b);
  // Two different listed cities are never "a typo" (Bilaspur, Rampur…).
  if (la && lb) return la === lb;
  const formsOf = (listed: string | undefined, typed: string) => {
    const city = listed && citiesIn(state).find((c) => c.name === listed);
    return city ? namesOf(city) : [norm(typed)];
  };
  const fb = formsOf(lb, b);
  return formsOf(la, a).some((x) => fb.some((y) => looksLike(x, y)));
}

const filler = new Set(["school", "the", "of", "and", "sector", "sec"]);
/** Words too common to tell one school from another on their own. */
const common = new Set(
  "public high higher secondary senior primary international english medium model convent academy vidyalaya vidya mandir st saint sr jr dr shri sri new".split(
    " ",
  ),
);

/** "D.P.S." and "D P S" become "dps"; other punctuation splits words. */
function wordsOf(name: string) {
  const parts = name
    .toLowerCase()
    .replace(/['’]/g, "")
    .split(/[^\p{L}\p{M}\p{N}]+/u)
    .filter(Boolean);
  const words: string[] = [];
  let joining = false;
  for (const part of parts) {
    const single = /^[a-z]$/.test(part);
    if (single && joining) words[words.length - 1] += part;
    else words.push(part);
    joining = single;
  }
  return words;
}

/** Swaps initials for the words they stand for in the other name. */
function spellOut(words: string[], other: string[]) {
  const full = other.filter((w) => !["the", "of", "and"].includes(w));
  return words.flatMap((w) => {
    if (!/^[a-z]{2,6}$/.test(w) || common.has(w) || other.includes(w))
      return [w];
    for (let i = 0; i + w.length <= full.length; i++) {
      const run = full.slice(i, i + w.length);
      if (run.map((x) => x[0]).join("") === w) return run;
    }
    return [w];
  });
}

/** How alike two school names are, from 0 (nothing shared) to 1. */
export function nameSimilarity(a: string, b: string) {
  const wa = wordsOf(a);
  const wb = wordsOf(b);
  const keep = (words: string[]) =>
    new Set(words.filter((w) => !filler.has(w)));
  const ta = keep(spellOut(wa, wb));
  const tb = keep(spellOut(wb, wa));
  if (!ta.size || !tb.size) return 0;
  let shared = 0;
  for (const t of ta) if (tb.has(t)) shared++;
  return shared / Math.min(ta.size, tb.size);
}

/**
 * Same, but also compared without the areas, so "DPS Hadapsar" and "DPS
 * Baner" count as one name. Skipped if only common words would be left.
 */
function alikeWithoutArea(a: string, b: string, areas: (string | undefined)[]) {
  const drop = new Set(areas.flatMap((x) => wordsOf(x ?? "")));
  const strip = (name: string) => wordsOf(name).filter((w) => !drop.has(w));
  const sa = strip(a);
  const sb = strip(b);
  const telling = (words: string[]) =>
    words.some((w) => !common.has(w) && !filler.has(w));
  const plain = nameSimilarity(a, b);
  return telling(sa) && telling(sb)
    ? Math.max(plain, nameSimilarity(sa.join(" "), sb.join(" ")))
    : plain;
}

/**
 * How many of the words that set a school apart are shared, 0 to 1. Without
 * this, "Green Valley Vidya Mandir" looks like "Tagore Vidya Mandir". It is
 * 1 if either name has no such words, as there is nothing to compare.
 */
function tellingOverlap(a: string, b: string, areas: (string | undefined)[]) {
  const drop = new Set(areas.flatMap((x) => wordsOf(x ?? "")));
  const wa = wordsOf(a);
  const wb = wordsOf(b);
  const telling = (words: string[]) =>
    new Set(
      words.filter((w) => !common.has(w) && !filler.has(w) && !drop.has(w)),
    );
  const ta = telling(spellOut(wa, wb));
  const tb = telling(spellOut(wb, wa));
  if (!ta.size || !tb.size) return 1;
  // Spelling slips and split words ("Sunrize", "Sun Rise") still count.
  if (looksLike([...ta].join(""), [...tb].join(""))) return 1;
  const others = [...tb];
  const shared = [...ta].filter((w) =>
    others.some((o) => looksLike(w, o)),
  ).length;
  return shared / Math.min(ta.size, tb.size);
}

export type SchoolMatch = {
  school: ListedSchool;
  /**
   * same: similar name, nothing to say it is elsewhere.
   * branch: similar name, but a different PIN code.
   * here: at the PIN code (or in the city) searched, whatever its name.
   * nearby: at a PIN code close to the one searched.
   */
  kind: "same" | "branch" | "here" | "nearby";
};

/** "Hadapsar, Pune 411028" */
export function schoolPlace(s: {
  area?: string;
  city: string;
  pincode?: string;
}) {
  const area = s.area && norm(s.area) !== norm(s.city) ? `${s.area}, ` : "";
  return `${area}${s.city}${s.pincode ? ` ${s.pincode}` : ""}`;
}

/** Every registered school at a PIN code, whatever its name. */
export function schoolsAtPincode(
  list: ListedSchool[],
  pincode: string,
): SchoolMatch[] {
  if (!isPincode(pincode)) return [];
  return list
    .filter((s) => s.pincode === pincode)
    .map((school) => ({ school, kind: "here" }));
}

/** True if the names share a word that isn't in half of all school names. */
function shareTellingWord(a: string, b: string) {
  const wa = wordsOf(a);
  const wb = wordsOf(b);
  const other = new Set(spellOut(wb, wa));
  return spellOut(wa, wb).some(
    (w) => !common.has(w) && !filler.has(w) && other.has(w),
  );
}

/**
 * Does a school fit what has been typed so far? One letter means "starts
 * with"; after that every word typed must begin a word of the name or area
 * ("bri fut"), or be its initials ("bfps"), or the names must be alike.
 */
function fitsName(s: ListedSchool, typed: string) {
  const words = wordsOf(typed);
  const nameWords = wordsOf(s.name);
  if (!words.length) return true;
  if (words.length === 1 && words[0].length === 1)
    return nameWords[0]?.startsWith(words[0]) ?? false;
  const all = [...nameWords, ...wordsOf(s.area)];
  if (words.every((w) => all.some((x) => x.startsWith(w)))) return true;
  const initials = nameWords
    .filter((w) => !["the", "of", "and"].includes(w))
    .map((w) => w[0])
    .join("");
  if (words.length === 1 && initials.startsWith(words[0])) return true;
  return (
    alikeWithoutArea(s.name, typed, [s.area]) >= 0.5 &&
    shareTellingWord(s.name, typed)
  );
}

export type SchoolSearch = {
  /** What the list is based on. Null: not enough filled in to search yet. */
  by: "pincode" | "city" | null;
  matches: SchoolMatch[];
  /** The name fitted nothing, so every school in the place is listed. */
  nameMissed: boolean;
};

/**
 * Search for a school to join. The PIN code lists every school there and
 * nearby, plus the city if they corrected it; without a PIN code, the
 * state and city list every school in the city.
 * The name then narrows the list, and with a PIN code also adds similar
 * names elsewhere in the city, which may be other branches.
 */
export function searchSchools(
  list: ListedSchool[],
  q: {
    name: string;
    state: string;
    city: string;
    pincode: string;
    /** PIN codes close to `pincode`, nearest first. */
    nearby: string[];
    /** They changed the city the PIN code filled in: list that city too. */
    cityEdited?: boolean;
  },
): SchoolSearch {
  const byPincode = isPincode(q.pincode);
  const inCity = (s: ListedSchool) =>
    Boolean(q.state && norm(q.city)) &&
    s.state === q.state &&
    sameCity(q.state, s.city, q.city);
  // "Pu" is still on its way to "Pune", so wait for the whole name.
  const cityDone =
    Boolean(q.state) &&
    norm(q.city).length >= 3 &&
    (Boolean(listedCity(q.state, q.city)) ||
      list.some((s) => inCity(s)) ||
      suggestCities(q.state, q.city).length === 0);
  if (!byPincode && !cityDone)
    return { by: null, matches: [], nameMissed: false };

  const typed = norm(q.name);
  const startsWithTyped = (s: ListedSchool) =>
    Number(Boolean(typed) && norm(s.name).startsWith(typed));
  const byName = (a: ListedSchool, b: ListedSchool) =>
    startsWithTyped(b) - startsWithTyped(a) || a.name.localeCompare(b.name);

  let local: SchoolMatch[];
  if (byPincode) {
    const rank = new Map([q.pincode, ...q.nearby].map((p, i) => [p, i]));
    const near = list
      .filter((s) => rank.has(s.pincode))
      .sort(
        (a, b) =>
          (rank.get(a.pincode) ?? 0) - (rank.get(b.pincode) ?? 0) ||
          byName(a, b),
      )
      .map((school): SchoolMatch => ({
        school,
        kind: school.pincode === q.pincode ? "here" : "nearby",
      }));
    const inEditedCity = q.cityEdited
      ? list
          .filter((s) => !rank.has(s.pincode) && inCity(s))
          .sort(byName)
          .map((school): SchoolMatch => ({ school, kind: "branch" }))
      : [];
    local = [
      ...near.filter((m) => m.kind === "here"),
      ...inEditedCity,
      ...near.filter((m) => m.kind === "nearby"),
    ];
  } else {
    local = list
      .filter(inCity)
      .sort(byName)
      .map((school) => ({ school, kind: "here" }));
  }

  const by = byPincode ? "pincode" : "city";
  if (!typed) return { by, matches: local, nameMissed: false };

  const isLocal = new Set(local.map((m) => m.school.id));
  const elsewhere: SchoolMatch[] =
    byPincode && typed.length >= 3
      ? list
          .filter((s) => !isLocal.has(s.id) && inCity(s) && fitsName(s, q.name))
          .sort(byName)
          .map((school) => ({ school, kind: "branch" }))
      : [];
  const matches = [
    ...local.filter((m) => fitsName(m.school, q.name)),
    ...elsewhere,
  ];
  return matches.length
    ? { by, matches, nameMissed: false }
    : { by, matches: local, nameMissed: local.length > 0 };
}

/**
 * Registered schools that may be the one being registered: a similar name
 * plus either the same PIN code or the same city and state. Only used to
 * ask "is it one of these?", never to block.
 */
export function findSimilarSchools(
  list: ListedSchool[],
  v: {
    schoolName: string;
    area: string;
    city: string;
    state: string;
    pincode: string;
  },
): SchoolMatch[] {
  const matches = list.flatMap((school): SchoolMatch[] => {
    const alike = alikeWithoutArea(school.name, v.schoolName, [
      school.area,
      v.area,
    ]);
    const areas = [school.area, v.area];
    if (tellingOverlap(school.name, v.schoolName, areas) < 0.5) return [];
    if (school.pincode === v.pincode)
      return alike >= 0.5 ? [{ school, kind: "same" }] : [];
    return school.state === v.state &&
      sameCity(v.state, school.city, v.city) &&
      alike >= 0.6
      ? [{ school, kind: "branch" }]
      : [];
  });
  return matches.sort(
    (a, b) => Number(a.kind === "branch") - Number(b.kind === "branch"),
  );
}
