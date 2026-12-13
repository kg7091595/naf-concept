import type { Metadata } from "next";
import Link from "next/link";
import { fontVars } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Page not found | National Agro Foods (concept)",
  robots: { index: false, follow: false },
};

/** For URLs that match no route at all. Both languages, since the locale is unknown here. */
export default function GlobalNotFound() {
  return (
    <html lang="en" className={fontVars}>
      <body>
        <p className="concept">Concept proposal by Divora. Not the official website of National Agro Foods.</p>
        <main className="gate">
          <div className="gate-card">
            <h1>Page not found</h1>
            <p>This page does not exist. It may have moved when the site was rebuilt.</p>
            <p lang="hi" style={{ marginTop: ".75rem" }}>
              यह पेज मौजूद नहीं है।
            </p>
            <div className="actions" style={{ marginTop: "1.25rem" }}>
              <Link className="btn btn-solid" href="/en">
                Go to the home page
              </Link>
              <Link className="btn btn-line" href="/hi" lang="hi">
                होम पेज
              </Link>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
