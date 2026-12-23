"use client";

import { useState, useTransition } from "react";
import { sendTestEmail } from "@/app/actions/admin";
import { Button } from "@/components/brand/button";
import { Notice } from "@/components/forms/fields";

export function EmailTest() {
  const [busy, start] = useTransition();
  const [result, setResult] = useState<{ ok: boolean; text: string }>();
  return (
    <>
      {result && (
        <Notice tone={result.ok ? "info" : "error"}>{result.text}</Notice>
      )}
      <Button
        variant="outline"
        className="justify-self-start"
        disabled={busy}
        onClick={() =>
          start(async () => {
            const r = await sendTestEmail();
            setResult(
              r.ok
                ? {
                    ok: true,
                    text: "Sent. Check your inbox, and your spam folder too.",
                  }
                : { ok: false, text: r.error },
            );
          })
        }
      >
        {busy ? "Sending…" : "Send me a test email"}
      </Button>
    </>
  );
}
