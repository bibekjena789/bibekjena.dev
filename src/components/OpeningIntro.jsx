import { useEffect, useRef } from 'react';
import { profile } from '../data/profile.js';

export function ReadingProgress({ disabled }) {
  const progress = useRef(null);
  useEffect(() => {
    const element = progress.current;
    if (disabled || !element) return;
    let frame = 0;
    const paint = () => {
      frame = 0;
      const pageHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = pageHeight > 0 ? Math.max(0, Math.min(1, window.scrollY / pageHeight)) : 0;
      element.style.transform = 'scaleX(' + ratio + ')';
    };
    const queuePaint = () => { if (!frame) frame = window.requestAnimationFrame(paint); };
    const sizeObserver = 'ResizeObserver' in window ? new ResizeObserver(queuePaint) : null;
    sizeObserver?.observe(document.body);
    window.addEventListener('scroll', queuePaint, { passive: true });
    window.addEventListener('resize', queuePaint);
    queuePaint();
    return () => {
      window.removeEventListener('scroll', queuePaint);
      window.removeEventListener('resize', queuePaint);
      sizeObserver?.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [disabled]);
  return <div ref={progress} className="reading-progress" aria-hidden="true" hidden={disabled} />;
}

// Particle vortex behind the opening: sparks spiral into the emblem, then burst out on the reveal.
function OpeningField({ burstAt }) {
  const canvas = useRef(null);
  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext('2d');
    if (!context) return;
    const colors = ['#c5f344', '#59f2e0', '#f6fff8', '#8ff0a4'];
    const count = window.innerWidth < 680 ? 90 : 170;
    let width = 0, height = 0, frame = 0;
    const size = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth; height = window.innerHeight;
      element.width = width * ratio; element.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    size();
    const reach = Math.hypot(width, height) * 0.62;
    const sparks = Array.from({ length: count }, () => ({
      angle: Math.random() * Math.PI * 2,
      radius: reach * (0.35 + Math.random() * 0.75),
      spin: (0.9 + Math.random() * 1.8) * (Math.random() < 0.5 ? -1 : 1),
      speed: 2 + Math.random() * 7,
      size: 0.6 + Math.random() * 2.2,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));
    const start = performance.now();
    let last = start;
    const draw = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const elapsed = (now - start) / 1000;
      const bursting = elapsed > burstAt;
      const cx = width / 2, cy = height / 2 - Math.min(height * 0.06, 40);
      // Translucent wipe each frame leaves motion trails behind every spark.
      context.globalCompositeOperation = 'destination-out';
      context.fillStyle = 'rgba(0, 0, 0, 0.3)';
      context.fillRect(0, 0, width, height);
      context.globalCompositeOperation = 'lighter';
      for (const spark of sparks) {
        const px = cx + Math.cos(spark.angle) * spark.radius;
        const py = cy + Math.sin(spark.angle) * spark.radius;
        if (bursting) {
          spark.radius += spark.speed * 260 * dt;
          spark.angle += spark.spin * 0.2 * dt;
        } else {
          spark.radius = Math.max(40, spark.radius - spark.radius * 0.55 * dt - 18 * dt);
          spark.angle += spark.spin * dt * (1 + 90 / spark.radius);
        }
        const nx = cx + Math.cos(spark.angle) * spark.radius;
        const ny = cy + Math.sin(spark.angle) * spark.radius;
        context.strokeStyle = spark.color;
        context.globalAlpha = bursting ? Math.max(0, 1 - (elapsed - burstAt) * 1.6) : Math.min(1, elapsed * 2);
        context.lineWidth = spark.size;
        context.beginPath();
        context.moveTo(px, py);
        context.lineTo(nx, ny);
        context.stroke();
      }
      context.globalAlpha = 1;
      frame = window.requestAnimationFrame(draw);
    };
    frame = window.requestAnimationFrame(draw);
    window.addEventListener('resize', size);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('resize', size);
    };
  }, [burstAt]);
  return <canvas ref={canvas} className="opening-field" />;
}

export default function OpeningIntro({ active, onDismiss }) {
  const split = profile.domain.lastIndexOf('.');
  const letters = [...profile.domain].map((char, index) => ({ char, index, accent: index >= split }));
  const words = profile.tagline.split('/').map((word) => word.trim());
  return (
    <div className="opening" hidden={!active} aria-hidden="true" onAnimationEnd={(event) => {
      if (event.target === event.currentTarget && event.animationName === 'opening-out') onDismiss();
    }}>
      <span className="opening-shutter top" />
      <span className="opening-shutter bottom" />
      {active && <OpeningField burstAt={2.75} />}
      <span className="opening-scan" />
      <div className="opening-stage">
        <div className="opening-brand">
          <span className="opening-core">
            <span className="opening-ring one" />
            <span className="opening-ring two" />
            <span className="opening-wave" />
            <span className="opening-wave late" />
            <span className="opening-emblem">
              <img src={import.meta.env.BASE_URL + 'brand/bibekjena-icon.webp'} alt="" width="112" height="112" />
            </span>
          </span>
          <span className="opening-name">
            {letters.map(({ char, index, accent }) => (
              <span key={index} className={accent ? 'opening-letter accent' : 'opening-letter'} style={{ '--i': index }}>{char}</span>
            ))}
          </span>
          <span className="opening-tagline">
            {words.map((word, index) => <span key={word} style={{ '--i': index }}>{word}</span>)}
          </span>
          <span className="opening-meter">
            <span className="opening-route" />
            <span className="opening-count" />
          </span>
        </div>
      </div>
      <span className="opening-flash" />
    </div>
  );
}
