import { NextResponse, type NextRequest } from "next/server";
import { GATE_COOKIE, gateToken, sameString } from "@/lib/gate";
import { defaultLocale, hasLocale } from "@/content/i18n";

function preferredLocale(req: NextRequest) {
  const accept = req.headers.get("accept-language") ?? "";
  return /^\s*hi\b/i.test(accept) ? "hi" : defaultLocale;
}

export async function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const first = pathname.split("/")[1] ?? "";

  // 1. Every page lives under /en or /hi.
  if (!hasLocale(first)) {
    const url = req.nextUrl.clone();
    url.pathname = `/${preferredLocale(req)}${pathname === "/" ? "" : pathname}`;
    return NextResponse.redirect(url);
  }

  // 2. The gate page itself is open.
  if (pathname === `/${first}/gate`) return NextResponse.next();

  // 3. Everything else needs the access cookie.
  const pass = process.env.CONCEPT_PASSCODE;
  const cookie = req.cookies.get(GATE_COOKIE)?.value ?? "";
  if (pass && cookie && sameString(cookie, await gateToken(pass))) return NextResponse.next();

  const url = req.nextUrl.clone();
  url.pathname = `/${first}/gate`;
  url.search = `?next=${encodeURIComponent(pathname + search)}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip Next internals, the gate API, robots.txt and any file with an extension (images, models).
  matcher: ["/((?!_next/|api/gate|robots\\.txt|.*\\..*).*)"],
};
