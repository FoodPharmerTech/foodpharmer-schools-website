import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { recipes } from "@/content/recipes";
import { siteUrl } from "@/lib/site-url";

/** The public pages, for search engines. New recipes are added by themselves. */
export default function sitemap(): MetadataRoute.Sitemap {
  const { signup, parents, recipes: recipeList, privacy, terms } = site.routes;
  return [
    "",
    signup,
    parents,
    recipeList,
    ...recipes.map((r) => `${recipeList}/${r.slug}`),
    privacy,
    terms,
  ].map((path) => ({ url: `${siteUrl}${path}` }));
}
