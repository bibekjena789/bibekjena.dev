import { experience } from '../data/profile.js';
import SectionHeader from './SectionHeader.jsx';

export default function Experience() {
  return (
    <section id="experience" className="experience section" tabIndex={-1} aria-labelledby="experience-title">
      <div className="wrap">
        <SectionHeader id="experience-title" label="EXPERIENCE" title="Building, shipping, teaching" />

        <div className="timeline">
          {experience.map(({ label, title, organization, description, points }) => (
            <article className="timeline-row reveal" key={title}>
              <div className="time-label">{label.toUpperCase()}</div>
              <div>
                <h3>{title}</h3>
                <p className="employer">{organization}</p>
                {description && <p>{description}</p>}
                {points && (
                  <ul>
                    {points.map((point) => <li key={point}>{point}</li>)}
                  </ul>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
