import { site } from "../data/site";
import Icon from "./Icon";

// Shared footer: brand blurb | Contact Us | Connect + copyright bar.
export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div>
          <div className="footer__brand">
            <img src="/assets/img/logo.svg" alt="Cognexa logo" width="32" height="32" />
            <span>Cognexa</span>
          </div>
          <p>{site.fullName}. {site.tagline}</p>
        </div>

        <div>
          <h4>Contact Us</h4>
          <ul>
            <li><span className="ci-inline"><Icon name="pin" size={16} /></span>
              <span>{site.address.join(" ")}</span></li>
            <li><span className="ci-inline"><Icon name="phone" size={16} /></span>
              <a href={`tel:${site.phoneHref}`}>{site.phone}</a></li>
            <li><span className="ci-inline"><Icon name="mail" size={16} /></span>
              <a href={`mailto:${site.email}`}>{site.email}</a></li>
          </ul>
        </div>

        <div>
          <h4>Connect</h4>
          <div className="footer__social">
            {site.socials.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noreferrer noopener" aria-label={s.label}>
                <Icon name={s.icon} size={18} />
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="footer__bar">© {year} Cognexa. All rights reserved.</div>
    </footer>
  );
}
