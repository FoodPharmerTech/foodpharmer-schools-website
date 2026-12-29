import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { renderEmail } from "@/lib/email/layout";
import { describeError, isHarmless, problemId } from "@/lib/problem";

type Row = { key: string; kind: string };
const log = vi.hoisted(() => ({ rows: [] as Row[], down: false }));

/** A pretend email_log table. */
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({
    from: () => ({
      select: () => ({
        eq: (_: string, kind: string) => ({
          gte: async () =>
            log.down
              ? { error: new Error("fetch failed") }
              : { count: log.rows.filter((r) => r.kind === kind).length },
        }),
      }),
      insert: async (row: Row) => {
        if (log.rows.some((r) => r.key === row.key))
          return { error: { code: "23505" } };
        log.rows.push(row);
        return { error: null };
      },
    }),
  }),
}));

const sent = vi.fn<
  (url: string, init: { body: string }) => Promise<{ ok: true }>
>(async () => ({
  ok: true,
}));

beforeEach(() => {
  vi.resetModules();
  log.rows = [];
  log.down = false;
  sent.mockClear();
  vi.stubGlobal("fetch", sent);
  vi.stubEnv("VERCEL_ENV", "production");
  vi.stubEnv("BREVO_API_KEY", "test");
  vi.stubEnv("EMAIL_FROM", "site@school.in");
  vi.stubEnv("ALERT_EMAILS", "team@school.in");
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const alert = async (where: string, error: unknown) =>
  (await import("@/lib/alerts")).sendAlert({ where, error });

test("the same problem is emailed once a day", async () => {
  await alert("registerSchool", new Error("Row 12 failed"));
  await alert("registerSchool", new Error("Row 13 failed"));
  expect(sent).toHaveBeenCalledTimes(1);
  await alert("joinSchool", new Error("Row 12 failed"));
  expect(sent).toHaveBeenCalledTimes(2);
  expect(sent.mock.calls[0][1].body).toContain("team@school.in");
});

test("a bad day never sends more than 10", async () => {
  for (const part of "abcdefghijklmnop") await alert(part, "Broken");
  expect(sent).toHaveBeenCalledTimes(10);
});

test("the team still hears about it, once, when the database is down", async () => {
  log.down = true;
  await alert("registerSchool", "Broken");
  await alert("joinSchool", "Also broken");
  expect(sent).toHaveBeenCalledTimes(1);
});

test("nothing is sent from a computer or a preview link", async () => {
  vi.stubEnv("VERCEL_ENV", "preview");
  await alert("registerSchool", "Broken");
  expect(sent).not.toHaveBeenCalled();
  expect(log.rows).toEqual([]);
});

test("alerts never contain people's details or keys", () => {
  const text = describeError({
    code: "23505",
    message: `duplicate asha.rao@school.in +91 98765 43210 token=${"a1B2".repeat(12)}`,
    details: "Key (full_name)=(Asha Rao) already exists",
  });
  expect(text).toBe("23505: duplicate [email] [number] [hidden]");
});

test("the same problem has the same id; harmless ones are skipped", () => {
  expect(problemId("a", "Row 12")).toBe(problemId("a", "Row 7"));
  expect(problemId("a", "Row 12")).not.toBe(problemId("b", "Row 12"));
  expect(isHarmless({ message: "Failed to find Server Action" })).toBe(true);
  expect(isHarmless(new Error("fetch failed"))).toBe(false);
});

test("what schools type can't add code to an email", () => {
  const { html } = renderEmail({
    subject: "Hello",
    preview: "",
    title: "<script>alert(1)</script>",
    body: [{ facts: [["School", "<b>Sunrise</b>"]] }],
    contact: { email: null, phone: null },
  });
  expect(html).not.toContain("<script>");
  expect(html).toContain("&lt;b&gt;Sunrise&lt;/b&gt;");
});
