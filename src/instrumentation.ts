import type { Instrumentation } from "next";

/** Next.js calls this for every error on the server that nothing caught. */
export const onRequestError: Instrumentation.onRequestError = async (
  error,
  request,
  context,
) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (process.env.NEXT_PHASE === "phase-production-build") return;
  const { sendAlert } = await import("@/lib/alerts");
  await sendAlert({
    where: context.routePath,
    error,
    // Without anything after "?", which can hold what a visitor typed.
    page: request.path.split("?")[0],
    code:
      typeof error === "object" && error && "digest" in error
        ? String(error.digest)
        : undefined,
  });
};
