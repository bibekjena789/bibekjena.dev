import { profile } from '../data/profile.js';
import { asset } from '../utils/asset.js';

/**
 * First-visit brand intro: logo, name and tagline on a dark curtain that
 * lifts away to reveal the page. The whole timeline is in motion.css.
 * It is decorative, so screen readers skip it.
 */
export default function OpeningIntro({ active, onFinish }) {
  const dot = profile.domain.lastIndexOf('.');
  const name = profile.domain.slice(0, dot);
  const tld = profile.domain.slice(dot);

  function handleAnimationEnd(event) {
    // Child animations bubble up too; only the root's timer means "done".
    if (event.target === event.currentTarget && event.animationName === 'intro-timer') {
      onFinish();
    }
  }

  return (
    <div className="intro" hidden={!active} aria-hidden="true" onAnimationEnd={handleAnimationEnd}>
      <div className="intro-curtain accent" />
      <div className="intro-curtain">
        <div className="intro-content">
          <img className="intro-logo" src={asset('brand/bibekjena-emblem.png')} alt="" width="96" height="96" />

          <p className="intro-name">
            <span className="intro-mask"><span>{name}</span></span>
            <span className="intro-mask"><span className="intro-tld">{tld}</span></span>
          </p>

          <span className="intro-line" />
          <p className="intro-tagline">{profile.tagline}</p>
        </div>
      </div>
    </div>
  );
}
