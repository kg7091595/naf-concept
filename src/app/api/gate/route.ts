import { NextResponse, type NextRequest } from "next/server";
import { GATE_COOKIE, GATE_MAX_AGE, gateToken, safeNext, sameString } from "@/lib/gate";
import { hasLocale } from "@/content/i18n";

export async function POST(req: NextRequest) {
  const form = await req.formData();
  const passcode = String(form.get("passcode") ?? "");
  const langRaw = String(form.get("lang") ?? "en");
  const lang = hasLocale(langRaw) ? langRaw : "en";
  const next = safeNext(String(form.get("next") ?? ""), `/${lang}`);
  const back = (code: string) => {
    const url = new URL(`/${lang}/gate`, req.url);
    url.searchParams.set("next", next);
    url.searchParams.set("e", code);
    return NextResponse.redirect(url, 303);
  };

  const pass = process.env.CONCEPT_PASSCODE;
  if (!pass) return back("setup");
  const [given, expected] = await Promise.all([gateToken(passcode), gateToken(pass)]);
  if (!sameString(given, expected)) return back("wrong");

  const res = NextResponse.redirect(new URL(next, req.url), 303);
  res.cookies.set(GATE_COOKIE, expected, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: GATE_MAX_AGE,
  });
  return res;
}
