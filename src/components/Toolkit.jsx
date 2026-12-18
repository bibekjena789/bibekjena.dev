import { toolkit } from '../data/profile.js';
import SectionHeader from './SectionHeader.jsx';

export default function Toolkit() {
  return (
    <section id="toolkit" className="wrap section" tabIndex={-1} aria-labelledby="toolkit-title">
      <SectionHeader
        id="toolkit-title"
        label="TOOLS I USE"
        title="Engineering toolkit"
        description="From application code and data modeling to shipping and maintaining a release."
      />

      <div className="skills">
        {toolkit.map(({ icon, tone, title, description }) => (
          <article className="skill reveal" key={title}>
            <span className={`skill-icon ${tone}`} aria-hidden="true">{icon}</span>
            <h3>{title}</h3>
            <p>{description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
