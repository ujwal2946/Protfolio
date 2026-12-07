"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, BarChart3, Braces, Gamepad2, Plus, Search, X } from "lucide-react";
import { PROJECT_CATEGORIES, PROJECTS, type ProjectCategory, type ProjectItem } from "@/data/portfolio";

function ProjectEntry({ project, onOpen }: { project: ProjectItem; onOpen: (project: ProjectItem) => void }) {
  const Icon = project.category === "Data Analytics" ? BarChart3 : project.category === "Games" ? Gamepad2 : Braces;
  return <article id={`project-${project.id}`} className="work-entry">
    {project.image ? <figure className="work-art"><button type="button" className="work-image-button" onClick={() => onOpen(project)} aria-label={`View ${project.title} details`} aria-haspopup="dialog">
      <Image src={project.image.src} alt={project.image.alt} width={1000} height={563} unoptimized />
      </button><figcaption>{project.image.caption ?? "Project illustration"}</figcaption>
    </figure> : <div className="work-cover" aria-hidden="true">
      <Icon size={60} strokeWidth={1.2} />
      <span>{project.category}</span>
    </div>}
    <div className="work-body">
      <div className="work-labels"><p className="work-category">{project.category}</p>{project.status && <span className="work-status">{project.status}</span>}</div>
      <h3><button type="button" className="work-title-button" onClick={() => onOpen(project)} aria-haspopup="dialog">{project.title}</button></h3>
      <p className="work-description">{project.description}</p>
      <ul className="work-tech" aria-label={`Technologies used in ${project.title}`}>
        {project.technologies.map(t => <li key={t}>{t}</li>)}
      </ul>
      <button type="button" className="work-details-button" onClick={() => onOpen(project)} aria-haspopup="dialog">
        Project details<span className="sr-only"> for {project.title}</span><Plus size={16} aria-hidden="true"/>
      </button>
      {(project.githubUrl || project.liveUrl) && <div className="flex gap-4">
        {project.githubUrl && <a className="text-link" href={project.githubUrl} target="_blank" rel="noopener noreferrer">Repository<span className="sr-only"> for {project.title}</span><ArrowUpRight size={14} aria-hidden="true"/></a>}
        {project.liveUrl && <a className="text-link" href={project.liveUrl} target="_blank" rel="noopener noreferrer">Live demo<span className="sr-only"> for {project.title}</span><ArrowUpRight size={14} aria-hidden="true"/></a>}
      </div>}
    </div>
  </article>;
}

function ProjectDialog({ project, onDismiss }: { project: ProjectItem; onDismiss: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    headingRef.current?.focus({ preventScroll: true });
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
      if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    };
  }, []);

  return <dialog ref={dialogRef} className="project-dialog" aria-labelledby="project-dialog-title"
    onCancel={event => { event.preventDefault(); onDismiss(); }}
    onKeyDown={event => {
      if (event.key !== "Tab") return;
      const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>("button:not(:disabled), a[href], [tabindex='0']"));
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (!first || !last) return;
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !controls.includes(active as HTMLElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !controls.includes(active as HTMLElement))) {
        event.preventDefault();
        first.focus();
      }
    }}
    onClick={event => { if (event.target === event.currentTarget) onDismiss(); }}>
    <button type="button" className="project-dialog-close" aria-label="Close project details" onClick={onDismiss}><X size={22} aria-hidden="true"/></button>
    <div className="project-dialog-inner">
      {project.image && <figure className="work-art project-dialog-art">
        <Image src={project.image.src} alt={project.image.alt} width={1000} height={563} unoptimized />
        <figcaption>{project.image.caption ?? "Project illustration"}</figcaption>
      </figure>}
      <div className="project-dialog-body">
        <div className="work-labels"><p className="work-category">{project.category}</p>{project.status && <span className="work-status">{project.status}</span>}</div>
        <h2 ref={headingRef} tabIndex={-1} id="project-dialog-title">{project.title}</h2>
        <p>{project.description}</p>
        <ul className="work-tech" aria-label="Technology stack">{project.technologies.map(t => <li key={t}>{t}</li>)}</ul>
        <div className="work-details">
          <h3>Purpose</h3><p>{project.purpose}</p>
          <h3>Implemented features</h3><ul>{project.features.map(feature => <li key={feature}>{feature}</li>)}</ul>
          {project.contribution && <><h3>Contribution</h3><p>{project.contribution}</p></>}
          {project.notes && <><h3>Project notes</h3><p>{project.notes}</p></>}
          <h3>Sources</h3><ul>{project.evidence.map(source => <li key={source.label}>
            {source.url ? <a href={source.url} target="_blank" rel="noopener noreferrer">{source.label}<span className="sr-only"> (opens in a new tab)</span></a> : source.label}
          </li>)}</ul>
        </div>
        {(project.githubUrl || project.liveUrl) && <div className="project-dialog-links">
          {project.githubUrl && <a className="text-link" href={project.githubUrl} target="_blank" rel="noopener noreferrer">Repository<ArrowUpRight size={16} aria-hidden="true"/></a>}
          {project.liveUrl && <a className="text-link" href={project.liveUrl} target="_blank" rel="noopener noreferrer">Live demo<ArrowUpRight size={16} aria-hidden="true"/></a>}
        </div>}
      </div>
    </div>
  </dialog>;
}

