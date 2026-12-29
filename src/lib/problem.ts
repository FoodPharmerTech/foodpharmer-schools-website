import { createHash } from "node:crypto";

/**
 * Turns an error into a few safe lines for an alert email: no email
 * addresses, phone numbers, codes or keys.
 */

const MAX = 400;

export function withoutPrivateDetails(text: string) {
  return text
    .replace(/[^\s@"'()=<>:]+@[^\s@"'()=<>:]+\.[a-z]{2,}/gi, "[email]")
    .replace(
      /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi,
      "[id]",
    )
    .replace(/[\w+/=.-]{32,}/g, "[hidden]")
    .replace(/\+?\d(?:[\s-]?\d){5,}/g, "[number]")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX);
}

/**
 * What went wrong, in one line. Database errors are plain objects; their
 * `details` are left out because they repeat what people typed.
 */
export function describeError(error: unknown) {
  if (typeof error === "string") return withoutPrivateDetails(error);
  if (typeof error !== "object" || !error) return "Unknown error";
  const { name, code, message } = error as Record<string, unknown>;
  const parts = [name !== "Error" && name, code, message].filter(
    (v) => typeof v === "string" || typeof v === "number",
  );
  return withoutPrivateDetails(parts.join(": ")) || "Unknown error";
}

/** The same for every repeat of a problem, whatever numbers it mentions. */
export const problemId = (where: string, what: string) =>
  createHash("sha256")
    .update(`${where}|${what.replace(/\d+/g, "#")}`)
    .digest("hex")
    .slice(0, 16);

/**
 * Not real problems: a visitor closing the page early, or a page left open
 * while a new version of the site went live.
 */
export function isHarmless(error: unknown) {
  if (typeof error !== "object" || !error) return false;
  const { name, message, code } = error as Record<string, unknown>;
  return (
    name === "AbortError" ||
    name === "ResponseAborted" ||
    code === "ECONNRESET" ||
    /failed to find server action|^aborted$/i.test(String(message ?? ""))
  );
}
