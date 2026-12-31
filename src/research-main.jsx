import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import PageShell from './components/PageShell.jsx';
import ResearchCard from './components/ResearchCard.jsx';
import { proposals } from './data/research.js';
import './styles/base.css';
import './styles/components.css';
import './styles/research.css';
import './styles/motion.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <PageShell>
      <section id="top" className="wrap research-index">
        <h1>Research</h1>
        <p className="lead">Topics I have proposed, with the method, the results and simulations you can run in the page.</p>
        {proposals.map((proposal) => <ResearchCard key={proposal.id} proposal={proposal} />)}
      </section>
    </PageShell>
  </StrictMode>,
);
