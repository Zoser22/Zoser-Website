import Link from "next/link";
import { label, price, type Product } from "@/lib/catalog";
import { Icon } from "./Icons";
export function ProductCard({ product }: { product: Product }) {
  const { title, pack, range } = label(product);
  return (
    <article className="card">
      <Link href={"/products/" + product.slug + "/"} className="card-link">
        <div className="card-photo">
          <img
            loading="lazy"
            width="480"
            height="480"
            src={product.gallery[0].path}
            alt={title + " packaging"}
          />
          {product.name.startsWith("DOUBLE CARE") && (
            <span className="offer-tag">2 + 1 offer</span>
          )}
        </div>
        <div className="card-meta">
          <span>{range}</span>
          {pack && <span>{pack}</span>}
        </div>
        <h3>{title}</h3>
        <div className="card-foot">
          <strong>{price(product)}</strong>
          <span className="round">
            <Icon name="arrow" size={16} />
          </span>
        </div>
      </Link>
    </article>
  );
}
