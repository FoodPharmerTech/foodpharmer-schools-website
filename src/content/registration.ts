/**
 * Options for sign-up and school registration. The school questions follow
 * Food Pharmer's Tally form (PRD §5.3).
 */

export type Option = { value: string; label: string };

export const staffRoles: Option[] = [
  { value: "principal", label: "Principal" },
  { value: "vice-principal", label: "Vice Principal" },
  { value: "coordinator", label: "Coordinator" },
  { value: "teacher", label: "Teacher" },
  { value: "director", label: "Director or trustee" },
  { value: "admin-staff", label: "Admin staff" },
  { value: "other", label: "Other" },
];

export const boards: Option[] = [
  { value: "cbse", label: "CBSE" },
  { value: "icse", label: "ICSE / ISC" },
  { value: "state", label: "State board" },
  { value: "cambridge", label: "Cambridge" },
  { value: "other", label: "Other" },
];

export const languageMediums: Option[] = [
  { value: "english", label: "English" },
  { value: "hindi", label: "Hindi" },
  { value: "regional", label: "Regional language" },
];

export const participatingClasses: Option[] = [
  { value: "1-5", label: "Classes 1 to 5" },
  { value: "6-8", label: "Classes 6 to 8" },
  { value: "9-10", label: "Classes 9 to 10" },
  { value: "11-12", label: "Classes 11 to 12" },
  { value: "not-sure", label: "Not sure yet" },
];

export const indianStates = [
  "Andaman and Nicobar Islands",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
] as const;

export type ListedSchool = {
  id: string;
  name: string;
  city: string;
  state: string;
  pincode: string;
};

/**
 * PLACEHOLDER: made-up schools so the search can be tried before the
 * database is wired up. Replaced by a Supabase query in the backend step.
 */
export const sampleSchools: ListedSchool[] = [
  {
    id: "s1",
    name: "Sunrise Public School",
    city: "Mumbai",
    state: "Maharashtra",
    pincode: "400058",
  },
  {
    id: "s2",
    name: "Green Valley High School",
    city: "Pune",
    state: "Maharashtra",
    pincode: "411038",
  },
  {
    id: "s3",
    name: "Little Lotus Vidyalaya",
    city: "Jaipur",
    state: "Rajasthan",
    pincode: "302017",
  },
  {
    id: "s4",
    name: "Riverside International School",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560066",
  },
  {
    id: "s5",
    name: "Shanti Niketan Convent School",
    city: "Lucknow",
    state: "Uttar Pradesh",
    pincode: "226010",
  },
  {
    id: "s6",
    name: "Sunrise English Medium School",
    city: "Nagpur",
    state: "Maharashtra",
    pincode: "440010",
  },
  {
    id: "s7",
    name: "Modern Model School, Sector 21",
    city: "Gurugram",
    state: "Haryana",
    pincode: "122016",
  },
];

/** Lower-case, drop punctuation and filler words, for loose name matching. */
function nameTokens(name: string) {
  const filler = new Set(["school", "the", "of", "and", "sector", "sec"]);
  return name
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ")
    .split(/\s+/)
    .filter((w) => w && !filler.has(w));
}

/** How alike two school names are, from 0 (nothing shared) to 1. */
export function nameSimilarity(a: string, b: string) {
  const ta = new Set(nameTokens(a));
  const tb = new Set(nameTokens(b));
  if (!ta.size || !tb.size) return 0;
  let shared = 0;
  for (const t of ta) if (tb.has(t)) shared++;
  return shared / Math.min(ta.size, tb.size);
}
