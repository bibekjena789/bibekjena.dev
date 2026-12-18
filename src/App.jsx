import { useRef } from 'react';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import OpeningIntro, { ReadingProgress } from './components/OpeningIntro.jsx';
import Projects from './components/Projects.jsx';
import { Contact, Experience, Toolkit } from './components/ProfileSections.jsx';
import { profile } from './data/profile.js';
import usePortfolioMotion from './hooks/usePortfolioMotion.js';
import useReveal from './hooks/useReveal.js';

export default function App() {
  const main = useRef(null);
  const motion = usePortfolioMotion();
  useReveal(main, motion.disabled);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <OpeningIntro active={motion.intro} onDismiss={motion.dismiss} />
      <ReadingProgress disabled={motion.disabled} />
      <Header />
      <main id="main" ref={main} tabIndex={-1}>
        <Hero motion={motion} />
        <Projects />
        <Experience />
        <Toolkit />
        <Contact />
      </main>
      <footer className="wrap footer">
        <span>{profile.domain} <span className="footer-sep">/</span> {profile.location}</span>
        <a href="#top">Back to top</a>
      </footer>
    </>
  );
}
