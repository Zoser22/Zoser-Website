import { HeroRotation } from "@/components/HeroRotation";
import Link from "next/link";
import { Icon } from "@/components/Icons";
import { ProductCard } from "@/components/ProductCard";
import { featured, offerPath } from "@/lib/catalog";
import campaign from "@/lib/content/black-friday.json";

export default function Home() {
  return (
    <>
      <section className="container hero">
        <HeroRotation/>
        <div className="hero-top">
          <div>
            <p className="eyebrow">
              <span />
              Seasonal offers
            </p>
            <h1>
              Black Friday <em>at ZOSER.</em>
            </h1>
          </div>
          <p className="hero-intro">
            Buy two Double Care Skin Gels and take home a third on us.
          </p>
        </div>
        <Link className="banner" href={offerPath}>
          <img
            src={campaign.hero}
            width="1945"
            height="809"
            fetchPriority="high"
            alt={campaign.altEn}
          />
        </Link>
        <div className="campaign-strip">
          <div className="offer-symbol">
            <Icon name="tag" size={23} />
          </div>
          <div>
            <strong>Double Care Skin Gel</strong>
            <small>50 g Â· Buy 2, get 1 free</small>
          </div>
          <Link href={offerPath} className="button">
            View offer <Icon name="arrow" />
          </Link>
        </div>
      </section>
      <section className="container section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">
              <span />
              Product collection
            </p>
            <h2>Explore the range</h2>
          </div>
          <Link className="text-link" href="/products/">
            All products <Icon name="arrow" />
          </Link>
        </div>
        <div className="card-grid">
          {featured.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </section>
      <section className="container section range-pair">
        {[
          ["Adult range", "adult-vitamins", "Explore adult products"],
          ["Kidsâ€™ range", "kids-vitamins", "Explore kidsâ€™ products"],
        ].map(([title, slug, link], i) => (
          <Link
            className={"range-tile range-" + i}
            key={slug}
            href={"/categories/" + slug + "/"}
          >
            <div>
              <p className="eyebrow">Browse by category</p>
              <h2>{title}</h2>
              <span>
                {link} <Icon name="arrow" />
              </span>
            </div>
            <img
              src={featured[i ? 1 : 2].gallery[0].path}
              alt=""
              loading="lazy"
            />
          </Link>
        ))}
      </section>
      <section className="about-band">
        <div className="container about-row">
          <div>
            <p className="eyebrow">
              <span />
              Our company
            </p>
            <h2>Inspired by patientsâ€™ needs.</h2>
          </div>
          <div>
            <p>
              Rooted in Egypt, ZOSER Pharma brings pharmaceuticals, medical
              nutrition and supplements to the people who need them.
            </p>
            <Link href="/about/" className="text-link">
              About ZOSER <Icon name="arrow" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
