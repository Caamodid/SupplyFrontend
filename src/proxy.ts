import { NextRequest, NextResponse } from "next/server";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // ✅ Public routes (NO AUTH REQUIRED)
  const publicRoutes = ["/signin", "/signup", "/reset-password"];

  if (publicRoutes.some((route) => pathname.startsWith(route))) {
    return NextResponse.next();
  }

  const token = request.cookies.get("access_token")?.value;

  //  If NOT logged in → redirect ALL other pages
  if (!token) {
    return NextResponse.redirect(new URL("/signin", request.url));
  }

  return NextResponse.next();
}

/**
 * 🔥 IMPORTANT
 * This matcher applies proxy to ALL routes
 * except static files & Next internals
 */
export const config = {
  matcher: [
    /*
     * Match all request paths except for:
     * - _next (Next.js internals)
     * - static files
     * - favicon
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
