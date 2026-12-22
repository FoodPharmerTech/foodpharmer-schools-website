import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";

/**
 * Keeps the login session fresh. Supabase sessions expire after an hour and
 * are renewed with a refresh token; this runs before account pages so the
 * renewed cookies reach the browser. It does not decide who may see what:
 * each page and server action checks that itself.
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return response;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet)
          request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet)
          response.cookies.set(name, value, options);
      },
    },
  });
  // Checks the token locally (no call to the login service unless it has
  // expired and needs renewing).
  await supabase.auth.getClaims();
  return response;
}

export const config = {
  // Only pages that use a login.
  matcher: ["/admin/:path*", "/dashboard/:path*", "/signup/:path*", "/login"],
};