export function ProjectsSection() {
  const [category, setCategory] = useState<ProjectCategory>("All");
  const [query, setQuery] = useState("");
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const words = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const projects = PROJECTS.filter(project => {
    const searchable = [project.title, project.description, project.purpose, ...project.technologies].join(" ").toLocaleLowerCase();
    return (category === "All" || project.category === category) && words.every(word => searchable.includes(word));
  });
  const reset = () => { setQuery(""); setCategory("All"); };
  return <section id="projects" aria-labelledby="projects-heading" className="section-shell projects">
    <div className="site-container">
      <p className="section-kicker">Project collection</p>
      <h2 id="projects-heading" className="section-heading">Featured <em>projects.</em></h2>
      <div className="featured-projects">
        {PROJECTS.filter(project => project.featured).map(project => <button type="button" key={project.id} aria-haspopup="dialog"
          onClick={() => setSelectedProject(project)} className="featured-project">
          {project.image && <Image src={project.image.src} alt="" width={160} height={90} unoptimized />}
          <span><span className="work-category">{project.category}</span><strong>{project.title}</strong><span className="featured-purpose">{project.purpose}</span></span>
          <ArrowUpRight size={20} aria-hidden="true"/>
        </button>)}
      </div>
      <div id="all-projects" className="all-projects">
        <h2 id="all-projects-heading" className="section-heading">All <em>projects.</em></h2>
        <div className="project-search">
          <label htmlFor="project-search">Search projects</label>
          <div><Search size={18} aria-hidden="true"/><input id="project-search" type="search" placeholder="Name, description, or technology"
            value={query} onChange={event => setQuery(event.target.value)} aria-controls="project-results" /></div>
        </div>
        <div className="work-filters" role="group" aria-label="Filter projects by category">
          {PROJECT_CATEGORIES.map(c => <button key={c} type="button" aria-controls="project-results" aria-pressed={category === c} onClick={() => setCategory(c)}>{c}</button>)}
        </div>
        <div className="project-results-bar">
          <p role="status" aria-live="polite" aria-atomic="true">{projects.length} of {PROJECTS.length} projects</p>
          {(query || category !== "All") && <button className="reset-projects" type="button" onClick={reset}>Reset Filters</button>}
        </div>
        <div id="project-results" className="work-grid" aria-labelledby="all-projects-heading">
          {projects.map(project => <ProjectEntry key={project.id} project={project} onOpen={setSelectedProject}/>)}
          {projects.length === 0 && <div className="project-empty"><h3>No projects match your search.</h3><p>Try another name, technology, or category.</p></div>}
        </div>
      </div>
      {selectedProject && <ProjectDialog project={selectedProject} onDismiss={() => setSelectedProject(null)} />}
    </div>
  </section>;
}
