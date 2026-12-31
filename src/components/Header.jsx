import { useEffect, useRef, useState } from 'react';
import { profile } from '../data/profile.js';
import useMediaQuery from '../hooks/useMediaQuery.js';
import { asset } from '../utils/asset.js';

const NAV_LINKS = [
  { href: '#work', label: 'Projects' },
  { href: './research.html', label: 'Research' },
  { href: '#experience', label: 'Experience' },
  { href: '#toolkit', label: 'Toolkit' },
  { href: '#contact', label: 'Contact', highlight: true },
];

// `section` is the current page's nav label on pages other than the home page.
export default function Header({ section }) {
  // Section links need the home page in front of them everywhere else.
  const toHref = (href) => (section && href.startsWith('#') ? `./${href}` : href);
  const isMobile = useMediaQuery('(max-width: 680px)');
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuButtonRef = useRef(null);

  // Give the header a soft shadow once the page has scrolled.
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  // The menu only exists on small screens; close it when the screen grows.
  useEffect(() => {
    if (!isMobile) setMenuOpen(false);
  }, [isMobile]);

  // Escape closes the open menu and returns focus to its button.
  useEffect(() => {
    if (!menuOpen) return;

    const closeOnEscape = (event) => {
      if (event.key !== 'Escape') return;
      setMenuOpen(false);
      menuButtonRef.current?.focus();
    };

    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [menuOpen]);

  function handleNavClick(href) {
    if (!isMobile || section || !href.startsWith('#')) return;
    // Move keyboard focus to the section too, so screen readers follow along.
    document.getElementById(href.slice(1))?.focus({ preventScroll: true });
    setMenuOpen(false);
  }

  return (
    <header className={scrolled ? 'header is-scrolled' : 'header'}>
      <div className="wrap header-inner">
        <a className="brand" href={toHref('#top')} aria-label={`${profile.name} home`}>
          <img src={asset('brand/bibekjena-emblem.png')} alt="" width="46" height="46" />
          <span>
            {profile.domain}
            <small>ENGINEERING PORTFOLIO</small>
          </span>
        </a>

        {isMobile && (
          <button
            ref={menuButtonRef}
            className="menu"
            type="button"
            aria-controls="nav"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            Menu
          </button>
        )}

        <nav id="nav" aria-label="Main navigation" hidden={isMobile && !menuOpen}>
          {NAV_LINKS.map(({ href, label, highlight }) => (
            <a
              key={href}
              href={toHref(href)}
              aria-current={label === section ? 'true' : undefined}
              className={highlight ? 'nav-cta' : undefined}
              onClick={() => handleNavClick(href)}
            >
              {label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
