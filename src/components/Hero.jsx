import { highlights, profile } from '../data/profile.js';
import { asset } from '../utils/asset.js';

// Circuit lines drawn behind the logo. The two "signal" paths animate on top.
const CIRCUIT_BASE = 'M0 82h59l39 39h125M500 69h-66l-49 49H277M0 303h66l46-46h122M500 324h-68l-47-47H267M0 196h138M500 196H362M250 0v61m0 282v57';
const SIGNAL_LIME = 'M0 82h59l39 39h125M500 324h-68l-47-47H267M250 0v61';
const SIGNAL_TEAL = 'M500 69h-66l-49 49H277M0 303h66l46-46h122M0 196h138M500 196H362';

function MotionControls({ motion }) {
  // People who asked their system for reduced motion get no animation at all,
  // so there is nothing to pause or replay.
  if (motion.prefersReducedMotion) return null;

  return (
    <span className="motion-controls">
      <button className="motion-toggle" type="button" aria-pressed={motion.paused} onClick={motion.togglePaused}>
        {motion.paused ? 'Resume motion' : 'Pause motion'}
      </button>
      {!motion.disabled && (
        <button className="motion-toggle" type="button" onClick={motion.replayIntro}>
          Replay intro
        </button>
      )}
    </span>
  );
}

function LogoPoster({ motion }) {
  return (
    <figure className="logo-poster">
      <div className="poster-bar top">
        <span>ENGINEERING PORTFOLIO</span>
        <span className="poster-domain">{profile.domain.toUpperCase()}</span>
      </div>

      <div className="brand-stage">
        <svg className="circuit" viewBox="0 0 500 400" preserveAspectRatio="none" fill="none" aria-hidden="true">
          <path className="circuit-base" d={CIRCUIT_BASE} />
          <path className="circuit-signal lime" d={SIGNAL_LIME} />
          <path className="circuit-signal teal" d={SIGNAL_TEAL} />
        </svg>
        <div className="brand-image">
          <img
            src={asset('brand/bibekjena-logo.webp')}
            alt="bibekjena.dev logo: a kiwi on a circuit board"
            width="720"
            height="720"
            fetchPriority="high"
          />
        </div>
      </div>

      <figcaption className="poster-bar bottom">
        <span>{profile.tagline.toUpperCase()}</span>
        <MotionControls motion={motion} />
      </figcaption>
    </figure>
  );
}

export default function Hero({ motion }) {
  const [firstLine, secondLine] = profile.heading;

  return (
    <>
      <section className="hero wrap" id="top" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="kicker hero-kicker">
            {profile.name.toUpperCase()} <span aria-hidden="true">/</span> {profile.location.toUpperCase()}
          </p>

          <h1 id="hero-title">
            <span className="hero-line"><span>{firstLine}</span></span>{' '}
            <em className="hero-line"><span>{secondLine}</span></em>
          </h1>

          <p className="lead">{profile.summary}</p>

          <div className="actions">
            <a className="button primary" href="#work">
              Explore projects <span className="button-arrow" aria-hidden="true">→</span>
            </a>
            <a className="button secondary" href="#contact">Get in touch</a>
          </div>
        </div>

        <LogoPoster motion={motion} />
      </section>

      <div className="facts wrap" aria-label="Professional snapshot">
        {highlights.map(({ label, title, detail }) => (
          <div className="fact" key={label}>
            <p className="kicker">{label.toUpperCase()}</p>
            <strong>{title}</strong>
            <span>{detail}</span>
          </div>
        ))}
      </div>
    </>
  );
}
