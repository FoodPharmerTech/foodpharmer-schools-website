/**
 * Site-wide settings. Values marked TODO are waiting on Food Pharmer
 * (see docs/PRD.md §9) and render as placeholders until filled in.
 */
export const site = {
  name: "Food Pharmer · Health in Schools",
  shortName: "Health in Schools",
  // TODO(Q9): contact email and WhatsApp number to show on the site.
  contactEmail: null as string | null,
  whatsapp: null as string | null,
  routes: {
    signup: "/signup",
    login: "/login",
    recipes: "/recipes",
    privacy: "/privacy",
    terms: "/terms",
  },
} as const;

export const navLinks = [
  { href: "/#the-class", label: "The class" },
  { href: "/#about", label: "About Revant" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/recipes", label: "Recipes" },
  { href: "/#faq", label: "FAQ" },
] as const;
