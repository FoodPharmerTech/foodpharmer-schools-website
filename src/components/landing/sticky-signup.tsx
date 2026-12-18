"use client";

import { useEffect, useState } from "react";
import { ButtonLink } from "@/components/brand/button";
import { site } from "@/config/site";
import { cn } from "@/lib/cn";

/**
 * Phones and tablets: a slim "Register your school" bar pinned to the bottom.
 * It slides up once the hero's own button has scrolled away and slides back
 * down when the yellow sign-up band or the footer comes into view, so there
 * is never more than one sign-up button on screen.
 */
export function StickySignup() {
  const [show, setShow] = useState(false);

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
  );
}
