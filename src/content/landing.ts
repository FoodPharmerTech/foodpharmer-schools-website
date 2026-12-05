/**
 * Landing page copy, taken from the "Food Pharmer – Health in Schools"
 * pilot deck. Edit text here; the page layout reads from this file.
 */

export const hero = {
  eyebrow: "An introduction for schools",
  pitch:
    "that teaches every child to read a food label, run by your own educators.",
  chips: ["Free for schools", "1 hour · 2 periods", "Student certificates"],
};

export const about = {
  bullets: [
    "Left Corporate America to make every Indian health-literate",
    "Forced several MNCs to improve their products after fighting legal battles",
    "Launched India's 2nd largest consumer awareness movement (Label Padhega India)",
    "Conferred an Honorary Doctorate for his contribution to a healthier India",
  ],
  stats: [
    { value: "7M", label: "Total followers" },
    { value: "100M", label: "Average monthly views" },
    { value: "500+", label: "Health literacy talks" },
  ],
} as const;

export const why = {
  intro:
    "Food Pharmer runs this programme to put health literacy inside schools at scale, in a way that:",
  points: [
    {
      title: "It reaches home",
      body: "The child carries the lesson home and the parent notices a change.",
    },
    {
      title: "Educators love it",
      body: "The passionate educator is empowered to teach students about consumer movements, social impact and health in a practical way.",
    },
    {
      title: "Kids are captivated and learn",
      body: "Children enjoy the class, learn to read and understand labels, and make more conscious choices about the food they consume.",
    },
  ],
};

export const classDetails = {
  intro:
    "A 30-minute class taught by Revant on video and facilitated by a school educator, followed by 30 minutes of activities conducted by the school educator.",
  split: [
    {
      value: "30 min",
      label: "Video class by Revant, facilitated by your educator",
    },
    { value: "30 min", label: "Activities conducted by your educator" },
  ],
  training: {
    title: "1-hour live online educator training.",
    body: "We run a short live online session for the educators you select, so they can facilitate the recorded class and the in-person activities with confidence.",
  },
  topics: [
    {
      title: "Reading a food label",
      body: "The skill at the heart of the class.",
    },
    {
      title: "The marketing game",
      body: "How to identify misleading marketing.",
    },
    {
      title: "Understanding ingredients",
      body: "Daily foods, sometimes foods and avoid foods.",
    },
    {
      title: "Creative activities",
      body: "Engaging activities that drive the impact home.",
    },
  ],
};

export const steps = [
  {
    title: "Sign up",
    body: "Create your account with your name, school and email.",
  },
  {
    title: "Register your school",
    body: "Tell us about your school and the educators who will teach.",
  },
  {
    title: "Train on Google Meet",
    body: "Pick a time for the 1-hour live training. We send the Meet link.",
  },
  {
    title: "Run the class",
    body: "On class day, play Revant's video class and run the activities.",
  },
  {
    title: "Certificates & parents",
    body: "Print Label Aware certificates and share the parent QR poster.",
  },
];

export const principles = [
  {
    title: "Awareness, not selling",
    body: "The class may show real packets to teach the trick. No direct or indirect promotion is ever done.",
  },
  {
    title: "No charge to the school",
    body: "Free for the school, in any direct or indirect way.",
  },
  {
    title: "Revant teaches, educators lead",
    body: "Revant teaches through the recorded video and the school educator facilitates every activity.",
  },
  {
    title: "Live online educator training",
    body: "Educator activity trainings happen as a live online session, so no one has to travel.",
  },
  {
    title: "Simple, secure video access",
    body: "Class videos play through this portal, using a special sign-in we give each educator. An offline copy is given on special request.",
  },
];

export const benefits = [
  {
    title: "Empowering every student with a skill for life",
    body: "Students take home certificates issued by Food Pharmer for being Label Aware. Reading a label is a skill they will use every time they pick up a packet, at the canteen, at a shop or at home.",
  },
  {
    title: "Appreciation from parents",
    body: "Every child goes home with a family mission and a note for parents. Parents see their child checking labels and swapping sugary snacks, and they credit the school for the change.",
  },
  {
    title: "Shareable videos edited by the Food Pharmer team",
    body: "Give us the photos and videos taken on the day of the event, and we will give you a shareable video to post in parent communities and on social media, with a special thank-you message from us at Food Pharmer.",
  },
  {
    title: "Recognition as an early adopter school",
    body: "The Food Pharmer health movement in schools is just starting. We plan to launch several initiatives to take schools from Label Aware (Level 1) to Health Pro (Level 4). As a pilot school, you get the first call for every initiative as we build it.",
  },
  {
    title: "A seat at the policy table",
    body: "We work with regulators and policymakers on food labelling and school food. Pilot schools are invited into these conversations, so what you see in your classrooms and canteen helps shape the rules.",
  },
];

// Placeholder teaser cards until the team adds real recipes (PRD Q4).
export const recipeTeasers = [
  {
    title: "Vegetable besan chilla",
    tag: "Tiffin",
    time: "20 min",
    note: "Protein-rich, no maida",
  },
  {
    title: "Sprouts chaat cup",
    tag: "Snack",
    time: "10 min",
    note: "Crunchy, zero added sugar",
  },
  {
    title: "Ragi banana pancakes",
    tag: "Tiffin",
    time: "25 min",
    note: "Sweetened only by fruit",
  },
];

export const faqs = [
  {
    q: "Is it really free?",
    a: "Yes. The programme is free for the school in every direct and indirect way, and there is no promotion of any brand.",
  },
  {
    q: "How long is the class?",
    a: "One hour, or two periods: a 30-minute video class by Revant, then 30 minutes of activities led by your educator.",
  },
  {
    q: "Who teaches the class?",
    a: "Revant teaches through the recorded video. Your own educator facilitates the class and runs the activities.",
  },
  {
    q: "How are our educators trained?",
    a: "Through a 1-hour live online session on Google Meet. You suggest times, our team confirms one, and the Meet link appears on your dashboard.",
  },
  {
    q: "How do we play the video in class?",
    a: "Log in to this portal on your class day and press play, on a laptop, projector or smart board. An offline copy is available on special request.",
  },
  {
    q: "What do students and parents get?",
    a: "Every student gets a Label Aware certificate. Parents get a QR code, through posters and homework, to watch what their child learnt.",
  },
];
