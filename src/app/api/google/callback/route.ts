import { reportProblem } from "@/lib/alerts";
import { timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { adminOrNull } from "@/lib/auth/account";
import { encrypt, exchangeCode, googleConfigured } from "@/lib/google";
import { createAdminClient } from "@/lib/supabase/admin";

/** Google sends the browser back here after the team allows access. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const back = (result: string) =>
    Response.redirect(`${url.origin}/admin/settings?google=${result}`, 303);

  const me = await adminOrNull();
  if (!me) return Response.redirect(`${url.origin}/login`, 303);
  if (!googleConfigured()) return back("missing-keys");

  const jar = await cookies();
  const expected = jar.get("fp-google-state")?.value ?? "";
  jar.delete({ name: "fp-google-state", path: "/api/google" });
  const state = url.searchParams.get("state") ?? "";
  if (
    !expected ||
    expected.length !== state.length ||
    !timingSafeEqual(Buffer.from(expected), Buffer.from(state))
  )
    return back("failed");
  if (url.searchParams.get("error")) return back("cancelled");

  const code = url.searchParams.get("code");
  const result = code
    ? await exchangeCode(code, `${url.origin}/api/google/callback`)
    : null;
  if (!result) return back("no-calendar");

  const { error } = await createAdminClient()
    .from("google_connection")
    .upsert({
      id: 1,
      email: result.email,
      refresh_token_enc: encrypt(result.refreshToken),
      connected_by: me.id,
      connected_at: new Date().toISOString(),
    });
  if (error) {
    reportProblem("google save connection", error);
    return back("failed");
  }
  return back("connected");
}
