"use client";
import { useState } from "react";
import type { Product } from "@/lib/catalog";
export function Gallery({ product }: { product: Product }) {
  const [index, setIndex] = useState(0);
  return (
    <div className="gallery">
      <img
        className="gallery-main"
        src={product.gallery[index].path}
        alt={product.name + ", image " + (index + 1)}
        width="720"
        height="720"
      />
      <div className="thumbs" aria-label="Product photos">
        {product.gallery.map((image, i) => (
          <button
            key={image.path}
            type="button"
            aria-label={"View photo " + (i + 1)}
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
          >
            <img alt="" src={image.path} width="72" height="72" />
          </button>
        ))}
      </div>
    </div>
  );
}
