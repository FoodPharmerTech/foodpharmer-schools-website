import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { adminOrNull } from "@/lib/auth/account";
import { GOOGLE_SCOPES, googleConfigured } from "@/lib/google";

/** Team only: sends the browser to Google's "allow access" screen. */
export async function GET(request: Request) {
  const origin = new URL(request.url).origin;
  if (!(await adminOrNull())) return Response.redirect(`${origin}/login`, 303);
  if (!googleConfigured())
    return Response.redirect(
      `${origin}/admin/settings?google=missing-keys`,
      303,
    );

  const state = randomBytes(24).toString("base64url");
  (await cookies()).set("fp-google-state", state, {
    httpOnly: true,
    secure: origin.startsWith("https"),
    sameSite: "lax",
    path: "/api/google",
    maxAge: 600,
  });
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: `${origin}/api/google/callback`,
    response_type: "code",
    scope: GOOGLE_SCOPES.join(" "),
    access_type: "offline",
    prompt: "consent",
    include_granted_scopes: "true",
    state,
  });
  return Response.redirect(
    `https://accounts.google.com/o/oauth2/v2/auth?${params}`,
    303,
  );
}
