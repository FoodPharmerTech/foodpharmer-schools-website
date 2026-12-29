import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";

/**
 * One school's whole journey, from sign-up to certificates, as a teacher
 * would click through it. It makes its own school and account, and removes
 * them afterwards. The team's part (confirming, marking as done) is written
 * to the database directly, so no calendar invite or email is ever sent.
 */

process.loadEnvFile(".env.local");
const db = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!,
  { auth: { persistSession: false } },
);
const EMAIL = "journey.test@example.com";
const SCHOOL = "Journey Test School (automatic)";

async function removeTestSchool() {
  const { data } = await db.from("profiles").select("id").eq("email", EMAIL);
  for (const { id } of data ?? []) {
    await db.from("schools").delete().eq("name", SCHOOL).eq("created_by", id);
    await db.from("profiles").delete().eq("id", id);
    await db.auth.admin.deleteUser(id);
  }
  await db.from("phone_codes").delete().eq("phone", EMAIL);
}

test.beforeAll(removeTestSchool);
test.afterAll(removeTestSchool);

const inDays = (n: number) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(
    new Date(Date.now() + n * 86_400_000),
  );

test("from sign-up to certificates", async ({ page }) => {
  await test.step("signed out, the dashboard asks for a login", async () => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login/);
  });

  await test.step("sign up and confirm the email", async () => {
    await page.goto("/signup");
    await page.getByLabel("Full name").fill("Journey Test");
    await page.getByLabel(/^Email/).fill(EMAIL);
    await page.getByLabel("Mobile number").fill("9000000199");
    await page.getByLabel("Your role").selectOption("teacher");
    await page.getByLabel("School name").fill(SCHOOL);
    await page.locator("#su-password").fill(crypto.randomUUID());
    await page.locator("#consent").check();
    await page.getByRole("button", { name: "Continue" }).click();
    const code = page.getByText("Test mode").locator("strong");
    await page.locator("#code").fill(await code.innerText());
    await page.getByRole("button", { name: "Confirm email" }).click();
    await expect(page).toHaveURL(/\/signup\/school$/);
  });

  await test.step("register the school", async () => {
    await page.goto("/signup/school/new");
    await page.locator("#rs-schoolName").fill(SCHOOL);
    await page.locator("#rs-state").selectOption("Maharashtra");
    await page.locator("#rs-city").fill("Mumbai");
    await page.locator("#rs-area").fill("Andheri West");
    await page.locator("#rs-pincode").fill("400053");
    await page.getByText("CBSE", { exact: true }).click();
    await page.getByText("English", { exact: true }).click();
    await page.getByText(/^This is me/).click();
    await page.getByText("Same as the decision maker").click();
    await page.getByText("Classes 6 to 8").click();
    await page.locator('form button[type="submit"]').click();
    // Asked only if a school with a similar name is already registered.
    const different = page.getByRole("button", { name: "No, mine is" });
    await expect(
      different.or(page.getByRole("button", { name: "Log out" })).first(),
    ).toBeVisible();
    if (await different.isVisible()) await different.click();
    await expect(page).toHaveURL(/\/dashboard$/);
  });

  await test.step("book training and a class day", async () => {
    await page.goto("/dashboard/training");
    await page.locator("#tr-date-0").fill(inDays(4));
    await page.locator("#tr-time-0").selectOption("10:00");
    await page.locator("#tr-day-0").fill(inDays(6));
    const classSix = page.getByLabel("Class 6", { exact: true });
    await classSix.check({ force: true });
    await page
      .getByRole("button", { name: "Book training and class day" })
      .click();
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(
      page.getByText("Opens after your Teacher's Training Session"),
    ).toBeVisible();
  });

  const { data: school } = await db
    .from("schools")
    .select("id")
    .eq("name", SCHOOL)
    .single();
  const update = async (table: string, values: object) => {
    const { error } = await db
      .from(table)
      .update(values)
      .eq("school_id", school!.id);
    expect(error).toBeNull();
    await page.goto("/dashboard");
  };

  await test.step("documents open once training is done", async () => {
    await update("training_requests", {
      status: "completed",
      confirmed_start: new Date().toISOString(),
    });
    await page.getByRole("link", { name: "Open school documents" }).click();
    await expect(page).toHaveURL(/\/dashboard\/documents/);
    await expect(page.locator("h1:visible")).toBeVisible();
  });

  await test.step("the video opens on the class day only", async () => {
    await page.goto("/dashboard");
    const watch = page.getByRole("link", { name: "Watch the class video" });
    await expect(page.getByText(/video opens on your class day/)).toBeVisible();
    await expect(watch).toHaveCount(0);
    await update("class_days", { class_date: inDays(0) });
    await watch.click();
    await expect(page).toHaveURL(/\/dashboard\/video/);
    await expect(page.locator("h1:visible")).toBeVisible();
  });

  await test.step("certificates open after the class", async () => {
    await update("class_days", { status: "held" });
    await page.getByRole("link", { name: "Make certificates" }).click();
    await page.locator("#attended").fill("2");
    await page.locator("#cert-list").setInputFiles({
      name: "students.csv",
      mimeType: "text/csv",
      buffer: Buffer.from("Name,Class,Section\nAsha Rao,6,A\nRavi Das,6,B\n"),
    });
    // Students' names must never leave the browser.
    const sent: string[] = [];
    page.on("request", (r) => sent.push(r.url() + (r.postData() ?? "")));
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "Make 2 certificates" }).click();
    const pdf = await readFile(await (await download).path());
    expect(pdf.subarray(0, 4).toString()).toBe("%PDF");
    expect(sent.join()).not.toMatch(/Asha|Ravi/);
    await expect(page.getByText("2 certificates ready")).toBeVisible();
  });
});
