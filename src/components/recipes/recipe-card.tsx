import Image from "next/image";
import Link from "next/link";
import { mealLabels, recipePhoto, type Recipe } from "@/content/recipes";
import { cn } from "@/lib/cn";

/** Photo-led card, like the category cards on foodpharmer.health. */
export function RecipeCard({
  recipe,
  sizes = "(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw",
  className,
}: {
  recipe: Recipe;
  sizes?: string;
  className?: string;
}) {
  return (
    <Link
      href={`/recipes/${recipe.slug}`}
      className={cn(
        "group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink",
        className,
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-photo bg-cream">
        <Image
          src={recipePhoto(recipe.photo)}
          alt={recipe.photoAlt}
          fill
          sizes={sizes}
          className="object-cover transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.04]"
        />
      </div>
      <div className="mt-4 flex items-center justify-between gap-4 border-b border-line pb-3">
        <h3 className="font-display text-2xl leading-tight font-medium">
          {recipe.title}
        </h3>
        <span
          aria-hidden
          className="text-xl transition-transform duration-200 group-hover:translate-x-1"
        >
          →
        </span>
      </div>
      <p className="mt-3 flex gap-3 eyebrow text-ink-muted">
        <span>{recipe.minutes} min</span>
        <span aria-hidden>·</span>
        <span>{mealLabels[recipe.meal]}</span>
      </p>
    </Link>
  );
}
