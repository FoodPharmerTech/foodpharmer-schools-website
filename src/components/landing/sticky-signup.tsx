"use client";

import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";
import { ButtonLink } from "@/components/brand/button";
import { site } from "@/config/site";
import { cn } from "@/lib/cn";

/**
 * Phones and tablets: a slim "Register your school" bar pinned to the bottom.
 * It slides up once the hero's own button has scrolled away and slides back
 * down when the yellow sign-up band or the footer comes into view, so there
 * is never more than one sign-up button on screen. At that point a round
 * button for going back to the top takes its place.
 */
export function StickySignup() {
  const [show, setShow] = useState(false);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("hero-cta");
    const ends = [
      document.getElementById("register"),
      document.querySelector("footer"),
    ].filter((el): el is HTMLElement => el !== null);
    if (!hero) return;

    const visible = new Map<Element, boolean>();
    let heroPassed = false;

    const update = () => {
      const endInView = ends.some((el) => visible.get(el));
      setShow(heroPassed && !endInView);
      setAtEnd(heroPassed && endInView);
    };

    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        visible.set(entry.target, entry.isIntersecting);
        if (entry.target === hero) {
          heroPassed =
            !entry.isIntersecting && entry.boundingClientRect.top < 0;
        }
      }
      update();
    });
    io.observe(hero);
    ends.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <>
      {/* Near the end of the page, the bar gives way to a round "back to top" button. */}
      <button
        type="button"
        aria-label="Back to top"
        inert={!atEnd}
        aria-hidden={!atEnd}
        onClick={() => {
          const reduce = window.matchMedia(
            "(prefers-reduced-motion: reduce)",
          ).matches;
          window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
        }}
        className={cn(
          "fixed right-5 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-40 grid size-12 place-items-center rounded-full border border-paper/20 bg-ink text-paper shadow-[0_8px_24px_-8px_rgb(17_17_16/0.5)] transition-[opacity,translate] duration-300 ease-out motion-reduce:transition-none sm:right-8 lg:hidden",
          atEnd
            ? "translate-y-0 opacity-100"
            : "pointer-events-none translate-y-4 opacity-0",
        )}
      >
        <ArrowUp aria-hidden className="size-5" />
      </button>
      <div
        inert={!show}
        aria-hidden={!show}
        className={cn(
          "fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur transition-transform duration-300 ease-out motion-reduce:transition-none sm:px-8 lg:hidden",
          show ? "translate-y-0" : "translate-y-full",
        )}
      >
        <ButtonLink
          href={site.routes.signup}
          variant="mustard"
          className="h-12 w-full"
        >
          Register your school
        </ButtonLink>
      </div>
    </>
  );
}
