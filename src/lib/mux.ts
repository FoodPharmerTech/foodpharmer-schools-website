import "server-only";
import { createPrivateKey, sign } from "node:crypto";
import type { Level } from "@/lib/classes";
import { todayIST } from "@/lib/training";

/**
 * The two class videos on Mux, for juniors and for seniors. Each has a
 * "signed" playback ID, so it only plays with a token made here. Tokens last 4 hours, and never past midnight IST,
 * so a copied link stops working.
 */

const HOURS = 4;

const playbackId = (level: Level) =>
  (level === "junior"
    ? process.env.MUX_JUNIOR_PLAYBACK_ID
    : process.env.MUX_SENIOR_PLAYBACK_ID
  )?.trim();

export const muxConfigured = (level: Level) =>
  Boolean(
    playbackId(level) &&
    process.env.MUX_SIGNING_KEY_ID &&
    process.env.MUX_SIGNING_PRIVATE_KEY,
  );

export type ClassVideo = {
  playbackId: string;
  tokens: { playback: string; thumbnail: string; storyboard: string };
};

const encode = (value: object) =>
  Buffer.from(JSON.stringify(value)).toString("base64url");

/** When a token made now stops working, in seconds since 1970. */
export function tokenExpiry(now = new Date()) {
  const midnight = Date.parse(`${todayIST(now)}T23:59:59+05:30`);
  return Math.floor(
    Math.min(now.getTime() + HOURS * 3_600_000, midnight) / 1000,
  );
}

/** Throws if the signing key isn't a real key. */
export function signClassVideo(level: Level, now = new Date()): ClassVideo {
  const id = playbackId(level)!;
  const kid = process.env.MUX_SIGNING_KEY_ID!.trim();
  // Mux gives the key as base64; the downloaded file is plain PEM.
  const raw = process.env.MUX_SIGNING_PRIVATE_KEY!.trim();
  const key = createPrivateKey(
    raw.startsWith("-----")
      ? raw.replaceAll("\\n", "\n")
      : Buffer.from(raw, "base64").toString("utf8"),
  );
  const exp = tokenExpiry(now);
  // "v" plays the video, "t" is its picture, "s" the previews on the bar.
  const token = (aud: "v" | "t" | "s") => {
    const body = `${encode({ alg: "RS256", typ: "JWT", kid })}.${encode({ sub: id, aud, exp, kid })}`;
    return `${body}.${sign("sha256", Buffer.from(body), key).toString("base64url")}`;
  };
  return {
    playbackId: id,
    tokens: {
      playback: token("v"),
      thumbnail: token("t"),
      storyboard: token("s"),
    },
  };
}
