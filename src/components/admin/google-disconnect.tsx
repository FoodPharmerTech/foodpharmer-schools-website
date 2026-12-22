"use client";

import { useState, useTransition } from "react";
import { disconnectGoogle } from "@/app/actions/admin";
import { Button } from "@/components/brand/button";

export function GoogleDisconnect() {
  const [busy, start] = useTransition();
  const [error, setError] = useState<string>();
  return (
    <>
      <Button
        variant="outline"
        disabled={busy}
        onClick={() =>
          window.confirm(
            "Disconnect Google? Sessions already booked keep their Meet links, but new ones will need links pasted by hand.",
          ) &&
          start(async () => {
            const r = await disconnectGoogle();
            if (!r.ok) setError(r.error);
          })
        }
      >
        {busy ? "Disconnecting…" : "Disconnect"}
      </Button>
      {error && <p className="text-sm text-chilli">{error}</p>}
    </>
  );
}
