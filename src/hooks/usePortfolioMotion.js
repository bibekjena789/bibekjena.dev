import { useEffect, useRef, useState } from 'react';
import useMediaQuery from './useMediaQuery.js';

const motionKey = 'portfolio-motion';
const openingKey = 'bibek-opening-v1';

function savedPreference() {
  try {
    return localStorage.getItem(motionKey) === 'paused';
  } catch {
    return false;
  }
}

export default function usePortfolioMotion() {
  const reduce = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [paused, setPaused] = useState(savedPreference);
  const [intro, setIntro] = useState(false);
  const opened = useRef(false);
  const disabled = reduce || paused;

  useEffect(() => {
    if (opened.current) return;
    opened.current = true;
    if (disabled || window.location.hash) return;
    let seen = false;
    try {
      seen = sessionStorage.getItem(openingKey) === '1';
      if (!seen) sessionStorage.setItem(openingKey, '1');
    } catch {
      // Storage is optional, for example when disabled by browser settings.
    }
    if (!seen) setIntro(true);
  }, [disabled]);

  useEffect(() => {
    document.documentElement.classList.toggle('motion-off', disabled);
    return () => document.documentElement.classList.remove('motion-off');
  }, [disabled]);

  useEffect(() => {
    if (disabled && intro) setIntro(false);
    if (!intro || disabled) return;
    const dismiss = () => setIntro(false);
    const timer = window.setTimeout(dismiss, 3900);
    const events = ['pointerdown', 'keydown', 'wheel', 'focusin'];
    for (const type of events) window.addEventListener(type, dismiss, { capture: true, passive: true });
    return () => {
      window.clearTimeout(timer);
      for (const type of events) window.removeEventListener(type, dismiss, true);
    };
  }, [disabled, intro]);

  function toggle() {
    const next = !paused;
    setPaused(next);
    try { localStorage.setItem(motionKey, next ? 'paused' : 'active'); } catch {}
  }

  return {
    disabled, reduce, paused, intro: intro && !disabled,
    toggle,
    dismiss: () => setIntro(false),
    replay: () => { if (!disabled) setIntro(true); },
  };
}
