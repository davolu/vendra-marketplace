import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

/**
 * Role-based route protection.
 *  - /account/* -> BUYER space (orders, wishlist)
 *  - /seller/*  -> SELLER space (products, inventory, orders, earnings)
 *  - /admin/*   -> ADMIN back-office (sellers, orders, commission, stats)
 * `secret` falls back to a demo value so protected routes work immediately
 * on a fresh deploy; set NEXTAUTH_SECRET in production. Must match auth.ts.
 */
function home(role?: string) {
  if (role === "SELLER") return "/seller";
  if (role === "ADMIN") return "/admin";
  if (role === "BUYER") return "/account";
  return "/login";
}

export default withAuth(
  function middleware(req) {
    const { pathname } = req.nextUrl;
    const role = req.nextauth.token?.role as string | undefined;

    const space = pathname.startsWith("/account")
      ? "BUYER"
      : pathname.startsWith("/seller")
      ? "SELLER"
      : pathname.startsWith("/admin")
      ? "ADMIN"
      : null;

    if (space && role && role !== space) {
      return NextResponse.redirect(new URL(home(role), req.url));
    }
    return NextResponse.next();
  },
  {
    pages: { signIn: "/login" },
    callbacks: { authorized: ({ token }) => !!token },
    secret: process.env.NEXTAUTH_SECRET || "vendra-marketplace-demo-secret-change-me",
  }
);

export const config = {
  matcher: ["/account/:path*", "/seller/:path*", "/admin/:path*"],
};
