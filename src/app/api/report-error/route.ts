import { after } from "next/server";
import { sendAlert } from "@/lib/alerts";

/**
 * A page broke in someone's browser (see lib/report-browser-error.ts).
 * Anyone can call this, so it accepts only short, plain text from our own
 * pages, and the number of alert emails a day is limited.
 */
export async function POST(request: Request) {
  if (request.headers.get("sec-fetch-site") !== "same-origin")
    return new Response(null, { status: 403 });
  const text = await request.text();
  let body: { name?: unknown; page?: unknown; places?: unknown };
  try {
    if (text.length > 2_000) throw new Error();
    body = JSON.parse(text) ?? {};
  } catch {
    return new Response(null, { status: 400 });
  }
  const plain = (v: unknown, max: number) =>
    String(v ?? "")
      .replace(/[^\w ./:~-]/g, "")
      .slice(0, max);
  const places = (Array.isArray(body.places) ? body.places : [])
    .slice(0, 3)
    .map((p) => plain(p, 80));
  const page = plain(body.page, 120);
  const error = `${plain(body.name, 40) || "Error"} at ${places.join(", ") || "unknown place"}`;
  console.error("[browser]", page, error);
  after(() =>
    sendAlert({
      where: "A visitor's browser",
      error,
      page,
      kind: "alert-browser",
    }),
  );
  return new Response(null, { status: 204 });
}
