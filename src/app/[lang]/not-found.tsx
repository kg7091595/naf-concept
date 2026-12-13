import Link from "next/link";

/** Shown when a page in a language section calls notFound(), such as an unknown product. */
export default function NotFound() {
  return (
    <section className="gate">
      <div className="gate-card">
        <h1>Page not found</h1>
        <p>This page does not exist. It may have moved when the site was rebuilt.</p>
        <p lang="hi" style={{ marginTop: ".75rem" }}>
          यह पेज मौजूद नहीं है।
        </p>
        <div className="actions" style={{ marginTop: "1.25rem" }}>
          <Link className="btn btn-solid" href="/en/products">
            See all products
          </Link>
          <Link className="btn btn-line" href="/hi/products" lang="hi">
            सभी उत्पाद
          </Link>
        </div>
      </div>
    </section>
  );
}
