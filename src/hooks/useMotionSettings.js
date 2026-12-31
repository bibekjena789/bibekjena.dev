import { useEffect, useRef, useState } from 'react';
import useMediaQuery from './useMediaQuery.js';

const PAUSE_KEY = 'portfolio-motion';
const INTRO_SEEN_KEY = 'bibek-intro-seen';

// Slightly longer than the intro's CSS timeline, in case animationend never fires.
const INTRO_FALLBACK_MS = 3000;

// Any of these means the visitor wants the page now, so the intro steps aside.
const SKIP_EVENTS = ['pointerdown', 'keydown', 'wheel', 'touchmove', 'focusin'];

function readPausedPreference() {
  try {
    return localStorage.getItem(PAUSE_KEY) === 'paused';
  } catch {
    // Storage can be blocked by privacy settings; motion just stays on.
    return false;
  }
}

// Returns true the first time it is called in this tab, false after that.
function isFirstVisitThisTab() {
  try {
    if (sessionStorage.getItem(INTRO_SEEN_KEY)) return false;
    sessionStorage.setItem(INTRO_SEEN_KEY, '1');
    return true;
  } catch {
    return true;
  }
}

/**
 * One place for everything motion-related:
 *  - respects the system "reduce motion" setting
 *  - remembers the visitor's own pause/resume choice
 *  - decides whether the opening intro should play (pages without one pass intro: false)
 */
export default function useMotionSettings({ intro = true } = {}) {
  const prefersReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [paused, setPaused] = useState(readPausedPreference);
  const [introActive, setIntroActive] = useState(false);
  const introChecked = useRef(false);

  const disabled = prefersReducedMotion || paused;

  // Decide once, on first load, whether to show the intro.
  // Skip it when the visitor arrives on a #section link.
  useEffect(() => {
    if (introChecked.current) return;
    introChecked.current = true;

    if (intro && !disabled && !window.location.hash && isFirstVisitThisTab()) {
      setIntroActive(true);
    }
  }, [disabled, intro]);

  // CSS reads this class to switch every animation off.
  useEffect(() => {
    document.documentElement.classList.toggle('motion-off', disabled);
    return () => document.documentElement.classList.remove('motion-off');
  }, [disabled]);

  // While the intro plays, let the visitor skip it with any interaction.
  useEffect(() => {
    if (!introActive) return;

    const endIntro = () => setIntroActive(false);
    const timer = window.setTimeout(endIntro, INTRO_FALLBACK_MS);
    const options = { capture: true, passive: true };

    SKIP_EVENTS.forEach((type) => window.addEventListener(type, endIntro, options));

    return () => {
      window.clearTimeout(timer);
      SKIP_EVENTS.forEach((type) => window.removeEventListener(type, endIntro, options));
    };
  }, [introActive]);

  function togglePaused() {
    const next = !paused;
    setPaused(next);
    try {
      localStorage.setItem(PAUSE_KEY, next ? 'paused' : 'active');
    } catch {
      // Not saved, but still applies for this visit.
    }
  }

  return {
    disabled,
    paused,
    prefersReducedMotion,
    introActive: introActive && !disabled,
    togglePaused,
    endIntro: () => setIntroActive(false),
    replayIntro: () => {
      if (!disabled) setIntroActive(true);
    },
  };
}
