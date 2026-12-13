import type { Metadata } from "next";
import { notFound } from "next/navigation";

// Always a 404, so there is no instant navigation to validate.
export const instant = false;

export const metadata: Metadata = { title: "Page not found / पेज नहीं मिला" };

/** Any unknown path inside a language section shows that section's 404, with the site header. */
export default function UnknownPage() {
  notFound();
}
