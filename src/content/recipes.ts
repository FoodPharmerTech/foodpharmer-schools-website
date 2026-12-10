/**
 * Launch recipes for the tiffin page (PRD §5.7). Written for this site in
 * simple English. Photos are free-licence images from Unsplash
 * (unsplash.com/license) until Food Pharmer shares its own; later the team
 * manages recipes from the admin panel and this file goes away.
 */

export type Diet = "veg" | "vegan" | "jain";
export type Meal = "tiffin" | "snack";

export type Recipe = {
  slug: string;
  title: string;
  summary: string;
  /** Unsplash photo id, e.g. "1789991184412-c29c9dfa2b39". */
  photo: string;
  photoAlt: string;
  minutes: number;
  serves: number;
  meal: Meal;
  diet: Diet[];
  ingredients: string[];
  steps: string[];
  /** Why it's a label-smart choice. */
  tip: string;
  /** "Swap this for that". */
  swap: { from: string; to: string };
};

/** Source URL for next/image. Must match images.remotePatterns. */
export function recipePhoto(id: string) {
  return `https://images.unsplash.com/photo-${id}?w=1600&q=80&auto=format&fit=crop`;
}

export const recipes: Recipe[] = [
  {
    slug: "ragi-banana-pancakes",
    title: "Ragi banana pancakes",
    summary:
      "Soft millet pancakes sweetened only with ripe banana. No sugar added.",
    photo: "1597249637214-a85d31f434d6",
    photoAlt: "A stack of pancakes topped with banana slices",
    minutes: 20,
    serves: 2,
    meal: "tiffin",
    diet: ["veg"],
    ingredients: [
      "½ cup ragi (nachni) flour",
      "¼ cup whole-wheat atta",
      "1 very ripe banana, mashed",
      "¾ cup milk",
      "¼ tsp baking soda, a pinch of salt",
      "A pinch of cardamom powder",
      "1 tsp ghee for the pan",
    ],
    steps: [
      "Mash the banana well in a bowl.",
      "Add ragi flour, atta, cardamom, salt and baking soda. Whisk in the milk to make a thick, pourable batter.",
      "Heat a tawa on low. Brush with a little ghee.",
      "Pour a small ladle of batter. Cook till bubbles appear, then flip and cook 1 more minute.",
      "Pack with a few slices of fruit or a spoon of peanut chutney.",
    ],
    tip: "Ragi has more calcium than almost any other grain. The ripe banana does the sweetening.",
    swap: {
      from: "Packaged pancake mix or chocolate spread",
      to: "Ragi pancakes sweetened by banana",
    },
  },
  {
    slug: "makhana-bhel",
    title: "Makhana bhel",
    summary:
      "Roasted fox nuts tossed with cucumber, tomato and peanuts. Crunchy, light and ready in 10 minutes.",
    photo: "1710421576768-ff985fa63b60",
    photoAlt: "A pile of roasted makhana (fox nuts)",
    minutes: 10,
    serves: 2,
    meal: "snack",
    diet: ["veg"],
    ingredients: [
      "2 cups makhana (fox nuts)",
      "1 tsp ghee",
      "2 tbsp roasted peanuts",
      "½ cucumber, 1 small tomato and 1 small onion, finely chopped",
      "½ tsp chaat masala, a pinch of salt",
      "Juice of ½ lemon, fresh coriander",
    ],
    steps: [
      "Roast the makhana in ghee on low heat for 5–6 minutes, till they crush easily.",
      "Let them cool so they stay crunchy.",
      "Mix in peanuts, cucumber, tomato and onion.",
      "Add chaat masala, salt, lemon and coriander just before eating.",
      "Pack the dry and wet parts separately if it's for short break.",
    ],
    tip: "Home-roasted makhana uses one spoon of ghee. Read a flavoured makhana packet: many add a lot of oil and salt.",
    swap: { from: "A packet of masala puffs", to: "Makhana bhel" },
  },
  {
    slug: "sweet-potato-tikki",
    title: "Sweet potato and peas tikki",
    summary:
      "Soft-inside, crisp-outside tikkis made on a tawa with one spoon of oil.",
    photo: "1692742247393-19c23ea5c503",
    photoAlt: "Golden sweet potato patties in a white dish",
    minutes: 25,
    serves: 3,
    meal: "tiffin",
    diet: ["veg", "vegan"],
    ingredients: [
      "2 medium sweet potatoes (shakarkandi), boiled and peeled",
      "½ cup green peas, boiled and lightly mashed",
      "3 tbsp poha, rinsed (to bind)",
      "½ tsp grated ginger, ½ tsp roasted jeera powder",
      "Salt, fresh coriander",
      "1 tbsp oil for the tawa",
    ],
    steps: [
      "Mash the sweet potato. Mix in peas, poha, ginger, jeera, salt and coriander.",
      "Shape into small flat tikkis.",
      "Cook on a hot tawa with a little oil, 3–4 minutes each side, till golden.",
      "Pack with green chutney or a box of curd.",
    ],
    tip: "Sweet potato gives fibre and vitamin A, and kids like its mild sweetness.",
    swap: {
      from: "Frozen aloo tikki or nuggets",
      to: "Home-made sweet potato tikki",
    },
  },
  {
    slug: "vegetable-dalia-upma",
    title: "Vegetable dalia upma",
    summary:
      "Broken wheat cooked with vegetables and peanuts. A whole-grain take on upma.",
    photo: "1630409349197-b733a524b24e",
    photoAlt: "A plate of vegetable upma with chopped carrot on the side",
    minutes: 20,
    serves: 2,
    meal: "tiffin",
    diet: ["veg", "vegan"],
    ingredients: [
      "½ cup dalia (broken wheat)",
      "1 cup chopped vegetables (carrot, beans, peas, capsicum)",
      "1 tbsp peanuts",
      "1 tsp mustard seeds, a few curry leaves",
      "Salt to taste, 2 tsp oil",
      "Lemon juice and coriander to finish",
    ],
    steps: [
      "Dry-roast the dalia in the pressure cooker for 2 minutes. Take it out.",
      "Heat oil. Add peanuts, mustard seeds and curry leaves.",
      "Add the vegetables and cook for 2 minutes.",
      "Add the dalia, salt and 1½ cups water. Pressure cook for 2 whistles.",
      "Fluff it up, add lemon and coriander, and pack warm.",
    ],
    tip: "Dalia is the whole wheat grain, so it has far more fibre than rava upma and keeps kids full longer.",
    swap: { from: "Instant upma cups", to: "Dalia upma with real vegetables" },
  },
  {
    slug: "hummus-veggie-roll",
    title: "Chana hummus veggie roll",
    summary:
      "An atta roti spread with home-made chickpea hummus and rolled with crunchy vegetables.",
    photo: "1626700051175-6818013e1d4f",
    photoAlt: "Two halves of a vegetable wrap filled with cabbage and herbs",
    minutes: 15,
    serves: 2,
    meal: "tiffin",
    diet: ["veg", "vegan"],
    ingredients: [
      "1 cup boiled kabuli chana",
      "1 tbsp roasted til (sesame) or peanuts, 1 small garlic clove",
      "Juice of ½ lemon, 1 tbsp oil, salt",
      "2 whole-wheat rotis",
      "Shredded cabbage, grated carrot and cucumber sticks",
    ],
    steps: [
      "Blend chana, til, garlic, lemon, oil and salt with a little water into a smooth hummus.",
      "Spread 2 tbsp hummus on each roti.",
      "Add the vegetables in a line down the middle.",
      "Roll tightly, wrap in butter paper and cut in half.",
      "Keep the extra hummus in the fridge for 3 days.",
    ],
    tip: "Chana and wheat together give good protein. Many packaged 'wheat' wraps are mostly maida, so check the label.",
    swap: {
      from: "Packaged maida wraps or frankies",
      to: "Atta roti hummus roll",
    },
  },
  {
    slug: "corn-rajma-chaat",
    title: "Corn and rajma chaat",
    summary:
      "Sweet corn and boiled rajma with crunchy vegetables and lemon. A bright, filling snack.",
    photo: "1609355109210-82d65e943fcc",
    photoAlt: "A blue bowl of corn and bean salad with chopped vegetables",
    minutes: 10,
    serves: 2,
    meal: "snack",
    diet: ["veg", "vegan"],
    ingredients: [
      "1 cup boiled sweet corn",
      "½ cup boiled rajma",
      "½ capsicum, 1 small tomato and 1 small onion, chopped",
      "½ tsp chaat masala, a pinch of salt",
      "Juice of ½ lemon, fresh coriander",
    ],
    steps: [
      "Put the corn and rajma in a bowl.",
      "Add capsicum, tomato and onion.",
      "Add chaat masala, salt, lemon and coriander. Mix well.",
      "Pack in a leak-proof box with a spoon.",
    ],
    tip: "Rajma gives protein and iron. The lemon's vitamin C helps the body absorb that iron.",
    swap: { from: "Butter-and-cheese corn cups", to: "Corn and rajma chaat" },
  },
  {
    slug: "date-nut-laddoo",
    title: "Date and nut laddoo",
    summary:
      "No-cook laddoos sweetened only with dates. A treat you can make in 15 minutes.",
    photo: "1766068581429-8499f1afdd50",
    photoAlt: "Date and nut bites on a tray next to a bowl of nuts",
    minutes: 15,
    serves: 10,
    meal: "snack",
    diet: ["veg", "vegan", "jain"],
    ingredients: [
      "1 cup soft seedless dates",
      "½ cup mixed nuts (almonds, cashews, walnuts)",
      "2 tbsp roasted til (sesame)",
      "2 tbsp desiccated coconut",
      "A pinch of cardamom powder",
    ],
    steps: [
      "Dry-roast the nuts for 3–4 minutes. Cool and chop them roughly.",
      "Blend the dates into a sticky paste.",
      "Mix in nuts, til and cardamom.",
      "Roll into small laddoos and coat in coconut.",
      "Keeps in a closed box for a week. One or two is enough for a tiffin.",
    ],
    tip: "No sugar or jaggery added: the dates do the sweetening. If your school doesn’t allow nuts, use roasted seeds instead.",
    swap: { from: "A chocolate bar", to: "Two date and nut laddoos" },
  },
  {
    slug: "moong-dal-dosa",
    title: "Moong dal dosa",
    summary: "A protein-rich dosa made from soaked green moong. No fermenting.",
    photo: "1694849789325-914b71ab4075",
    photoAlt: "A golden dosa with coconut chutney and sambar on a banana leaf",
    minutes: 25,
    serves: 3,
    meal: "tiffin",
    diet: ["veg", "vegan"],
    ingredients: [
      "1 cup whole green moong, soaked overnight",
      "1 inch ginger, 1 green chilli (optional)",
      "2 tbsp rice flour",
      "Salt to taste",
      "Oil for the pan",
    ],
    steps: [
      "Grind the soaked moong with ginger, chilli and a little water into a smooth batter.",
      "Mix in rice flour and salt.",
      "Spread a ladle of batter thin on a hot tawa. Drizzle a few drops of oil.",
      "Cook till crisp at the edges, then fold.",
      "Pack with coconut or peanut chutney.",
    ],
    tip: "Whole moong gives protein and fibre in every bite, with nothing to read on a label.",
    swap: { from: "Maida-based frozen parathas", to: "Moong dal dosa" },
  },
  {
    slug: "mini-vegetable-idli",
    title: "Mini vegetable idli",
    summary: "Steamed rava idlis with grated carrot and beans. No frying.",
    photo: "1589301760014-d929f3979dbc",
    photoAlt: "Soft white idlis on a banana leaf with green chutney",
    minutes: 30,
    serves: 3,
    meal: "tiffin",
    diet: ["veg"],
    ingredients: [
      "1 cup rava (sooji)",
      "1 cup curd",
      "½ cup grated carrot and finely chopped beans",
      "1 tsp mustard seeds, a few curry leaves",
      "½ tsp fruit salt (Eno) or baking soda",
      "Salt to taste, 1 tsp oil",
    ],
    steps: [
      "Mix rava, curd, salt and a little water into a thick batter. Rest for 15 minutes.",
      "Temper mustard seeds and curry leaves in oil. Add to the batter with the vegetables.",
      "Stir in the fruit salt just before steaming.",
      "Pour into greased mini idli moulds. Steam for 10–12 minutes.",
      "Cool for 5 minutes before packing with chutney.",
    ],
    tip: "Steamed, not fried. Curd adds protein and good bacteria.",
    swap: {
      from: "Packaged rava idli mix",
      to: "Rava, curd and real vegetables",
    },
  },
  {
    slug: "paneer-tikka-tiffin",
    title: "Paneer tikka tiffin",
    summary: "Pan-roasted paneer and vegetables with mint curd dip.",
    photo: "1781332146569-9c5093bc2ca5",
    photoAlt: "A plate of paneer pieces with vegetables, flatbread and dip",
    minutes: 25,
    serves: 2,
    meal: "tiffin",
    diet: ["veg"],
    ingredients: [
      "200 g paneer, cubed",
      "1 capsicum and 1 onion, cut in squares",
      "3 tbsp thick curd",
      "½ tsp each: chilli powder, garam masala, ginger-garlic paste",
      "Salt, lemon juice, 1 tsp oil",
    ],
    steps: [
      "Mix curd, spices, salt and lemon. Coat the paneer and vegetables.",
      "Rest for 10 minutes.",
      "Roast on a hot pan with a little oil, turning till lightly charred.",
      "Pack with a roti and a small box of mint curd.",
    ],
    tip: "Paneer is protein-rich and filling. Roasting needs far less oil than frying.",
    swap: { from: "Packaged cheese snacks", to: "Roasted paneer" },
  },
  {
    slug: "moong-sprouts-salad",
    title: "Moong sprouts salad",
    summary: "Crunchy sprouts with pomegranate, carrot and a pinch of masala.",
    photo: "1577110563838-e408b455c91d",
    photoAlt: "A bowl of fresh green moong sprouts",
    minutes: 10,
    serves: 2,
    meal: "snack",
    diet: ["veg", "vegan"],
    ingredients: [
      "1½ cups moong sprouts, lightly steamed",
      "½ cup pomegranate seeds",
      "1 small carrot, grated",
      "1 tbsp roasted peanuts",
      "Lemon juice, salt, chaat masala",
    ],
    steps: [
      "Steam the sprouts for 3–4 minutes so they are easy to digest.",
      "Cool them, then add pomegranate, carrot and peanuts.",
      "Season with salt, chaat masala and lemon.",
      "Mix and pack.",
    ],
    tip: "Sprouting makes moong easier to digest. Pomegranate adds colour kids like.",
    swap: { from: "Sweet cereal bars", to: "Sprouts with fruit" },
  },
  {
    slug: "whole-wheat-paratha",
    title: "Whole-wheat lachha paratha",
    summary: "Flaky layered paratha made with atta, not maida.",
    photo: "1630409351241-e90e7f5e434d",
    photoAlt: "A layered whole-wheat lachha paratha on a white plate",
    minutes: 30,
    serves: 3,
    meal: "tiffin",
    diet: ["veg"],
    ingredients: [
      "2 cups whole-wheat atta",
      "Salt, ½ tsp ajwain",
      "Water to knead",
      "2 tsp ghee for layering",
    ],
    steps: [
      "Knead atta, salt and ajwain into a soft dough. Rest for 15 minutes.",
      "Roll a ball thin. Brush with a little ghee and dust with atta.",
      "Pleat it like a fan, then roll the strip into a spiral.",
      "Flatten and roll out again. Cook on a hot tawa till both sides are golden.",
      "Pack with dal, sabzi or a bowl of curd.",
    ],
    tip: "Atta keeps the fibre that maida loses. Check the label: 'wheat flour' often means maida.",
    swap: { from: "Frozen maida parathas", to: "Home-made atta paratha" },
  },
];

export const dietLabels: Record<Diet, string> = {
  veg: "Vegetarian",
  vegan: "Vegan",
  jain: "Jain",
};

export const mealLabels: Record<Meal, string> = {
  tiffin: "Tiffin",
  snack: "Short-break snack",
};

export function getRecipe(slug: string) {
  return recipes.find((r) => r.slug === slug);
}
