// Makes a demo school with a principal account, for trying the site as a
// school. Writes the login to test-school-login.local.txt (not committed).
// Run: npm run test:school    Remove: npm run test:school -- --remove
import { randomInt } from "node:crypto";
import { writeFileSync, rmSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

process.loadEnvFile(".env.local");
const db = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY,
  { auth: { persistSession: false } },
);
const EMAIL = "demo.principal@example.com";
const SCHOOL = "Demo Public School (test)";
const FILE = "test-school-login.local.txt";

async function remove() {
  await db.from("schools").delete().eq("name", SCHOOL);
  const { data } = await db.from("profiles").select("id").eq("email", EMAIL);
  for (const p of data ?? []) {
    await db.from("profiles").delete().eq("id", p.id);
    await db.auth.admin.deleteUser(p.id);
  }
}

await remove();
if (process.argv.includes("--remove")) {
  rmSync(FILE, { force: true });
  console.log("Demo school and its login removed.");
  process.exit(0);
}

const abc = "abcdefghjkmnpqrstuvwxyz23456789";
const part = () =>
  Array.from({ length: 4 }, () => abc[randomInt(abc.length)]).join("");
const password = `${part()}-${part()}-${part()}`;
const now = new Date().toISOString();

const { data: user, error } = await db.auth.admin.createUser({
  email: EMAIL,
  password,
  email_confirm: true,
});
if (error) throw error;
const id = user.user.id;
const { error: e1 } = await db.from("profiles").insert({
  id,
  full_name: "Demo Principal",
  email: EMAIL,
  phone: "9000000101",
  role: "principal",
  consent_at: now,
  phone_verified_at: now,
  registered_school: true,
});
if (e1) throw e1;
const { data: school, error: e2 } = await db
  .from("schools")
  .insert({
    name: SCHOOL,
    area: "Andheri West",
    city: "Mumbai",
    state: "Maharashtra",
    pincode: "400053",
    created_by: id,
    details: { board: "cbse", medium: "english", students: "600" },
  })
  .select("id")
  .single();
if (e2) throw e2;
await db.from("school_private").insert({
  school_id: school.id,
  answers: { dmIsMe: true, coordinator: "me" },
});
await db
  .from("profiles")
  .update({ school_id: school.id, joined_school_at: now })
  .eq("id", id);

writeFileSync(
  FILE,
  `Demo school login (test only, not real)\n\nSchool:   ${SCHOOL}\nEmail:    ${EMAIL}\nPassword: ${password}\n\nLog in at /login with "Password". Remove with: npm run test:school -- --remove\n`,
);
console.log(`Demo school ready. Login saved in ${FILE}`);
