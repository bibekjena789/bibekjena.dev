import { useRef } from 'react';
import useMotionSettings from '../hooks/useMotionSettings.js';
import useReveal from '../hooks/useReveal.js';
import Footer from './Footer.jsx';
import Header from './Header.jsx';
import ReadingProgress from './ReadingProgress.jsx';

// Shared frame for the research pages.
export default function PageShell({ children }) {
  const mainRef = useRef(null);
  const { disabled } = useMotionSettings({ intro: false });

  useReveal(mainRef, disabled);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <ReadingProgress disabled={disabled} />
      <Header section="Research" />
      <main id="main" ref={mainRef} tabIndex={-1}>{children}</main>
      <Footer />
    </>
  );
}
