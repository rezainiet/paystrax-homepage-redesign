import { NextResponse, type NextRequest } from "next/server";

const SANDBOX_PREFIXES = [
  "/transactions",
  "/customers",
  "/reports",
  "/payments",
  "/funds",
  "/growth",
  "/developers",
  "/settings",
  "/support",
];

function isSandboxPath(pathname: string): boolean {
  return SANDBOX_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

/**
 * Keep the illustrative merchant sandbox strictly disabled in the public launch build.
 * It can only be enabled in private non-production environments by explicitly setting
 * CIRCUSPAY_ENABLE_PRIVATE_SANDBOX=true.
 */
export function middleware(request: NextRequest) {
  if (!isSandboxPath(request.nextUrl.pathname)) {
    return NextResponse.next();
  }

  const privateSandboxEnabled =
    process.env.NODE_ENV !== "production" &&
    process.env.CIRCUSPAY_ENABLE_PRIVATE_SANDBOX === "true";

  if (privateSandboxEnabled) {
    return NextResponse.next();
  }

  return new NextResponse("Not Found", {
    status: 404,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

export const config = {
  matcher: [
    "/transactions",
    "/transactions/:path*",
    "/customers",
    "/customers/:path*",
    "/reports",
    "/reports/:path*",
    "/payments/:path*",
    "/funds/:path*",
    "/growth/:path*",
    "/developers/:path*",
    "/settings",
    "/settings/:path*",
    "/support",
    "/support/:path*",
  ],
};
