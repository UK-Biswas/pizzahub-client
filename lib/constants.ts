export const CATEGORIES = [
  "Classic Pizzas",
  "Vegetarian Pizzas",
  "Meat Lovers",
  "Specialty / Gourmet Pizzas",
  "Sides & Appetizers",
  "Beverages & Desserts",
] as const;

export const CATEGORY_META: Record<
  string,
  { blurb: string; emoji: string }
> = {
  "Classic Pizzas": {
    blurb: "Timeless favourites built on perfect dough.",
    emoji: "🍕",
  },
  "Vegetarian Pizzas": {
    blurb: "Garden-fresh toppings, bold and bright.",
    emoji: "🌿",
  },
  "Meat Lovers": {
    blurb: "Loaded slices for serious appetites.",
    emoji: "🔥",
  },
  "Specialty / Gourmet Pizzas": {
    blurb: "Chef-led creations with premium ingredients.",
    emoji: "✨",
  },
  "Sides & Appetizers": {
    blurb: "The perfect supporting act to every slice.",
    emoji: "🧄",
  },
  "Beverages & Desserts": {
    blurb: "Cool drinks and sweet finishes.",
    emoji: "🍋",
  },
};

export const ORDER_STATUSES = ["pending", "accepted", "rejected", "cancelled"] as const;

export const MENU_STATUSES = ["pending", "approved", "rejected", "inactive"] as const;

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "name_asc", label: "Name: A to Z" },
  { value: "rating", label: "Top rated" },
];
