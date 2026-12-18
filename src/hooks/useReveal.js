import { useEffect } from 'react';

export default function useReveal(rootRef, disabled) {
  useEffect(() => {
    if (disabled || !rootRef.current || !('IntersectionObserver' in window)) return;
    const elements = rootRef.current.querySelectorAll('.reveal:not(.entered)');
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) {
          target.classList.add('entered');
          observer.unobserve(target);
        }
      }
    }, { threshold: 0.14 });
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [rootRef, disabled]);
}
