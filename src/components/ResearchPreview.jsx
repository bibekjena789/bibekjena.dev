import { proposals } from '../data/research.js';
import ResearchCard from './ResearchCard.jsx';
import SectionHeader from './SectionHeader.jsx';

// Shows the newest proposal on the home page.
export default function ResearchPreview() {
  return (
    <section id="research" className="wrap section" aria-labelledby="research-title">
      <SectionHeader
        id="research-title"
        label="RESEARCH"
        title="Research proposal"
        description="Read the method, explore the results, and run the simulation yourself."
      />
      <ResearchCard proposal={proposals[0]} heading="h3" />
    </section>
  );
}
