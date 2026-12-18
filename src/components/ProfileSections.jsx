import { contactLinks, experience, toolkit } from '../data/profile.js';
import SectionHeader from './SectionHeader.jsx';

export function Experience() {
  return (
    <section id="experience" className="experience section" tabIndex={-1} aria-labelledby="experience-title">
      <div className="wrap">
        <SectionHeader id="experience-title" label="EXPERIENCE" title="Building, shipping, teaching" />
        <div className="timeline">
          {experience.map(({ label, title, organization, points, description }) => (
            <article className="timeline-row reveal" key={title}>
              <div className="time-label">{label.toUpperCase()}</div>
              <div>
                <h3>{title}</h3><p className="employer">{organization}</p>
                {description && <p>{description}</p>}
                {points && <ul>{points.map((point) => <li key={point}>{point}</li>)}</ul>}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Toolkit() {
  return (
    <section className="wrap section" id="toolkit" tabIndex={-1} aria-labelledby="toolkit-title">
      <SectionHeader id="toolkit-title" label="TOOLS I USE" title="Engineering toolkit" description="From application code and data modeling to shipping and maintaining a release." />
      <div className="skills">
        {toolkit.map(({ icon, tone, title, description }) => (
          <article className="skill reveal" key={title}><span className={'skill-icon ' + tone} aria-hidden="true">{icon}</span><h3>{title}</h3><p>{description}</p></article>
        ))}
      </div>
    </section>
  );
}

export function Contact() {
  return (
    <section className="wrap section" id="contact" tabIndex={-1} aria-labelledby="contact-title">
      <div className="contact reveal">
        <div><p className="kicker">CONTACT</p><h2 id="contact-title">Have a project in mind?</h2><p>Reach out about backend engineering, full-stack work, or technical collaboration.</p></div>
        <div className="contact-links">
          {contactLinks.map(({ label, text, href }) => <a key={label} href={href}><strong>{label}</strong><span>{text}</span></a>)}
        </div>
      </div>
    </section>
  );
}
