// example middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const token = request.cookies.get("accessToken");

  if (!token) {
    const redirectUrl = `/login?redirectTo=${request.nextUrl.pathname}`;
    return NextResponse.redirect(new URL(redirectUrl, request.url));
  }

  return NextResponse.next();
}
export const config = {
  matcher: [
    "/user/:path*",
    "/admin/:path*",
    "/order",
    "/profile",
    "/checkout",
    "/cart-details",
    "/collection-request",
    "/upload-prescription",
    "/dashboard",
  ],
};
