"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import {
  dietLabels,
  mealLabels,
  recipes,
  type Diet,
  type Meal,
} from "@/content/recipes";
import { cn } from "@/lib/cn";
import { RecipeCard } from "./recipe-card";

type Filter = "all" | Meal | Diet | "quick";

const filters: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "tiffin", label: mealLabels.tiffin },
  { id: "snack", label: mealLabels.snack },
  { id: "quick", label: "Under 15 min" },
  { id: "vegan", label: dietLabels.vegan },
  { id: "jain", label: dietLabels.jain },
];

function matches(filter: Filter, r: (typeof recipes)[number]) {
  if (filter === "all") return true;
  if (filter === "quick") return r.minutes <= 15;
  if (filter === "tiffin" || filter === "snack") return r.meal === filter;
  return r.diet.includes(filter);
}

export function RecipeBrowser() {
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return recipes.filter(
      (r) =>
        matches(filter, r) &&
        (!q ||
          r.title.toLowerCase().includes(q) ||
          r.ingredients.some((i) => i.toLowerCase().includes(q))),
    );
  }, [filter, query]);

  return (
    <div>
      <div className="sticky top-16 z-10 -mx-5 flex flex-col gap-4 border-y border-line bg-paper/95 px-5 py-4 backdrop-blur sm:-mx-8 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="group"
          aria-label="Filter recipes"
          className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 lg:pb-0"
        >
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={cn(
                "h-10 shrink-0 rounded-card border px-4 eyebrow transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
                filter === f.id
                  ? "border-ink bg-ink text-paper"
                  : "border-line hover:border-ink",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
        <label className="relative block lg:w-72">
          <span className="sr-only">Search by name or ingredient</span>
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-muted"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try “paneer” or “chana”"
            className="h-11 w-full rounded-card border border-line bg-paper pr-3 pl-10 text-[15px] placeholder:text-ink-muted focus:border-ink focus:outline-none"
          />
        </label>
      </div>

      <p aria-live="polite" className="mt-8 eyebrow text-ink-muted">
        {shown.length} {shown.length === 1 ? "recipe" : "recipes"}
      </p>

      {shown.length > 0 ? (
        <ul className="mt-6 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((r) => (
            <li key={r.slug}>
              <RecipeCard recipe={r} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-6 border border-dashed border-line px-6 py-16 text-center">
          <p className="font-display text-2xl">No recipes match that.</p>
          <button
            type="button"
            onClick={() => {
              setFilter("all");
              setQuery("");
            }}
            className="mt-4 text-[15px] font-semibold underline underline-offset-4"
          >
            Show all recipes
          </button>
        </div>
      )}
    </div>
  );
}
