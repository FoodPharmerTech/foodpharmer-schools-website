"use client";

import type { CSSProperties } from "react";
import ErrorPage from "./error";
import "./globals.css";

/**
 * Only when the frame around every page breaks. It replaces the whole
 * document, so it uses the phone's or computer's own fonts.
 */
const fonts = {
  "--font-playfair": "Georgia",
  "--font-instrument": "system-ui",
  "--font-bebas": "Impact",
} as CSSProperties;

export default function GlobalError(props: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <html lang="en" style={fonts} className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <ErrorPage {...props} />
      </body>
    </html>
  );
}
