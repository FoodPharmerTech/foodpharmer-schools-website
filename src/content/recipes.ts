/**
 * Launch recipes for the tiffin page (PRD §5.7). Picked from the vegetarian
 * ideas in GoodRx's "31 Healthy Snacks for Kids to Take to School" (balance
 * fibre, protein and good fat; keep sugar, salt and ultra-processed snacks
 * low), adapted for Indian kitchens and written for this site in simple
 * English. Photos are free-licence images from Unsplash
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
    slug: "curd-fruit-parfait",
    title: "Curd and fruit parfait",
    summary:
      "Layers of thick curd, seasonal fruit and home-roasted oats in a see-through box.",
    photo: "1567769541495-338ee7203e3c",
    photoAlt: "A glass of yogurt layered with granola and berries",
    minutes: 10,
    serves: 1,
    meal: "snack",
    diet: ["veg", "jain"],
    ingredients: [
      "½ cup thick curd or hung curd, unsweetened",
      "½ cup chopped seasonal fruit (banana, apple, pomegranate, papaya)",
      "2 tbsp rolled oats",
      "1 tsp mixed seeds (pumpkin, sunflower, til)",
      "A pinch of cinnamon or cardamom powder",
    ],
    steps: [
      "Dry-roast the oats and seeds on low heat for 3–4 minutes till they smell toasty. Let them cool.",
      "Spoon half the curd into a small clear box.",
      "Add half the fruit, then the rest of the curd and fruit.",
      "Keep the oat mix in a separate small box so it stays crunchy, and sprinkle it on at snack time.",
    ],
    tip: "Curd gives protein and calcium, fruit gives fibre. Flavoured yogurt cups often carry 2–3 teaspoons of added sugar, so start with plain curd.",
    swap: {
      from: "Flavoured yogurt cups",
      to: "Plain curd with fruit and roasted oats",
    },
  },
  {
    slug: "apple-peanut-butter-sandwiches",
    title: "Apple and peanut butter sandwiches",
    summary:
      "Crisp apple rings with peanut butter in the middle. Sweet, crunchy and filling.",
    photo: "1572269852948-434ae794bb1b",
    photoAlt: "Sliced apples next to a bowl of peanut butter",
    minutes: 5,
    serves: 1,
    meal: "snack",
    diet: ["veg", "vegan", "jain"],
    ingredients: [
      "1 firm apple",
      "1½ tbsp peanut butter (just peanuts, or peanuts and salt)",
      "1 tsp roasted til or a few raisins (optional)",
      "A few drops of lemon juice",
    ],
    steps: [
      "Core the apple and cut it into thin rings.",
      "Rub a little lemon on the cut sides so they don't turn brown.",
      "Spread peanut butter on half the rings. Sprinkle til or raisins on top.",
      "Close each one with another ring and pack them tightly in a box.",
    ],
    tip: "Read the peanut butter jar: the best ones list only peanuts. If your school is nut-free, use til (sesame) paste or sunflower-seed butter.",
    swap: {
      from: "Cream biscuits",
      to: "Apple and peanut butter sandwiches",
    },
  },
  {
    slug: "veggie-sticks-hummus",
    title: "Veggie sticks with chana hummus",
    summary:
      "Carrot, cucumber and capsicum sticks with a box of home-made chickpea dip.",
    photo: "1683725519288-eab9fa352335",
    photoAlt: "A plate of hummus with carrot sticks and flatbread",
    minutes: 15,
    serves: 3,
    meal: "snack",
    diet: ["veg", "vegan"],
    ingredients: [
      "1 cup boiled kabuli chana",
      "1 tbsp roasted til (sesame), 1 small garlic clove",
      "Juice of ½ lemon, 1 tbsp oil, salt",
      "1 carrot, 1 cucumber and ½ capsicum, cut into sticks",
    ],
    steps: [
      "Blend chana, til, garlic, lemon, oil and salt with a little water till smooth.",
      "Cut the vegetables into finger-length sticks.",
      "Pack 3 tbsp hummus in a small leak-proof box, with the sticks beside it.",
      "Keep the rest of the hummus in the fridge for up to 3 days.",
    ],
    tip: "Vegetables bring vitamins A and C. Chana brings protein and fibre, so the snack lasts till lunch.",
    swap: { from: "Chips with a packet dip", to: "Veggie sticks with hummus" },
  },
  {
    slug: "banana-roti-roll-ups",
    title: "Banana roti roll-ups",
    summary:
      "A banana rolled in an atta roti with peanut butter, then cut into bite-sized rounds.",
    photo: "1626028937276-825810a384b1",
    photoAlt: "Rolled wrap pinwheels arranged around a bowl of dip",
    minutes: 10,
    serves: 1,
    meal: "tiffin",
    diet: ["veg", "vegan", "jain"],
    ingredients: [
      "1 whole-wheat roti (fresh or from last night)",
      "1 tbsp peanut butter",
      "1 small ripe banana",
      "A pinch of cinnamon (optional)",
    ],
    steps: [
      "Warm the roti for a few seconds so it rolls without cracking.",
      "Spread the peanut butter all over and add a pinch of cinnamon.",
      "Place the peeled banana at one edge and roll the roti tightly around it.",
      "Cut into 6–8 rounds and pack them standing up.",
    ],
    tip: "Atta gives fibre, peanut butter gives protein and good fat, banana gives quick energy. If your school is nut-free, use til paste.",
    swap: {
      from: "Chocolate-spread sandwiches",
      to: "Banana roti roll-ups",
    },
  },
  {
    slug: "home-made-trail-mix",
    title: "Home-made trail mix",
    summary:
      "Nuts, seeds and unsweetened dried fruit, mixed at home. No chocolate bits, no sugar coating.",
    photo: "1767877609689-beff32b9c0ac",
    photoAlt: "A close-up of mixed nuts and raisins",
    minutes: 10,
    serves: 8,
    meal: "snack",
    diet: ["veg", "vegan", "jain"],
    ingredients: [
      "½ cup almonds or peanuts",
      "¼ cup cashews or walnuts",
      "2 tbsp pumpkin or sunflower seeds",
      "2 tbsp raisins and 4 dried figs (anjeer), chopped",
      "½ cup makhana or plain puffed rice (optional)",
    ],
    steps: [
      "Dry-roast the nuts, seeds and makhana on low heat for 4–5 minutes.",
      "Let them cool fully.",
      "Mix in the raisins and figs.",
      "Store in an airtight jar. Pack a small handful (about ¼ cup) per day.",
    ],
    tip: "Many shop-bought trail mixes add chocolate chips or sugar-coated dried fruit. Read the label, or mix your own. If your school is nut-free, use only seeds, makhana and dried fruit.",
    swap: { from: "Chocolate-coated nut mixes", to: "Home-made trail mix" },
  },
  {
    slug: "oats-peanut-laddoo",
    title: "Oats and peanut butter laddoo",
    summary:
      "No-cook laddoos made with oats and peanut butter, sweetened with dates.",
    photo: "1678554427018-3d8beeeaf08b",
    photoAlt: "Round oat energy balls with dried fruit",
    minutes: 15,
    serves: 12,
    meal: "snack",
    diet: ["veg", "vegan", "jain"],
    ingredients: [
      "1 cup rolled oats",
      "½ cup peanut butter",
      "6 soft seedless dates",
      "1 tbsp roasted til (sesame)",
      "A pinch of cardamom powder",
    ],
    steps: [
      "Dry-roast the oats for 3 minutes. Cool them.",
      "Blend the dates into a sticky paste.",
      "Mix oats, peanut butter, date paste, til and cardamom with your hands.",
      "Roll into small laddoos. Chill for 30 minutes to firm up.",
      "Keeps in the fridge for a week. Two laddoos make a snack.",
    ],
    tip: "Oats bring fibre and peanut butter brings protein and good fat, so kids stay full. Dates do the sweetening, no sugar added.",
    swap: {
      from: "Chocolate-coated granola bars",
      to: "Oats and peanut laddoo",
    },
  },
  {
    slug: "rajma-dip-capsicum",
    title: "Capsicum sticks with rajma dip",
    summary:
      "A smooth dip of boiled rajma and lemon, scooped up with crunchy capsicum.",
    photo: "1579705745811-a32bef7856a3",
    photoAlt: "Spoons of rajma and other beans on a dark table",
    minutes: 10,
    serves: 3,
    meal: "snack",
    diet: ["veg", "vegan"],
    ingredients: [
      "1 cup boiled rajma",
      "Juice of ½ lemon, ½ tsp roasted jeera powder",
      "1 small garlic clove, a handful of fresh coriander",
      "Salt, 1 tbsp oil",
      "1 red or green capsicum, cut into strips",
    ],
    steps: [
      "Blend rajma, lemon, jeera, garlic, coriander, salt and oil with a little water till smooth.",
      "Cut the capsicum into thick strips.",
      "Pack the dip in a small leak-proof box with the strips beside it.",
    ],
    tip: "Rajma is rich in fibre, protein and plant iron. The vitamin C in capsicum and lemon helps the body take up that iron.",
    swap: { from: "Cheese dip and nachos", to: "Rajma dip with capsicum" },
  },
  {
    slug: "roasted-masala-chana",
    title: "Roasted masala chana",
    summary:
      "Boiled kabuli chana roasted till crisp. Crunchy like chips, filling like dal.",
    photo: "1568747244129-86a6c6541414",
    photoAlt: "Roasted chickpeas spread on a baking tray",
    minutes: 35,
    serves: 4,
    meal: "snack",
    diet: ["veg", "vegan", "jain"],
    ingredients: [
      "2 cups boiled kabuli chana",
      "1 tbsp oil",
      "½ tsp chaat masala, ½ tsp roasted jeera powder",
      "A pinch of salt and red chilli powder",
    ],
    steps: [
      "Drain the chana and pat it completely dry with a cloth.",
      "Toss with oil and spices.",
      "Roast in the oven at 200°C for 25–30 minutes, or in a heavy kadai on low heat, stirring often, till crisp.",
      "Cool fully before packing, or they turn soft.",
    ],
    tip: "Chana is high in protein and fibre. Packet roasted snacks can be heavy on salt, so check the sodium on the label.",
    swap: { from: "A packet of chips", to: "Roasted masala chana" },
  },
  {
    slug: "home-popped-popcorn",
    title: "Home-popped popcorn",
    summary:
      "Plain popcorn made in a kadai with a spoon of oil and a pinch of salt. A whole grain kids love.",
    photo: "1578849278619-e73505e9610f",
    photoAlt: "A pile of fresh popcorn",
    minutes: 10,
    serves: 3,
    meal: "snack",
    diet: ["veg", "vegan", "jain"],
    ingredients: [
      "¼ cup popcorn kernels (makai)",
      "1 tbsp oil",
      "A pinch of salt",
      "A pinch of haldi or chaat masala (optional)",
    ],
    steps: [
      "Heat oil in a deep pan with a lid. Add 2 kernels and wait till they pop.",
      "Add the rest of the kernels, cover and shake the pan now and then.",
      "Take it off the heat when the popping slows down.",
      "Toss with salt and masala while warm. Cool before packing.",
    ],
    tip: "Popcorn is a whole grain with fibre. Microwave and cinema popcorn often come with butter flavouring, lots of salt or caramel, so making it at home keeps it simple.",
    swap: {
      from: "Caramel or butter popcorn packets",
      to: "Home-popped popcorn",
    },
  },
  {
    slug: "chia-seed-pudding",
    title: "Chia seed pudding",
    summary:
      "Chia seeds soaked overnight in milk, topped with fruit. Ready when you wake up.",
    photo: "1651256785597-4efe48fd71f9",
    photoAlt: "A glass of chia pudding topped with berries",
    minutes: 5,
    serves: 1,
    meal: "snack",
    diet: ["veg", "jain"],
    ingredients: [
      "2 tbsp chia seeds",
      "½ cup milk",
      "2 soft dates, finely chopped",
      "A pinch of cardamom powder",
      "Chopped mango, banana or pomegranate to top",
    ],
    steps: [
      "Mix chia seeds, milk, dates and cardamom in a small box with a lid.",
      "Stir again after 5 minutes so the seeds don't clump.",
      "Close and keep in the fridge overnight.",
      "In the morning, add the fruit on top and pack.",
    ],
    tip: "Chia seeds give fibre, protein and omega-3 fats. Dates add sweetness, so no sugar is needed.",
    swap: { from: "Packaged pudding cups", to: "Chia pudding with fruit" },
  },
  {
    slug: "baked-sweet-potato-wedges",
    title: "Baked sweet potato wedges",
    summary:
      "Shakarkandi wedges baked with a spoon of oil and masala. Crispy outside, soft inside.",
    photo: "1745792714512-77cffdb16020",
    photoAlt: "Baked sweet potato fries with a small bowl of dip",
    minutes: 35,
    serves: 3,
    meal: "tiffin",
    diet: ["veg", "vegan"],
    ingredients: [
      "2 medium sweet potatoes (shakarkandi), washed",
      "1 tbsp oil",
      "½ tsp roasted jeera powder, ½ tsp chaat masala",
      "A pinch of salt",
    ],
    steps: [
      "Cut the sweet potatoes into wedges. Keep the skin on for extra fibre.",
      "Toss with oil, jeera, chaat masala and salt.",
      "Spread on a tray and bake at 200°C for 25 minutes, turning once. An air fryer takes about 15 minutes.",
      "Pack with a small box of curd or green chutney.",
    ],
    tip: "Baking needs far less oil than frying. Sweet potato is full of vitamin A and fibre.",
    swap: { from: "French fries", to: "Baked sweet potato wedges" },
  },
  {
    slug: "paneer-roti-quesadilla",
    title: "Paneer roti quesadilla",
    summary:
      "Two atta rotis toasted with paneer, capsicum and a little cheese, cut into triangles.",
    photo: "1719957770167-bb66133ba808",
    photoAlt: "A toasted quesadilla cut into triangles",
    minutes: 15,
    serves: 2,
    meal: "tiffin",
    diet: ["veg"],
    ingredients: [
      "2 whole-wheat rotis",
      "½ cup crumbled paneer",
      "2 tbsp grated cheese",
      "¼ capsicum and a few corn kernels, finely chopped",
      "A pinch of oregano or chaat masala",
    ],
    steps: [
      "Mix paneer, cheese, capsicum, corn and seasoning.",
      "Spread it on one roti and cover with the other.",
      "Toast on a tawa on low heat, 2–3 minutes each side, pressing down till the cheese melts.",
      "Cut into 4 triangles. Let them cool for a minute before packing.",
    ],
    tip: "Paneer and cheese give protein and calcium, atta gives fibre. Use block cheese, not 'cheese spread' or 'cheese analogue', which can be mostly oil.",
    swap: { from: "Frozen pizza pockets", to: "Paneer roti quesadilla" },
  },
  {
    slug: "rainbow-fruit-skewers",
    title: "Rainbow fruit skewers",
    summary:
      "Seasonal fruit threaded on ice-cream sticks. Bright, juicy and easy to eat between classes.",
    photo: "1622219750989-f24af3d4a7ca",
    photoAlt: "Colourful fruit pieces threaded on sticks",
    minutes: 10,
    serves: 2,
    meal: "snack",
    diet: ["veg", "vegan", "jain"],
    ingredients: [
      "1 cup mixed fruit pieces: grapes, banana, papaya, apple, watermelon or guava",
      "4 ice-cream sticks or blunt wooden skewers",
      "A few drops of lemon juice",
      "A pinch of chaat masala (optional)",
    ],
    steps: [
      "Cut the fruit into bite-sized cubes.",
      "Squeeze a little lemon over apple and banana so they don't turn brown.",
      "Thread the fruit onto sticks, mixing the colours.",
      "Pack flat in a box, with chaat masala in a small twist of paper.",
    ],
    tip: "Whole fruit keeps its fibre, unlike packaged fruit drinks or 'fruit' gummies, which are mostly sugar.",
    swap: { from: "Fruit-flavoured gummies", to: "Rainbow fruit skewers" },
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
