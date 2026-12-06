import { Icon } from "@/components/Icons";
export const metadata = { title: "Careers" };
export default function Careers() {
  return (
    <section className="container page-section">
      <p className="eyebrow">
        <span />
        Careers
      </p>
      <h1>Work with ZOSER</h1>
      <div className="career-grid">
        <img src="/brand/home-13.jpg" alt="ZOSER Pharma careers" />
        <div>
          <h2>Join the team</h2>
          <p className="prose">
            Interested in working with ZOSER Pharma? Use our official
            application form to tell the team which position interests you, when
            you can start, and where to find your résumé.
          </p>
          <a className="button" href="https://www.zoserpharma.com/careers">
            Open job application <Icon name="out" />
          </a>
          <p className="fine">
            For recruitment enquiries, email{" "}
            <a href="mailto:hr@zoserpharma.com">hr@zoserpharma.com</a>.
          </p>
        </div>
      </div>
    </section>
  );
}
