import { useEffect, useRef } from 'react';

// Thin bar along the top of the window that fills as you scroll down the page.
export default function ReadingProgress({ disabled }) {
  const barRef = useRef(null);

  useEffect(() => {
    const bar = barRef.current;
    if (disabled || !bar) return;

    let frame = 0;

    const paint = () => {
      frame = 0;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      bar.style.transform = `scaleX(${progress})`;
    };

    // Batch scroll and resize events into at most one paint per frame.
    const schedulePaint = () => {
      if (!frame) frame = window.requestAnimationFrame(paint);
    };

    // The page grows when images load or filters change, which moves the end point.
    const resizeObserver = 'ResizeObserver' in window ? new ResizeObserver(schedulePaint) : null;
    resizeObserver?.observe(document.body);

    window.addEventListener('scroll', schedulePaint, { passive: true });
    window.addEventListener('resize', schedulePaint);
    schedulePaint();

    return () => {
      window.removeEventListener('scroll', schedulePaint);
      window.removeEventListener('resize', schedulePaint);
      resizeObserver?.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [disabled]);

  return <div ref={barRef} className="reading-progress" aria-hidden="true" hidden={disabled} />;
}
