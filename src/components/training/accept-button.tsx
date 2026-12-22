"use client";

import { useState, useTransition } from "react";
import { acceptSuggestedTime } from "@/app/actions/training";
import { Button } from "@/components/brand/button";

/** School accepts the time Food Pharmer's team suggested. */
export function AcceptButton({ id }: { id: string }) {
  const [busy, start] = useTransition();
  const [error, setError] = useState<string>();
  return (
    <div className="grid gap-2">
      <Button
        variant="mustard"
        disabled={busy}
        onClick={() =>
          start(async () => {
            const r = await acceptSuggestedTime(id);
            if (!r.ok) setError(r.error);
          })
        }
      >
        {busy ? "Confirming…" : "Yes, this time works"}
      </Button>
      {error && (
        <p role="alert" className="text-sm font-medium text-chilli">
          {error}
        </p>
      )}
    </div>
  );
}
