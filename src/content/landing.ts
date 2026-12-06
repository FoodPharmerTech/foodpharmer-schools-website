/**
 * Landing page copy, based on the pilot deck. Keep it short and plain:
 * teachers and parents read English as a second language.
 */

export const hero = {
  eyebrow: "A free pilot programme for Indian schools",
  title: "Every child can learn to read a food label.",
  body: "A 30-minute video class by Revant Himatsingka, the Label Man of India, followed by 30 minutes of activities led by your teachers. We train your teachers online beforehand.",
  facts: [
    "Free for schools",
    "30-min video + 30-min activities",
    "Certificate for every student",
  ],
};

/** Sample label for the hero demo. Illustrative only, not a real product. */
export const sampleLabel = {
  product: "Chocolate cream biscuits",
  nutrition: [
    { name: "Energy", value: "490 kcal" },
    { name: "Total sugars", value: "32 g", sugar: true },
    { name: "Protein", value: "6 g" },
  ],
  ingredients: [
    { text: "Refined wheat flour (maida)" },
    { text: "Sugar", sugar: true },
    { text: "Palm oil" },
    { text: "Invert syrup", sugar: true },
    { text: "Cocoa solids" },
    { text: "Maltodextrin", sugar: true },
    { text: "Milk solids" },
    { text: "Liquid glucose", sugar: true },
    { text: "Salt" },
    { text: "Emulsifier (322)" },
  ],
};

/** Reach of Food Pharmer, from the pilot deck. */
export const stats = [
  { value: 7, suffix: "M", label: "people follow Food Pharmer" },
  { value: 100, suffix: "M", label: "views every month" },
  { value: 500, suffix: "+", label: "talks and school sessions" },
  { value: 0, prefix: "₹", label: "cost to your school" },
];

export const revant = {
  facts: [
    "Left a corporate job in the US to make every Indian health-literate.",
    "Took big food brands to court, and got products changed.",
    "Started Label Padhega India, now followed by 7 million people.",
    "Received an honorary doctorate for his work on public health.",
  ],
};

export const theClass = {
  timeline: [
    {
      minutes: "First 30 minutes",
      title: "Video class by Revant",
      body: "Played in your classroom. Your teacher guides the room.",
    },
    {
      minutes: "Next 30 minutes",
      title: "Activities",
      body: "Run by your teacher, so the lesson sticks.",
    },
  ],
  inside: [
    { name: "Reading a food label", note: "The core skill" },
    { name: "The marketing game", note: "Spotting tricks on the packet" },
    { name: "Understanding ingredients", note: "Daily, sometimes, avoid" },
    { name: "Creative activities", note: "Make it stick" },
  ],
  foodCode: [
    { kind: "daily", title: "Daily foods", body: "Good to eat every day." },
    {
      kind: "sometimes",
      title: "Sometimes foods",
      body: "Fine once in a while.",
    },
    { kind: "avoid", title: "Avoid foods", body: "Best left on the shelf." },
  ],
  training:
    "Before class, your teachers join a 1-hour live training on Google Meet. No travel needed.",
} as const;

export const steps = [
  { title: "Sign up", body: "Create an account for your school." },
  { title: "Register", body: "Tell us about your school and your teachers." },
  { title: "Train", body: "Pick a time for the 1-hour Google Meet training." },
  {
    title: "Run the class",
    body: "Play the video on class day and do the activities.",
  },
  { title: "Share", body: "Print certificates. Send the parent QR code home." },
];

export const promises = [
  "We never sell or promote any product.",
  "It's free for your school. No hidden costs.",
  "Revant teaches on video. Your teachers lead the room.",
  "Teacher training is online. No one travels.",
  "Videos play safely on this website. Offline copy on request.",
];

export const benefits = [
  {
    title: "A skill for life",
    body: "Every student gets a Label Aware certificate from Food Pharmer.",
  },
  {
    title: "Parents notice",
    body: "Kids take home a family mission. Parents see them swap sugary snacks.",
  },
  {
    title: "A video of your day",
    body: "Send us your photos and clips. We edit a video you can share with parents.",
  },
  {
    title: "First in line",
    body: "Pilot schools get first access as we build Levels 2 to 4.",
  },
  {
    title: "A say in policy",
    body: "We bring pilot schools into talks with regulators on labels and school food.",
  },
];

export const faqs = [
  {
    q: "Is it really free?",
    a: "Yes. There is no cost to your school, and no brand is ever promoted.",
  },
  {
    q: "How long is the class?",
    a: "One hour, or two periods: a 30-minute video by Revant, then 30 minutes of activities.",
  },
  {
    q: "Who teaches it?",
    a: "Revant teaches on video. One of your teachers guides the class and runs the activities.",
  },
  {
    q: "How are teachers trained?",
    a: "In a 1-hour live session on Google Meet. You suggest times, we confirm one, and the link shows up in your account.",
  },
  {
    q: "How do we play the video?",
    a: "Log in on class day and press play. It works on a laptop, projector or smart board.",
  },
  {
    q: "What do parents get?",
    a: "A QR code on a poster and in homework. They scan it to watch what their child learned.",
  },
];

export type FoodKind = "daily" | "sometimes" | "avoid";

/** The food-code game. Teaching examples, not product ratings. */
export const foodCodeGame: { food: string; answer: FoodKind; why: string }[] = [
  {
    food: "A banana",
    answer: "daily",
    why: "Whole fruit. Its natural sugar comes with fibre.",
  },
  {
    food: "A cold drink",
    answer: "avoid",
    why: "One can has about 8 teaspoons of sugar and nothing else.",
  },
  {
    food: "Roasted chana",
    answer: "daily",
    why: "Protein and fibre that keeps kids full.",
  },
  {
    food: "Cream biscuits",
    answer: "avoid",
    why: "Maida, palm oil and four kinds of sugar, as you saw above.",
  },
  {
    food: "Instant noodles",
    answer: "sometimes",
    why: "Made from maida and high in salt. Fine once in a while.",
  },
  {
    food: "Home-made poha",
    answer: "daily",
    why: "Simple ingredients you can read without a label.",
  },
  {
    food: "Packaged fruit juice",
    answer: "avoid",
    why: "\u201cReal fruit\u201d on the box, but mostly sugar water inside.",
  },
  {
    food: "Jalebi at a festival",
    answer: "sometimes",
    why: "A treat for special days, not for the tiffin.",
  },
];
