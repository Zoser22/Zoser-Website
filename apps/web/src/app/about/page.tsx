import Link from "next/link";
import brand from "@/lib/content/brand.json";
import { Icon } from "@/components/shared/Icons";
export const metadata = { title: "About us" };
export default function About() {
  return (
    <section className="container page-section">
      <p className="eyebrow">
        <span />
        Our company
      </p>
      <h1>About ZOSER Pharma</h1>
      <div className="editorial">
        <img
          className="wide-photo"
          src="/assets/brand/about/about-2.jpeg"
          alt="ZOSER Pharma company presentation"
        />
        <div className="editorial-grid">
          <h2>Rooted in Egypt.</h2>
          <div>
            <p className="lead">{brand.companyDescription}</p>
            <h3>Our purpose</h3>
            <p>
              We work with healthcare professionals and manufacturing partners
              to bring pharmaceutical and nutritional products to the Egyptian
              market. Patients’ needs guide the products we develop and
              distribute.
            </p>
            <h3>How we work</h3>
            <p>
              Our shared values are responsibility, integrity, achievement,
              courage, respect and transparency.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
