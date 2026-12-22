/**
 * Turns an existing, confirmed account into a Food Pharmer team account, so
 * it can open /admin. Used once for the first team member; after that, add
 * people from Admin → Team.
 *
 *   npm run team:add -- someone@example.com
 *
 * Uses the database in .env.local (NEXT_PUBLIC_SUPABASE_URL and
 * SUPABASE_SECRET_KEY).
 */
import { existsSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const email = (process.argv[2] ?? "").trim().toLowerCase();
if (!email.includes("@")) {
  console.error("Usage: npm run team:add -- someone@example.com");
  process.exit(1);
}

const db = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY,
  { auth: { persistSession: false } },
);

const { data: people, error } = await db
  .from("profiles")
  .select("id, full_name, account_type, phone_verified_at")
  .ilike("email", email);
if (error) throw error;
const person = people[0];
if (!person) {
  console.error(`No account uses ${email}. Sign up on the site first.`);
  process.exit(1);
}
if (!person.phone_verified_at) {
  console.error(
    `${person.full_name} hasn't confirmed their mobile number yet. Finish sign-up first.`,
  );
  process.exit(1);
}
if (person.account_type === "admin") {
  console.log(`${person.full_name} is already on the team.`);
  process.exit(0);
}
const { error: upError } = await db
  .from("profiles")
  .update({
    account_type: "admin",
    role: "team",
    school_id: null,
    joined_school_at: null,
    registered_school: false,
    is_active: true,
  })
  .eq("id", person.id);
if (upError) throw upError;
console.log(`${person.full_name} is now on the team. They can open /admin.`);
