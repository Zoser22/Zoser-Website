import Link from "next/link";
export default function NotFound() {
  return (
    <section className="container page-section">
      <p className="eyebrow">404</p>
      <h1>Page unavailable</h1>
      <p className="prose">Browse the collection to find a product.</p>
      <Link className="button" href="/products/">
        View products
      </Link>
    </section>
  );
}
