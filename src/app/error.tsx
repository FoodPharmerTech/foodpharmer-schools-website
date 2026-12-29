"use client";

import { useEffect } from "react";
import {
  AccountHeading,
  AccountShell,
} from "@/components/account/account-shell";
import { Button, buttonStyles } from "@/components/brand/button";
import {
  errorCode,
  isOldVersion,
  reportBrowserError,
} from "@/lib/report-browser-error";

/** Shown in place of a page that broke. Colours and fonts still work here. */
export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
    reportBrowserError(error);
  }, [error]);
  const code = errorCode(error);

  return (
    <AccountShell aside="none">
      <title>Something went wrong</title>
      <AccountHeading title="This page didn’t load">
        The problem is on our side. Please try again. If it keeps happening,
        email or call us and we&rsquo;ll help.
      </AccountHeading>
      <div className="flex flex-wrap gap-3">
        <Button
          onClick={() =>
            isOldVersion(error) ? window.location.reload() : retry()
          }
        >
          Try again
        </Button>
        {/* A full page load, so nothing broken is carried over. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className={buttonStyles({ variant: "outline" })}>
          Go to the home page
        </a>
      </div>
      {code && (
        <p className="mt-8 text-sm text-ink-muted">
          Error code, if you contact us: {code}
        </p>
      )}
    </AccountShell>
  );
}
