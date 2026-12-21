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
  area: string;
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
    area: "Andheri West",
    city: "Mumbai",
    state: "Maharashtra",
    pincode: "400058",
  },
  {
    id: "s2",
    name: "Green Valley High School",
    area: "Kothrud",
    city: "Pune",
    state: "Maharashtra",
    pincode: "411038",
  },
  {
    id: "s3",
    name: "Little Lotus Vidyalaya",
    area: "Malviya Nagar",
    city: "Jaipur",
    state: "Rajasthan",
    pincode: "302017",
  },
  {
    id: "s4",
    name: "Riverside International School",
    area: "Whitefield",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560066",
  },
  {
    id: "s5",
    name: "Shanti Niketan Convent School",
    area: "Gomti Nagar",
    city: "Lucknow",
    state: "Uttar Pradesh",
    pincode: "226010",
  },
  {
    id: "s6",
    name: "Sunrise English Medium School",
    area: "Dharampeth",
    city: "Nagpur",
    state: "Maharashtra",
    pincode: "440010",
  },
  {
    id: "s7",
    name: "Modern Model School, Sector 21",
    area: "Sector 21",
    city: "Gurugram",
    state: "Haryana",
    pincode: "122016",
  },
  {
    id: "s8",
    name: "Bright Future Public School",
    area: "Hadapsar",
    city: "Pune",
    state: "Maharashtra",
    pincode: "411028",
  },
  {
    id: "s9",
    name: "Bright Future Public School",
    area: "Baner",
    city: "Pune",
    state: "Maharashtra",
    pincode: "411045",
  },
];
