import { useEffect, useRef, useState } from 'react';
import { profile } from '../data/profile.js';
import useMediaQuery from '../hooks/useMediaQuery.js';

const navLinks = [
  ['#work', 'Projects'], ['#experience', 'Experience'], ['#toolkit', 'Toolkit'], ['#contact', 'Contact'],
];

export default function Header() {
  const small = useMediaQuery('(max-width: 680px)');
  const [open, setOpen] = useState(false);
  const menuButton = useRef(null);
  useEffect(() => { if (!small) setOpen(false); }, [small]);
  useEffect(() => {
    if (!small || !open) return;
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        menuButton.current?.focus();
      }
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [small, open]);

  function navigate(href) {
    if (!small) return;
    document.getElementById(href.slice(1))?.focus({ preventScroll: true });
    setOpen(false);
  }

  return (
    <header className="header">
      <div className="wrap header-inner">
        <a className="brand" href="#top" aria-label={profile.name + ' home'}>
          <img src={import.meta.env.BASE_URL + 'brand/bibekjena-icon.webp'} alt="" width="46" height="46" />
          <span>{profile.domain}<small>ENGINEERING PORTFOLIO</small></span>
        </a>
        {small && (
          <button ref={menuButton} className="menu" type="button" aria-controls="nav" aria-expanded={open} onClick={() => setOpen(!open)}>
            Menu
          </button>
        )}
        <nav id="nav" aria-label="Main navigation" hidden={small && !open}>
          {navLinks.map(([href, label]) => (
            <a key={href} className={href === '#contact' ? 'nav-cta' : undefined} href={href} onClick={() => navigate(href)}>{label}</a>
          ))}
        </nav>
      </div>
    </header>
  );
}
