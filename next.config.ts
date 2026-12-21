import type { NextConfig } from "next";

/**
 * Every URL the old sites used, mapped to its new page (AUDIT.md, section 2).
 * Next.js strips a trailing slash first, so "/about-us/" arrives here as "/about-us".
 */
const OLD_URLS: Array<[string, string]> = [
  // nationalagrofoods.com (WordPress)
  ["/about-us", "/en/about"],
  ["/motto", "/en/about"],
  ["/vision-mission", "/en/about"],
  ["/value-quality-management", "/en/quality"],
  ["/refined-cotton-seed-oil", "/en/products/cottonseed-oil"],
  ["/refined-soyabean-oil", "/en/products/soyabean-oil"],
  ["/palmolein", "/en/products/palmolein"],
  ["/vanaspati", "/en/products/vanaspati"],
  ["/mustrad-oil", "/en/products/mustard-oil"],
  ["/mustard-oil", "/en/products/mustard-oil"],
  ["/cooking-tips-tricks", "/en/products"],
  ["/health-tips", "/en/products"],
  ["/recipe", "/en/products"],
  ["/contact", "/en/contact"],
  ["/contact-us", "/en/contact"],
  ["/feed", "/en"],
  ["/comments/feed", "/en"],
  ["/author/admin", "/en"],
  // vivalite.in (one-page template)
  ["/about.html", "/en/about"],
  ["/index.html", "/en"],
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  experimental: { globalNotFound: true },
  partialPrefetching: true,

  async redirects() {
    return [
      ...OLD_URLS.map(([source, destination]) => ({ source, destination, permanent: true })),
      // Pages of the first version of this concept, in case an old link is still around.
      { source: "/:lang(en|hi)/dealers/:path*", destination: "/:lang/supply", permanent: false },
      { source: "/:lang(en|hi)/kitchen", destination: "/:lang/products", permanent: false },
    ];
  },

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // Unapproved concept: keep every response out of search engines.
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
      {
        source: "/models/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

export default nextConfig;
