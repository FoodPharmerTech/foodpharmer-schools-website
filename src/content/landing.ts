/**
 * Landing page copy, based on the pilot deck. Keep it short and plain:
 * teachers and parents read English as a second language.
 */

export const hero = {
  eyebrow: "A food-label programme for Indian schools",
  title: "Every child can learn to read a food label.",
  body: "A 30-minute video class by Revant Himatsingka, the Label Man of India, followed by 30 minutes of activities led by your teachers. We train your teachers online beforehand.",
  facts: [
    "Online teacher training",
    "30-min video + 30-min activities",
    "Certificate for every student",
  ],
};

/**
 * Sample label for the hero demo. Illustrative only, not a real product.
 * Ingredients are listed by weight, so the first three (`top`) make up most
 * of the packet: that is what the demo circles.
 */
export const sampleLabel = {
  product: "Chocolate cream biscuits",
  question: "What is this chocolate biscuit mostly made of?",
  options: ["Chocolate", "Maida", "Milk"],
  answer: "Maida",
  nutrition: [
    { name: "Energy", value: "490 kcal" },
    { name: "Total sugars", value: "32 g" },
    { name: "Protein", value: "6 g" },
  ],
  ingredients: [
    { text: "Refined wheat flour (maida)", top: true },
    { text: "Sugar", top: true },
    { text: "Palm oil", top: true },
    { text: "Invert syrup" },
    { text: "Cocoa solids" },
    { text: "Maltodextrin" },
    { text: "Milk solids" },
    { text: "Liquid glucose" },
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
    "Started Label Padhega India and the Sugar Board movement.",
    "Received an honorary doctorate for his work on public health.",
  ],
};

export const theClass = {
  timeline: [
    {
      minutes: "First 30 minutes",
      title: "Video class by Revant",
      body: "Revant shows students how to read a food label and how packets trick us. Your teacher plays it in class and keeps the room with him.",
    },
    {
      minutes: "Next 30 minutes",
      title: "Activities",
      body: "Students put the video into practice. They read real food packets and spot the marketing tricks. Your teacher runs it with our simple step-by-step notes.",
    },
  ],
  inside: [
    { name: "Reading a food label", note: "The core skill" },
    { name: "The marketing game", note: "Spotting tricks on the packet" },
    {
      name: "Hands-on activities",
      note: "Reading real packets in class, so the skill sticks",
    },
  ],
  foodCode: [
    {
      kind: "regular",
      title: "Eat regularly",
      body: "Fine to eat every day, like fruit, dal or curd.",
    },
    {
      kind: "limited",
      title: "Keep in limit",
      body: "Only once in a while, in small amounts, like chips or cold drinks.",
    },
  ],
  trainingShort:
    "Before class day, your teachers join a 1-hour online training with our team. We show them how to play the video and run each activity.",
  training:
    "Before class day, your teachers join a 1-hour live training on Google Meet with the Food Pharmer team. We walk through the video, show them how to run each activity and answer their questions. No travel, and nothing to prepare.",
} as const;

export const steps = [
  { title: "Sign up", body: "Create an account for your school." },
  { title: "Register", body: "Tell us about your school and your teachers." },
  { title: "Train", body: "Pick a time for the 1-hour Google Meet training." },
  {
    title: "Run the class",
    body: "Play the video on class day and do the activities.",
  },
  {
    title: "Take it home",
    body: "Students get certificates and a take-home mission to do with their parents.",
  },
];

export const promises = [
  "We never sell or promote any product.",
  "There is no cost to your school.",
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
    body: "Kids take home a family mission. Parents see them swap highly processed foods for better choices.",
  },
  {
    title: "A video of your day",
    body: "Send us your photos and clips. We edit a video you can share with parents.",
  },
];

export const faqs = [
  {
    q: "Why are we doing this?",
    a: "Revant started Food Pharmer because he kept seeing how easily all of us get fooled by what\u2019s written on the front of a packet: \u201c100% real\u201d, \u201cfresh\u201d, \u201cmade with real fruit\u201d. Children are the most targeted of all. This class teaches them the tricks companies use, and how to read the label instead, so it becomes a habit from an early age. It\u2019s a skill a school can give a child for life.",
  },
  {
    q: "Is there any cost?",
    a: "No. There is no cost to your school, and no brand is ever promoted.",
  },
  {
    q: "How long is the class?",
    phoneHidden: true,
    a: "One hour, or two periods: a 30-minute video by Revant, then 30 minutes of hands-on activities where students read real food packets.",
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
    phoneHidden: true,
    a: "Their child brings home a take-home mission to do together. It has a QR code parents scan to watch the video and see what their child learned.",
  },
];

export type FoodKind = "regular" | "limited";

/** The food-code game. Teaching examples, not product ratings. */
export const foodCodeGame: { food: string; answer: FoodKind; why: string }[] = [
  {
    food: "A banana",
    answer: "regular",
    why: "Whole fruit. Its natural sugar comes with fibre.",
  },
  {
    food: "A cold drink",
    answer: "limited",
    why: "One can has about 8 teaspoons of sugar and nothing else.",
  },
  {
    food: "Roasted chana",
    answer: "regular",
    why: "Protein and fibre that keeps kids full.",
  },
  {
    food: "Cream biscuits",
    answer: "limited",
    why: "Maida, palm oil and four kinds of sugar on one label.",
  },
  {
    food: "Instant noodles",
    answer: "limited",
    why: "Made from maida and very high in salt.",
  },
  {
    food: "Home-made poha",
    answer: "regular",
    why: "Simple ingredients you can read without a label.",
  },
  {
    food: "Packaged fruit juice",
    answer: "limited",
    why: "\u201cReal fruit\u201d on the box, but mostly sugar water inside.",
  },
  {
    food: "Plain curd",
    answer: "regular",
    why: "Protein and calcium, with no added sugar. Flavoured yoghurt is a different story.",
  },
];
