import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import PageShell from './components/PageShell.jsx';
import ProposalPage from './research/ProposalPage.jsx';
import 'katex/dist/katex.min.css';
import './styles/base.css';
import './styles/components.css';
import './styles/research.css';
import './styles/motion.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <PageShell><ProposalPage /></PageShell>
  </StrictMode>,
);
