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
    slug: "vegetable-poha",
    title: "Vegetable poha",
    summary: "Soft flattened rice with peas, peanuts and a squeeze of lemon.",
    photo: "1789991184412-c29c9dfa2b39",
    photoAlt: "A steel plate of yellow poha with peanuts and lemon wedges",
    minutes: 20,
    serves: 2,
    meal: "tiffin",
    diet: ["veg", "vegan"],
    ingredients: [
      "1½ cups thick poha",
      "1 small onion, chopped",
      "½ cup green peas",
      "1 small carrot, finely chopped",
      "2 tbsp peanuts",
      "1 tsp mustard seeds, a few curry leaves",
      "¼ tsp turmeric, salt to taste",
      "1 tbsp oil, juice of ½ lemon, fresh coriander",
    ],
    steps: [
      "Rinse the poha in a strainer until soft. Leave it to drain for 5 minutes.",
      "Heat oil. Add peanuts and roast till golden, then add mustard seeds and curry leaves.",
      "Add onion, carrot and peas. Cook for 4–5 minutes.",
      "Add turmeric and salt, then the poha. Mix gently and cover for 2 minutes.",
      "Turn off the heat. Add lemon juice and coriander.",
    ],
    tip: "Peanuts and peas add protein, so the poha keeps kids full until lunch break.",
    swap: {
      from: "Packaged instant poha cups",
      to: "Home-made poha in 20 minutes",
    },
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
    slug: "chana-chaat",
    title: "Chana chaat",
    summary:
      "Boiled kala chana with onion, tomato and lemon. Ready in minutes.",
    photo: "1789990664839-8dbbb04521fc",
    photoAlt: "A bowl of chana chaat with chopped tomato, onion and coriander",
    minutes: 10,
    serves: 2,
    meal: "snack",
    diet: ["veg", "vegan"],
    ingredients: [
      "1½ cups boiled kala chana",
      "1 small onion and 1 tomato, chopped",
      "½ cucumber, chopped",
      "½ tsp chaat masala, ¼ tsp roasted jeera powder",
      "Juice of ½ lemon, salt, coriander",
    ],
    steps: [
      "Put the boiled chana in a bowl.",
      "Add onion, tomato and cucumber.",
      "Sprinkle chaat masala, jeera powder and salt.",
      "Add lemon juice and coriander. Mix well.",
      "Pack in a leak-proof box with a spoon.",
    ],
    tip: "Chana is one of the cheapest sources of protein and iron in an Indian kitchen.",
    swap: { from: "A packet of chips", to: "A cup of chana chaat" },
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
    slug: "dal-khichdi",
    title: "Vegetable dal khichdi",
    summary:
      "Rice and moong dal cooked soft with vegetables and a little ghee.",
    photo: "1630409351211-d62ab2d24da4",
    photoAlt: "A plate of yellow moong dal khichdi garnished with coriander",
    minutes: 25,
    serves: 3,
    meal: "tiffin",
    diet: ["veg"],
    ingredients: [
      "½ cup rice and ½ cup yellow moong dal, washed",
      "1 cup mixed vegetables (carrot, beans, peas)",
      "1 tsp jeera, a pinch of hing",
      "¼ tsp turmeric, salt to taste",
      "1 tsp ghee",
    ],
    steps: [
      "Heat ghee in a pressure cooker. Add jeera and hing.",
      "Add the vegetables and stir for a minute.",
      "Add rice, dal, turmeric, salt and 3½ cups water.",
      "Pressure cook for 3 whistles. Let the steam settle.",
      "Mix well. Pack warm in an insulated tiffin.",
    ],
    tip: "Dal plus rice gives a complete protein. One pot, many vegetables.",
    swap: { from: "Instant noodles", to: "Khichdi in one pot" },
  },
  {
    slug: "curd-rice",
    title: "Curd rice",
    summary: "Cool, creamy rice with curd, cucumber and pomegranate.",
    photo: "1633383718081-22ac93e3db65",
    photoAlt: "A bowl of curd rice topped with pomegranate and coriander",
    minutes: 15,
    serves: 2,
    meal: "tiffin",
    diet: ["veg", "jain"],
    ingredients: [
      "1 cup cooked rice, cooled",
      "1 cup fresh curd, ¼ cup milk",
      "¼ cup grated cucumber, 2 tbsp pomegranate",
      "1 tsp mustard seeds, a few curry leaves",
      "Salt to taste, 1 tsp oil",
    ],
    steps: [
      "Mash the rice lightly. Mix in curd, milk and salt.",
      "Temper mustard seeds and curry leaves in oil. Pour over the rice.",
      "Add cucumber and pomegranate.",
      "The milk stops the curd turning sour by lunchtime.",
    ],
    tip: "Great on hot days. Curd gives calcium and protein.",
    swap: {
      from: "Flavoured yoghurt with added sugar",
      to: "Plain curd with fruit",
    },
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
    slug: "dal-tadka-roti",
    title: "Dal tadka with roti",
    summary: "Simple tadka dal and soft rotis, packed the classic way.",
    photo: "1755090154817-58d9d36ec988",
    photoAlt: "A kadai of yellow dal tadka with flatbread on the side",
    minutes: 30,
    serves: 3,
    meal: "tiffin",
    diet: ["veg"],
    ingredients: [
      "¾ cup toor or masoor dal",
      "1 tomato, 1 small onion, chopped",
      "1 tsp jeera, 2 garlic cloves, a pinch of hing",
      "¼ tsp turmeric, salt, 1 tsp ghee",
      "Whole-wheat rotis to serve",
    ],
    steps: [
      "Pressure cook dal with turmeric, salt and water for 3 whistles.",
      "Heat ghee. Add jeera, garlic and hing, then onion and tomato.",
      "Cook till soft. Pour into the dal and simmer for 3 minutes.",
      "Pack dal in a leak-proof box with rotis in a separate one.",
    ],
    tip: "Home-cooked dal has no hidden sugar or preservatives. Read a ready-to-eat dal pack to compare.",
    swap: { from: "Ready-to-eat dal pouches", to: "Fresh dal tadka" },
  },
  {
    slug: "fruit-chaat",
    title: "Seasonal fruit chaat",
    summary:
      "Whole fruit, cut fresh, with a pinch of chaat masala. No sugar added.",
    photo: "1774041877283-a3aaad1f2ad2",
    photoAlt: "A bowl of fresh cut fruit with orange and kiwi",
    minutes: 10,
    serves: 2,
    meal: "snack",
    diet: ["veg", "vegan", "jain"],
    ingredients: [
      "2 cups seasonal fruit (apple, banana, papaya, orange, guava)",
      "A pinch of chaat masala and black salt",
      "A few drops of lemon juice",
    ],
    steps: [
      "Wash and cut the fruit into bite-size pieces.",
      "Add lemon juice so apple and banana don't turn brown.",
      "Sprinkle chaat masala and black salt.",
      "Pack in a small box. Eat at short break.",
    ],
    tip: "Whole fruit has fibre. Packaged fruit juice is mostly sugar water.",
    swap: { from: "Packaged fruit juice", to: "A cup of cut fruit" },
  },
  {
    slug: "grilled-vegetable-sandwich",
    title: "Grilled vegetable sandwich",
    summary:
      "Whole-wheat bread with green chutney, cucumber, tomato and paneer.",
    photo: "1528735602780-2552fd46c7af",
    photoAlt: "Two grilled sandwiches on a white plate with small dips",
    minutes: 15,
    serves: 2,
    meal: "tiffin",
    diet: ["veg"],
    ingredients: [
      "4 slices whole-wheat bread",
      "2 tbsp green chutney",
      "Sliced cucumber, tomato and boiled potato",
      "50 g crumbled paneer",
      "A pinch of chaat masala, a little butter",
    ],
    steps: [
      "Spread green chutney on the bread.",
      "Layer cucumber, tomato, potato and paneer. Sprinkle chaat masala.",
      "Close the sandwich. Grill or toast on a tawa with a little butter.",
      "Cut into quarters and pack.",
    ],
    tip: "Check the bread label: the first ingredient should be whole wheat (atta), not 'wheat flour'.",
    swap: {
      from: "White bread with jam",
      to: "Atta bread with chutney and paneer",
    },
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
