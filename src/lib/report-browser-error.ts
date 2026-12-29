/**
 * Tells the team when a page breaks in someone's browser. Sends only the
 * kind of error, the page and where in our code it happened. Never the
 * error's message: on the certificates page it could hold a student's name.
 */

/** An old tab asking for files that a newer version of the site replaced. */
export const isOldVersion = (error: unknown) =>
  error instanceof Error &&
  (error.name === "ChunkLoadError" ||
    /failed to (load chunk|fetch dynamically)|importing a module script/i.test(
      error.message,
    ));

export const errorCode = (error: unknown) =>
  typeof error === "object" && error && "digest" in error
    ? String(error.digest)
    : undefined;

export function reportBrowserError(error: unknown) {
  // Errors with a code came from the server, which has already reported them.
  if (errorCode(error) || isOldVersion(error)) return;
  const isError = error instanceof Error;
  const places = (isError ? (error.stack ?? "") : "")
    .split("\n")
    .flatMap((line) => line.match(/[\w.~-]+\.js:\d+:\d+/) ?? [])
    .slice(0, 3);
  void fetch("/api/report-error", {
    method: "POST",
    keepalive: true,
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      name: isError ? error.name : typeof error,
      page: window.location.pathname,
      places,
    }),
  }).catch(() => {});
}
