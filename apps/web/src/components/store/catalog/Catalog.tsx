"use client";
import { useEffect, useState } from "react";
import { products, label, categories, type Category } from "@/lib/catalog";
import { ProductCard } from "@/components/store/catalog/ProductCard";
import { Icon } from "@/components/shared/Icons";
export function Catalog({
  category,
  title,
}: {
  category?: Category;
  title: string;
}) {
  const [query, setQuery] = useState("");
  const [range, setRange] = useState<string>(category ?? "all");
  const [sort, setSort] = useState("featured");
  useEffect(() => {
    const read = () =>
      setQuery(new URLSearchParams(location.search).get("q") ?? "");
    read();
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, []);
  const matches = products.filter(
    (p) =>
      (range === "all" || p.categories.includes(range)) &&
      [label(p).title, label(p).pack, p.name]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  if (sort === "low" || sort === "high")
    matches.sort(
      (a, b) =>
        (a.listedPrice.amount - b.listedPrice.amount) *
        (sort === "low" ? 1 : -1),
    );
  if (sort === "name")
    matches.sort((a, b) => label(a).title.localeCompare(label(b).title));
  return (
    <section className="container page-section">
      <p className="eyebrow">
        <span />
        ZOSER Pharma
      </p>
      <h1>{title}</h1>
      <div className="catalog-tools">
        <label className="search-input">
          <Icon name="search" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products"
            aria-label="Search products"
          />
        </label>
        <label className="sort">
          Sort by{" "}
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="featured">Featured</option>
            <option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option>
            <option value="name">Name: A to Z</option>
          </select>
        </label>
      </div>
      <div className="filter-row">
        {!category && (
          <div className="chips">
            {Object.entries({ all: "All products", ...categories }).map(
              ([key, name]) => (
                <button
                  key={key}
                  aria-pressed={range === key}
                  onClick={() => setRange(key)}
                >
                  {name}
                </button>
              ),
            )}
          </div>
        )}
        <span role="status">
          {matches.length} {matches.length === 1 ? "listing" : "listings"}
        </span>
      </div>
      {matches.length ? (
        <div className="card-grid">
          {matches.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      ) : (
        <div className="empty">
          <h2>No matching products</h2>
          <p>Try another product name or clear your filters.</p>
          <button
            className="button"
            onClick={() => {
              setQuery("");
              setRange(category ?? "all");
            }}
          >
            Clear filters
          </button>
        </div>
      )}
    </section>
  );
}
