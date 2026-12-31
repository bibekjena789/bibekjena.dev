import { profile } from '../data/profile.js';

export default function Publication({ proposal, facts }) {
  const { title, date, publication } = proposal;
  const { version, doi, url, latestUrl, code, orcid } = publication;

  return (
    <div className="publication reveal">
      <ul className="publication-tags">
        <li>Published on Zenodo</li>
        <li>Open Access</li>
        <li>Version {version}</li>
      </ul>
      <h3>{title}</h3>
      <p><strong>{profile.name}</strong><br />Independent Researcher, India · {date}</p>
      <dl className="publication-facts">
        {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>
      <p>Digital Object Identifier (DOI)<br /><a className="publication-doi" href={url}>{doi}</a></p>
      <div className="actions">
        <a className="button primary" href={url}>Read research proposal</a>
        <a className="button secondary" href={code}>Source code</a>
        <a className="button secondary" href={orcid}>ORCID profile</a>
        <a className="button secondary" href={latestUrl}>Latest version</a>
      </div>
      <p className="research-meta">Exploratory research proposal · Formal peer review pending</p>
    </div>
  );
}
