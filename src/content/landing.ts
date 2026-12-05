/**
 * Landing page copy, based on the pilot deck. Keep it short and plain:
 * teachers and parents read English as a second language.
 */

export const hero = {
  title: "Every child can learn to read a food label.",
  body: "A free one-hour class by Revant Himatsingka, the Label Man of India. Your teachers run it in class. We train them online first.",
  facts: [
    "Free for schools",
    "1 hour (2 periods)",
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

export const why = [
  {
    title: "It reaches home",
    body: "Children take the lesson home. Parents notice the change.",
  },
  {
    title: "Teachers enjoy it",
    body: "It's a practical way to teach health, consumer rights and social impact.",
  },
  {
    title: "Kids remember it",
    body: "They learn to read labels and make better food choices on their own.",
  },
];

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

// Placeholder ideas until the team adds real recipes (PRD Q4).
export const recipeTeasers = [
  { title: "Vegetable besan chilla", time: "20 min", kind: "daily" },
  { title: "Sprouts chaat cup", time: "10 min", kind: "daily" },
  { title: "Ragi banana pancakes", time: "25 min", kind: "daily" },
] as const;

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

/** Names sugar hides behind on Indian ingredient lists. */
export const sugarNames = [
  "Sugar",
  "Invert syrup",
  "Maltodextrin",
  "Liquid glucose",
  "Dextrose",
  "Fructose",
  "Corn syrup",
  "Jaggery",
  "Honey",
  "Malt extract",
  "Sucrose",
  "Fruit juice concentrate",
  "Glucose syrup",
  "Cane sugar",
  "Maltose",
  "Brown sugar",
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

/** Approximate sugar per serving. 1 teaspoon = 4 g. Varies by brand. */
export const sugarItems = [
  { name: "Cold drink", serving: "300 ml can", grams: 32 },
  { name: "Mango fruit drink", serving: "250 ml pack", grams: 34 },
  { name: "Chocolate milk", serving: "200 ml pack", grams: 22 },
  { name: "Cream biscuits", serving: "6 biscuits", grams: 19 },
  { name: "Chocolate cereal", serving: "1 bowl, 30 g", grams: 10 },
  { name: "Plain chaas", serving: "1 glass", grams: 0 },
];

/** Food Pharmer's Better for You checks for a packet of biscuits. */
export const packetChecks = [
  "No maida",
  "Under 20 g added sugar per 100 g",
  "At least 5 g fibre per 100 g",
  "No artificial flavours",
];
