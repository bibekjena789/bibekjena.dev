import { useState } from 'react';
import { filters, projects } from '../data/projects.js';
import SectionHeader from './SectionHeader.jsx';

const featuredProjects = projects.filter((project) => project.group === 'product');
const otherProjects = projects.filter((project) => project.group === 'tools');

function countFor(filter) {
  if (filter === 'product') return featuredProjects.length;
  if (filter === 'tools') return otherProjects.length;
  return projects.length;
}

// Simple illustration for each featured card. Each project picks a style
// with its `art` field; anything else gets the mini dashboard.
function ProjectArt({ art, code, tone }) {
  let illustration;

  if (art === 'route') {
    illustration = (
      <svg viewBox="0 0 220 94">
        <path
          d="M13 77C47 77 42 21 94 28S134 83 164 59s19-38 44-38"
          fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="6 4"
        />
        <circle cx="13" cy="77" r="6" fill="currentColor" />
        <circle cx="208" cy="21" r="6" fill="currentColor" />
      </svg>
    );
  } else if (art === 'pulse') {
    illustration = (
      <svg viewBox="0 0 220 94">
        <path
          d="M7 64h25l12-23 16 37 22-64 16 51h25l16-20 11 37 21-50 15 32h30"
          fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"
        />
      </svg>
    );
  } else {
    illustration = (
      <div className={art === 'dots' ? 'mock-ui dots' : 'mock-ui'}>
        <div className="mock-row" />
        <div className="mock-row" />
        <div className="mock-row" />
        <div className="mock-chart" />
      </div>
    );
  }

  return (
    <div className={`project-art ${tone}`} aria-hidden="true">
      <span className="project-code">{code}</span>
      {illustration}
    </div>
  );
}

function ProjectDetails({ project }) {
  const { category, title, description, stack, links = [], notes } = project;
  const hasActions = links.length > 0 || Boolean(notes);

  return (
    <>
      <p className="kicker">{category}</p>
      <h3>{title}</h3>
      <p>{description}</p>
      <p className="stack">{stack}</p>

      {hasActions && (
        <div className="project-actions">
          {links.map(({ href, label }) => (
            <a key={href} href={href}>{label}</a>
          ))}
          {notes && (
            <details>
              <summary>Implementation notes</summary>
              <p>{notes}</p>
            </details>
          )}
        </div>
      )}
    </>
  );
}

function FeaturedProject({ project }) {
  return (
    <article className="project featured reveal">
      <ProjectArt {...project} />
      <div className="project-body">
        <ProjectDetails project={project} />
      </div>
    </article>
  );
}

function CompactProject({ project }) {
  return (
    <article className="project compact reveal">
      <ProjectDetails project={project} />
    </article>
  );
}

export default function Projects() {
  const [filter, setFilter] = useState('all');

  return (
    <section id="work" className="wrap section" tabIndex={-1} aria-labelledby="work-title">
      <SectionHeader
        id="work-title"
        label="THE WORK"
        title="Selected projects"
        description="What I contributed to each product, from the backend to production."
      />

      <div className="filters" role="group" aria-label="Filter projects">
        {filters.map(({ id, label }) => (
          <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>
            {label}
          </button>
        ))}
      </div>

      {/* Announces the result of a filter change to screen readers. */}
      <p className="sr-only" role="status">{countFor(filter)} projects shown.</p>

      {/* Both grids stay mounted and are only hidden, so nothing re-renders
          and open "notes" panels keep their state between filters. */}
      <div className="project-grid featured" hidden={filter === 'tools'}>
        {featuredProjects.map((project) => <FeaturedProject key={project.id} project={project} />)}
      </div>

      <div className="project-grid compact" hidden={filter === 'product'}>
        {otherProjects.map((project) => <CompactProject key={project.id} project={project} />)}
      </div>
    </section>
  );
}
