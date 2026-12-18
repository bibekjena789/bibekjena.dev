import { useEffect } from 'react';

/**
 * Fades `.reveal` elements in as they scroll into view.
 * Elements start as `.is-pending` (hidden) and become `.is-visible` once
 * seen. If motion is off, or the browser lacks IntersectionObserver,
 * nothing is hidden in the first place.
 */
export default function useReveal(rootRef, disabled) {
  useEffect(() => {
    const root = rootRef.current;
    if (disabled || !root || !('IntersectionObserver' in window)) return;

    const pending = [...root.querySelectorAll('.reveal:not(.is-visible)')];

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.replace('is-pending', 'is-visible');
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    for (const element of pending) {
      element.classList.add('is-pending');
      observer.observe(element);
    }

    return () => {
      observer.disconnect();
      // If motion gets paused midway, make sure nothing is left invisible.
      pending.forEach((element) => element.classList.remove('is-pending'));
    };
  }, [rootRef, disabled]);
}
