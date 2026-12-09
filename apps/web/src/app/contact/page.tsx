import { Icon } from "@/components/shared/Icons";
export const metadata = { title: "Contact" };
export default function Contact() {
  return (
    <section className="container page-section">
      <p className="eyebrow">
        <span />
        ZOSER Pharma
      </p>
      <h1>Contact our team</h1>
      <div className="contact-grid">
        <div>
          <h2>General enquiries</h2>
          <p>For company, distribution and partnership enquiries.</p>
          <a className="contact-link" href="mailto:info@zoserpharma.com">
            info@zoserpharma.com
          </a>
          <a href="tel:+20222749277">+20 2 2274 9277</a>
          <a href="tel:+201113352056">+20 111 335 2056</a>
        </div>
        <div>
          <h2>Product enquiries</h2>
          <p>
            For questions about a product or to report a side effect, contact
            the product team.
          </p>
          <a className="contact-link" href="mailto:Admin@zoserpharma.com">
            Admin@zoserpharma.com
          </a>
        </div>
        <div>
          <h2>Head office</h2>
          <p>
            93 Farid Semeka
            <br />
            Floor 4, apartment 402
            <br />
            Egypt
          </p>
        </div>
      </div>
      <a className="button" href="https://www.zoserpharma.com/contact-us">
        Open official contact form <Icon name="out" />
      </a>
    </section>
  );
}
