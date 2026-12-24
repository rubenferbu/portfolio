"use client";

import { useMemo, useState } from "react";
import { siteConfig } from "@/src/config/site";
import type { GitHubRepo } from "@/src/lib/github";
import ProjectCard from "@/src/components/ProjectCard";

const civic = siteConfig.civicProject;

function normalize(text: string) {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/g, "");
}

function CivicCard() {
  return (
    <article className="card">
      <div className="art" aria-hidden="true">
        <div className="mini">
          <div className="minihead"><span>Carmona / Voluntariado</span> WEB</div>
          <div className="flex items-center gap-3">
            <svg width="52" height="52" viewBox="0 0 56 56" fill="none">
              <circle cx="28" cy="28" r="26" fill="#ff9d42" />
              <path d="M28 8 49 41H7Z" fill="#143779" />
            </svg>
            <div><span>Protección Civil</span><br />Avisos · Contacto</div>
          </div>
        </div>
      </div>
      <div className="content">
        <span className="badge">INFORMACIÓN CIUDADANA</span>
        <h3>{civic.name}</h3>
        <p>{civic.description}</p>
        <div className="tags">{civic.tags.map(tag => <span className="tag" key={tag}>{tag}</span>)}</div>
        <a className="projectLink" href={civic.homepage} target="_blank" rel="noopener noreferrer">
          Visitar la web <span aria-hidden="true">↗</span>
        </a>
      </div>
    </article>
  );
}

export default function ProjectsClient({ repos }: { repos: GitHubRepo[] }) {
  const [search, setSearch] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState<string | null>(null);
  const languages = useMemo(() => Array.from(new Set(
    repos.map(repo => repo.language).filter((lang): lang is string => lang !== null)
  )), [repos]);

  const query = normalize(search);
  // Keep the public website independent of the GitHub metadata feed.
  const projects = [...repos.slice(0, 2), civic, ...repos.slice(2)].filter(project => {
    if (selectedLanguage && (!("language" in project) || project.language !== selectedLanguage)) return false;
    const tags = "tags" in project ? project.tags : [];
    return [project.name, project.description, ...tags].some(value => normalize(value ?? "").includes(query));
  });

  return (
    <>
      <div className="filters">
        <input aria-label="Buscar proyecto" placeholder="Buscar proyecto..." value={search}
          onChange={e => setSearch(e.target.value)} className="rounded-lg border px-4 py-2" />
        {[null, ...languages].map(lang => (
          <button key={lang ?? "all"} aria-pressed={lang === selectedLanguage}
            onClick={() => setSelectedLanguage(lang)}>{lang ?? "Todos"}</button>
        ))}
      </div>
      {projects.length ? <div className="cards">
        {projects.map(project => "html_url" in project
          ? <ProjectCard key={project.name} repo={project} />
          : <CivicCard key={project.name} />)}
      </div> : <p role="status">No se encontraron proyectos con esos filtros.</p>}
    </>
  );
}
