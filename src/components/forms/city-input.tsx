"use client";

import { type KeyboardEvent, useState } from "react";
import { TextInput } from "@/components/forms/fields";
import { cn } from "@/lib/cn";
import { listedCity, suggestCities } from "@/lib/school-match";

/**
 * City box that suggests cities of the chosen state as people type. Old
 * names lead to the current one. Any other town can still be typed in.
 */
export function CityInput({
  id,
  state,
  value,
  onChange,
  ...aria
}: {
  id: string;
  state: string;
  value: string;
  onChange: (city: string) => void;
  "aria-invalid"?: true;
  "aria-describedby"?: string;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const options = suggestCities(state, value);
  const settled = options.length === 1 && options[0].name === value;
  const showList = open && options.length > 0 && !settled;
  const showFreeText =
    open && Boolean(state) && value.trim().length >= 3 && options.length === 0;

  function choose(name: string) {
    onChange(name);
    setOpen(false);
    setActive(-1);
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === "Escape" && open) {
      e.preventDefault();
      setOpen(false);
      setActive(-1);
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!options.length) return;
      e.preventDefault();
      setOpen(true);
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((i) =>
        i < 0 && step < 0
          ? options.length - 1
          : (i + step + options.length) % options.length,
      );
    } else if (e.key === "Enter" && showList && options[active]) {
      e.preventDefault();
      choose(options[active].name);
    }
  }

  return (
    <div className="relative">
      <TextInput
        id={id}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={showList}
        aria-controls={`${id}-list`}
        aria-activedescendant={
          showList && active >= 0 ? `${id}-opt-${active}` : undefined
        }
        autoComplete="off"
        placeholder={state ? "Start typing your city" : "Choose a state first"}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => {
          setOpen(false);
          setActive(-1);
          // Typed an old name in full: save the current one.
          const listed = listedCity(state, value);
          if (listed && listed !== value) onChange(listed);
        }}
        onKeyDown={onKeyDown}
        {...aria}
      />
      <ul
        id={`${id}-list`}
        role="listbox"
        aria-label="Cities"
        hidden={!showList}
        className="absolute inset-x-0 top-full z-20 mt-1 overflow-hidden rounded-card border border-ink/20 bg-paper shadow-lg"
      >
        {options.map((o, i) => (
          <li
            key={o.name}
            id={`${id}-opt-${i}`}
            role="option"
            aria-selected={i === active}
            // Keep focus in the box, so the tap lands before it blurs.
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => choose(o.name)}
            className={cn(
              "flex min-h-12 cursor-pointer flex-wrap items-center gap-x-2 px-4 py-2 text-base text-ink hover:bg-mustard-wash",
              i === active && "bg-mustard-wash",
            )}
          >
            {o.name}
            {o.alsoKnownAs && (
              <span className="text-sm text-ink-muted">({o.alsoKnownAs})</span>
            )}
          </li>
        ))}
      </ul>
      {showFreeText && (
        <p role="status" className="mt-2 text-sm text-ink-muted">
          Not on our list, and that&rsquo;s fine. We&rsquo;ll use what you type.
        </p>
      )}
    </div>
  );
}
