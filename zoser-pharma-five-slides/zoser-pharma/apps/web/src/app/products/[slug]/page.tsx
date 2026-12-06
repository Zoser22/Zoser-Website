import Link from "next/link";
import { notFound } from "next/navigation";
import { Gallery } from "@/components/Gallery";
import { AddToCart } from "@/components/AddToCart";
import { Icon } from "@/components/Icons";
import { products, label, price } from "@/lib/catalog";
type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return products.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const p = products.find((x) => x.slug === slug);
  return { title: p ? label(p).title : "Product", description: p?.description };
}
export default async function Page({ params }: Props) {
  const { slug } = await params;
  const product = products.find((p) => p.slug === slug);
  if (!product) notFound();
  const { title, range, pack } = label(product);
  const offer = product.name.startsWith("DOUBLE CARE");
  return (
    <div className="container page-section detail">
      <nav className="crumb" aria-label="Breadcrumb">
        <Link href="/products/">Products</Link>
        <Icon name="chevron" size={13} />
        <Link href={"/categories/" + product.categories[0] + "/"}>{range}</Link>
        <Icon name="chevron" size={13} />
        {title}
      </nav>
      <div className="detail-grid">
        <Gallery key={slug} product={product} />
        <div className="detail-copy">
          <p className="eyebrow">
            <span />
            {range}
          </p>
          <h1>{title}</h1>
          {pack && <p className="pack">{pack}</p>}
          <p className="detail-price">{price(product)}</p>
          <p className="prose">{product.description}</p>
          {offer && (
            <div className="offer-note">
              <Icon name="tag" />
              <div>
                <strong>Black Friday · Buy 2, get 1 free</strong>
                <p>Three 50 g tubes for the price of two.</p>
              </div>
            </div>
          )}
          <AddToCart slug={product.slug} />
          <p className="fine">Prices in EGP. Delivery fee is shown at checkout.</p>
          <details>
            <summary>Product information</summary>
            <p>
              For ingredients, usage instructions and package details, see the{" "}
              <a href={product.source}>official product listing</a>.
            </p>
          </details>
          <details>
            <summary>Ask about this product</summary>
            <p>
              Contact the product team at{" "}
              <a href="mailto:Admin@zoserpharma.com">Admin@zoserpharma.com</a>.
            </p>
          </details>
        </div>
      </div>
    </div>
  );
}
