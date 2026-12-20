import usePageMeta from "../hooks/usePageMeta";
import Icon from "../components/Icon";
import { site } from "../data/site";

export default function Contact() {
  usePageMeta("Contact", `Get in touch with ${site.name} — address, email, phone, and socials.`);

  return (
    <>
      <section className="page-banner">
        <div className="container">
          <h1><span className="grad">Contact Us</span></h1>
          <p>Questions, collaborations, or joining the lab — we'd love to hear from you.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="contact-grid">
            <div className="reveal">
              <h2>Get in Touch</h2>
              <div className="rule" style={{ marginLeft: 0 }}></div>
              <ul className="contact-list" style={{ marginTop: 24 }}>
                <li><span className="ci"><Icon name="pin" size={20} /></span>
                  <div><strong>Address</strong>{site.address.map((l, i) => <span key={i} style={{ display: "block" }}>{l}</span>)}</div></li>
                <li><span className="ci"><Icon name="mail" size={20} /></span>
                  <div><strong>Email</strong><a href={`mailto:${site.email}`}>{site.email}</a></div></li>
                <li><span className="ci"><Icon name="phone" size={20} /></span>
                  <div><strong>Phone</strong><a href={`tel:${site.phoneHref}`}>{site.phone}</a></div></li>
              </ul>
              <h3>Follow us</h3>
              <div className="footer__social" style={{ marginTop: 8 }}>
                {site.socials.map((s) => (
                  <a key={s.label} href={s.href} target="_blank" rel="noreferrer noopener" aria-label={s.label}>
                    <Icon name={s.icon} size={18} />
                  </a>
                ))}
              </div>
            </div>

            <div className="reveal">
              <iframe className="map-embed" title="Cognexa location map" src={site.mapEmbed}
                loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen
                style={{ marginTop: 0, aspectRatio: "4 / 3" }}></iframe>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
