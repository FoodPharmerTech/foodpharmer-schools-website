/**
 * Site-wide settings. Values marked TODO are waiting on Food Pharmer
 * (see docs/PRD.md §9) and render as placeholders until filled in.
 */
export const site = {
  name: "Food Pharmer · Health in Schools",
  shortName: "Health in Schools",
  // Name used in the Privacy Policy and Terms. TODO: the registered legal
  // name of the company or trust that runs Food Pharmer.
  legalName: "Food Pharmer",
  // Date shown on the Privacy Policy and Terms. Change it when you edit them.
  legalUpdated: "22 December 2026",
  // Public contact details, shown in the footer (PRD Q9).
  contactEmail: "pharmerfood@gmail.com" as string | null,
  // Shown as written; `tel:` links use the digits only.
  contactPhone: "+91 93266 58867" as string | null,
  routes: {
    signup: "/signup",
    login: "/login",
    parents: "/parents",
    recipes: "/recipes",
    privacy: "/privacy",
    terms: "/terms",
  },
} as const;

export const navLinks = [
  { href: "/#the-class", label: "The class" },
  { href: "/#about", label: "About Revant" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/parents", label: "For parents" },
  { href: "/#faq", label: "FAQ" },
] as const;
