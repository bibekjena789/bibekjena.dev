import { highlights, profile } from '../data/profile.js';

function BrandPanel({ motion }) {
  return (
    <figure className="poster logo-poster">
      <div className="poster-top"><span>ENGINEERING PORTFOLIO</span><span className="poster-domain">{profile.domain.toUpperCase()}</span></div>
      <div className="brand-stage">
        <svg className="circuit" aria-hidden="true" viewBox="0 0 500 400" preserveAspectRatio="none" fill="none">
          <path className="circuit-base" d="M0 82h59l39 39h125M500 69h-66l-49 49H277M0 303h66l46-46h122M500 324h-68l-47-47H267M0 196h138M500 196H362M250 0v61m0 282v57"/>
          <path className="circuit-signal lime" d="M0 82h59l39 39h125M500 324h-68l-47-47H267M250 0v61"/>
          <path className="circuit-signal aqua" d="M500 69h-66l-49 49H277M0 303h66l46-46h122M0 196h138M500 196H362"/>
        </svg>
        <div className="brand-image">
          <img src={import.meta.env.BASE_URL + 'brand/bibekjena-logo.webp'} alt="Original bibekjena.dev kiwi and circuit-board logo" width="720" height="720" fetchPriority="high" />
        </div>
      </div>
      <figcaption>
        <span>{profile.tagline.toUpperCase()}</span>
        {!motion.reduce && (
          <span className="motion-controls">
            <button className="motion-toggle" type="button" aria-pressed={motion.paused} onClick={motion.toggle}>
              {motion.paused ? 'Resume motion' : 'Pause motion'}
            </button>
            {!motion.disabled && <button className="motion-toggle replay-intro" type="button" onClick={motion.replay}>Replay intro</button>}
          </span>
        )}
      </figcaption>
    </figure>
  );
}

export default function Hero({ motion }) {
  return (
    <>
      <section className="hero wrap" id="top" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="kicker hero-kicker">{profile.name.toUpperCase()} <span aria-hidden="true">/</span> {profile.location.toUpperCase()}</p>
          <h1 id="hero-title">{profile.heading[0]} <em>{profile.heading[1]}</em></h1>
          <p className="lead">{profile.summary}</p>
          <div className="actions"><a className="button ink" href="#work">Explore projects</a><a className="button plain" href="#contact">Get in touch</a></div>
        </div>
        <BrandPanel motion={motion} />
      </section>
      <div className="facts wrap" aria-label="Professional snapshot">
        {highlights.map(({ label, title, detail }) => (
          <div key={label}><p className="kicker">{label.toUpperCase()}</p><strong>{title}</strong><span>{detail}</span></div>
        ))}
      </div>
    </>
  );
}
