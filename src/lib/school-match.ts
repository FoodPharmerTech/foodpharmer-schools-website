import { type City, citiesIn } from "@/content/cities";
import { type ListedSchool, nameSimilarity } from "@/content/registration";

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

/** Schools that match a search; works while the city is half typed. */
export function searchSchools(
  list: ListedSchool[],
  q: { name: string; state: string; city: string },
) {
  const name = q.name.trim().toLowerCase();
  if (name.length < 2 || !q.state || !norm(q.city)) return [];
  const offered = new Set(
    suggestCities(q.state, q.city, 50).map((c) => c.name),
  );
  const inCity = (s: ListedSchool) =>
    sameCity(q.state, s.city, q.city) ||
    offered.has(listedCity(q.state, s.city) ?? "");
  return list
    .filter((s) => s.state === q.state && inCity(s))
    .map((s) => ({
      school: s,
      score: s.name.toLowerCase().includes(name)
        ? 1
        : nameSimilarity(s.name, q.name),
    }))
    .filter((r) => r.score >= 0.5)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map((r) => r.school);
}

/**
 * Registered schools that may be the one being registered: a similar name
 * plus either the same PIN code or the same city and state. Only used to
 * ask "is it one of these?", never to block.
 */
export function findSimilarSchools(
  list: ListedSchool[],
  v: { schoolName: string; city: string; state: string; pincode: string },
) {
  return list.filter((s) => {
    const alike = nameSimilarity(s.name, v.schoolName);
    if (s.pincode === v.pincode) return alike >= 0.5;
    return (
      s.state === v.state && sameCity(v.state, s.city, v.city) && alike >= 0.6
    );
  });
}
