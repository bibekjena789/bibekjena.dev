import { useState } from 'react';
import { filters, projects } from '../data/projects.js';
import SectionHeader from './SectionHeader.jsx';

function ProjectArtwork({ id, code, tone }) {
  let art = <div className={'board-ui' + (id === 'pixidrugs' ? ' units' : '')}><div className="ui-row" /><div className="ui-row" /><div className="ui-row" /><div className="ui-plot" /></div>;
  if (id === 'pixiyatra') {
    art = <svg viewBox="0 0 220 94"><path d="M13 77C47 77 42 21 94 28S134 83 164 59s19-38 44-38" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="6 4"/><circle cx="13" cy="77" r="6" fill="currentColor"/><circle cx="208" cy="21" r="6" fill="currentColor"/></svg>;
  }
  if (id === 'pixi-restro') {
    art = <svg viewBox="0 0 220 94"><path d="M7 64h25l12-23 16 37 22-64 16 51h25l16-20 11 37 21-50 15 32h30" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></svg>;
  }
  return <div className={'project-board ' + tone} aria-hidden="true"><span>{code}</span>{art}</div>;
}

function ProjectCopy({ project }) {
  return <>
    <p className="kicker">{project.category}</p>
    <h3>{project.title}</h3>
    <p>{project.description}</p>
    <p className="stack">{project.stack}</p>
    {(Boolean(project.links?.length) || project.notes) && (
      <div className="project-actions">
        {project.links?.map(({ href, label }) => <a key={href} href={href}>{label}</a>)}
        {project.notes && <details><summary>Implementation notes</summary><p>{project.notes}</p></details>}
      </div>
    )}
  </>;
}

function ProjectCard({ project }) {
  if (project.group === 'product') {
    return <article className="project feature reveal"><ProjectArtwork {...project} /><div className="project-copy"><ProjectCopy project={project} /></div></article>;
  }
  return <article className="project mini reveal"><ProjectCopy project={project} /></article>;
}

const productProjects = projects.filter((project) => project.group === 'product');
const toolProjects = projects.filter((project) => project.group === 'tools');

export default function Projects() {
  const [filter, setFilter] = useState('all');
  const count = filter === 'all' ? projects.length : filter === 'product' ? productProjects.length : toolProjects.length;
  return (
    <section id="work" className="wrap section" tabIndex={-1} aria-labelledby="work-title">
      <SectionHeader id="work-title" label="THE WORK" title="Selected projects" description="What I contributed to each product, from the backend to production." />
      <div className="filters" role="group" aria-label="Filter projects">
        {filters.map(({ id, label }) => (
          <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}</button>
        ))}
      </div>
      <p className="sr-only" role="status">{count} projects shown.</p>
      <div className="feature-grid" hidden={filter === 'tools'}>{productProjects.map((project) => <ProjectCard key={project.id} project={project} />)}</div>
      <div className="more-work" hidden={filter === 'product'}>{toolProjects.map((project) => <ProjectCard key={project.id} project={project} />)}</div>
    </section>
  );
}
