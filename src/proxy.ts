import { NextResponse, type NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

/**
 * Signed-in pages (the (dashboard) route group) answer a redirect to /sign-in
 * from the server when the request carries no valid session, instead of an
 * empty loading page followed by a redirect in the browser. The client check
 * in src/app/(dashboard)/layout.tsx stays as a second line.
 *
 * The session is the NextAuth JWT, decoded with the same secret as the API
 * routes. Both cookie names are tried, so a difference between how this
 * request and the sign-in route detect https cannot lock a user out.
 */
export async function proxy(request: NextRequest) {
  const secret = process.env.NEXTAUTH_SECRET ?? process.env.AUTH_SECRET;
  // Without a secret no session can be read here; the client check decides.
  if (!secret) return NextResponse.next();

  for (const secureCookie of [true, false]) {
    const token = await getToken({ req: request, secret, secureCookie });
    if (token) return NextResponse.next();
  }
  return NextResponse.redirect(new URL("/sign-in", request.url));
}

// Literal list (read at build time). Kept equal to SESSION_PREFIXES in
// src/components/providers.tsx by tests/signed-in-redirect.test.ts.
export const config = {
  matcher: [
    "/admin",
    "/admin/:path*",
    "/documents",
    "/documents/:path*",
    "/my-skills",
    "/my-skills/:path*",
    "/onboarding",
    "/onboarding/:path*",
    "/publisher-setup",
    "/publisher-setup/:path*",
    "/reviews",
    "/reviews/:path*",
    "/settings",
    "/settings/:path*",
    "/setup",
    "/setup/:path*",
  ],
};
