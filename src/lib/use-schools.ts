"use client";

import { useEffect, useState } from "react";
import { schoolsInState } from "@/app/actions/school";
import type { ListedSchool } from "@/content/registration";

const cache = new Map<string, Promise<ListedSchool[]>>();

/**
 * Registered schools in a state, fetched once per state and kept while the
 * page is open. Empty until loaded, and while no state is chosen.
 */
export function useSchoolsIn(state: string): ListedSchool[] {
  const [loaded, setLoaded] = useState<{
    state: string;
    list: ListedSchool[];
  }>();
  useEffect(() => {
    if (!state) return;
    let current = true;
    let request = cache.get(state);
    if (!request) {
      request = schoolsInState(state).catch(() => {
        cache.delete(state);
        return [];
      });
      cache.set(state, request);
    }
    request.then((list) => {
      if (current) setLoaded({ state, list });
    });
    return () => {
      current = false;
    };
  }, [state]);
  return loaded?.state === state ? loaded.list : [];
}
