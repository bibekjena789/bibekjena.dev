import { useRef } from 'react';
import Contact from './components/Contact.jsx';
import Experience from './components/Experience.jsx';
import Footer from './components/Footer.jsx';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import OpeningIntro from './components/OpeningIntro.jsx';
import Projects from './components/Projects.jsx';
import ReadingProgress from './components/ReadingProgress.jsx';
import ResearchPreview from './components/ResearchPreview.jsx';
import Toolkit from './components/Toolkit.jsx';
import useMotionSettings from './hooks/useMotionSettings.js';
import useReveal from './hooks/useReveal.js';

export default function App() {
  const mainRef = useRef(null);
  const motion = useMotionSettings();

  useReveal(mainRef, motion.disabled);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>

      {/* The intro must come before the header and main: motion.css uses
          sibling selectors to delay the page entrance while it plays. */}
      <OpeningIntro active={motion.introActive} onFinish={motion.endIntro} />
      <ReadingProgress disabled={motion.disabled} />
      <Header />

      <main id="main" ref={mainRef} tabIndex={-1}>
        <Hero motion={motion} />
        <Projects />
        <ResearchPreview />
        <Experience />
        <Toolkit />
        <Contact />
      </main>

      <Footer />
    </>
  );
}
