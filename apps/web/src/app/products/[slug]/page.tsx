import Link from "next/link";
import { notFound } from "next/navigation";
import { Gallery } from "@/components/store/catalog/Gallery";
import { ProductPurchase } from "@/components/store/catalog/ProductPurchase";
import { Icon } from "@/components/shared/Icons";
import { products, label } from "@/lib/catalog";
import { PRODUCT_AR_COPY, PRODUCT_DETAILS } from "@/lib/product-details";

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
  const coreSlug = product.slug.replace(/-1$/, "");
  const arCopy = PRODUCT_AR_COPY[coreSlug];
  const details = PRODUCT_DETAILS[coreSlug] ?? [];

  return (
    <div className="container page-section detail">
      <nav className="crumb" aria-label="Breadcrumb">
        <Link href="/products/">Products</Link>
        <Icon name="chevron" size={13} />
        <Link href={"/categories/" + product.categories[0] + "/"}>{range}</Link>
        <Icon name="chevron" size={13} />
        <span>{title}</span>
      </nav>
      <div className="detail-grid">
        <Gallery key={slug} product={product} />
        <ProductPurchase
          slug={product.slug}
          image={product.gallery[0].path}
          title={arCopy ? arCopy.title : title}
          pack={arCopy ? arCopy.pack : pack}
          range={range}
          basePrice={product.listedPrice.amount}
          description={arCopy ? arCopy.description : product.description}
          source={product.source}
          details={details}
        />
      </div>
    </div>
  );
}
