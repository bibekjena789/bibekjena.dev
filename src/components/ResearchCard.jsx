import { profile } from '../data/profile.js';

// The title link covers the whole card, so a click anywhere opens the proposal.
export default function ResearchCard({ proposal, heading: Heading = 'h2' }) {
  const { href, title, topic, status, date, summary, results } = proposal;

  return (
    <article className="research-card reveal">
      <div className="research-card-copy">
        <p className="kicker">{topic}</p>
        <Heading><a href={href}>{title}</a></Heading>
        <p>{summary}</p>
        <p className="research-meta">Proposed by {profile.name} · {date}<br />{status}</p>
        <span className="button primary" aria-hidden="true">
          Open proposal <span className="button-arrow">→</span>
        </span>
      </div>
      <dl className="research-results">
        {results.map(({ value, label }) => (
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
        ))}
      </dl>
    </article>
  );
}
