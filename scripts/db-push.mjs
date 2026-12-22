/**
 * Applies any new files in supabase/migrations/ to the database in
 * DATABASE_URL (.env.local). Already-applied files are skipped: Supabase keeps
 * a list in the database. Usage: npm run db:push   (add -- --dry-run to preview)
 */
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const url = process.env.DATABASE_URL;
if (!url || url.includes("[YOUR-PASSWORD]")) {
  console.error(
    "DATABASE_URL is missing in .env.local (Supabase → Connect → Session pooler, with the database password filled in).",
  );
  process.exit(1);
}

const result = spawnSync(
  "npx",
  ["supabase", "db", "push", `--remote=${url}`, ...process.argv.slice(2)],
  { stdio: "inherit" },
);
process.exit(result.status ?? 1);
