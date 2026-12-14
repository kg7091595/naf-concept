import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, hasLocale } from "@/content/i18n";

function preferredLocale(req: NextRequest) {
  const accept = req.headers.get("accept-language") ?? "";
  return /^\s*hi\b/i.test(accept) ? "hi" : defaultLocale;
}

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const first = pathname.split("/")[1] ?? "";

  // 1. Every page lives under /en or /hi.
  if (!hasLocale(first)) {
    const url = req.nextUrl.clone();
    url.pathname = `/${preferredLocale(req)}${pathname === "/" ? "" : pathname}`;
    return NextResponse.redirect(url);
  }

  // 2. The site is open to anyone with the link (still noindex, see the layout and robots.txt).
  return NextResponse.next();
}

export const config = {
  // Skip Next internals, API routes, robots.txt and any file with an extension (images, models).
  matcher: ["/((?!_next/|api/|robots\\.txt|.*\\..*).*)"],
};
