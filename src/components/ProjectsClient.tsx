"use client";

import { useMemo, useState } from "react";
import { GitHubRepo } from "@/src/lib/github";
import ProjectCard from "@/src/components/ProjectCard";

export default function ProjectsClient({ repos }: { repos: GitHubRepo[] }) {
    const [search, setSearch] = useState("");
    const [selectedLanguage, setSelectedLanguage] = useState<string | null>(null);

    // Lista única de lenguajes presentes, para generar los botones de filtro
    const languages = useMemo(() => {
        const unique = new Set(
            repos.map((repo) => repo.language).filter((lang): lang is string => lang !== null)
        );
        return Array.from(unique);
    }, [repos]);

    const filteredRepos = useMemo(() => {
        const query = search.toLowerCase().trim();
        const compact = query.replace(/\s+/g, "");
        return repos.filter((repo) => {
            const matchesSearch =
                repo.name.toLowerCase().includes(compact) ||
                (repo.description?.toLowerCase().includes(query) ?? false);
            const matchesLanguage = !selectedLanguage || repo.language === selectedLanguage;
            return matchesSearch && matchesLanguage;
        });
    }, [repos, search, selectedLanguage]);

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
            {filteredRepos.length ? <div className="cards">
              {filteredRepos.map(repo => <ProjectCard key={repo.name} repo={repo} />)}
            </div> : <p role="status">No se encontraron proyectos con esos filtros.</p>}
        </>
    );
}
