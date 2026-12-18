import { contactLinks } from '../data/profile.js';

export default function Contact() {
  return (
    <section id="contact" className="wrap section" tabIndex={-1} aria-labelledby="contact-title">
      <div className="contact reveal">
        <div>
          <p className="kicker">CONTACT</p>
          <h2 id="contact-title">Have a project in mind?</h2>
          <p>Reach out about backend engineering, full-stack work, or technical collaboration.</p>
        </div>

        <div className="contact-links">
          {contactLinks.map(({ label, text, href }) => (
            <a key={label} href={href}>
              <strong>{label}</strong>
              <span>{text}</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
