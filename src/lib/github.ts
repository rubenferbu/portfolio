import { cache } from "react";
import { siteConfig } from "../config/site";

export interface GitHubRepo {
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  updated_at: string;
  fallback: boolean;
  area: "dev" | "security";
}


async function fetchRepo(entry: typeof siteConfig.featuredRepos[number]): Promise<GitHubRepo> {
  const base = {
    name: entry.repo.split("/")[1], area: entry.area,
    html_url: "https://github.com/" + entry.repo,
    description: entry.summary, homepage: null, language: null,
    updated_at: "", stargazers_count: 0, forks_count: 0, fallback: true,
  };
  try {
    const response = await fetch("https://api.github.com/repos/" + entry.repo, {
      headers: { Accept: "application/vnd.github+json" },
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(4000),
      redirect: "error",
    });
    if (!response.ok) return base;
    const data = await response.json();
    if (data.private !== false || data.full_name?.toLowerCase() !== entry.repo.toLowerCase()
      || typeof data.updated_at !== "string" || !Number.isFinite(Date.parse(data.updated_at))
      || !Number.isSafeInteger(data.stargazers_count) || !Number.isSafeInteger(data.forks_count)) return base;
    return {
      ...base, fallback: false,
      description: typeof data.description === "string" && data.description.trim() ? data.description : entry.summary,
      language: typeof data.language === "string" ? data.language : null,
      homepage: typeof data.homepage === "string" && data.homepage.startsWith("https://") && URL.canParse(data.homepage) ? data.homepage : null,
      updated_at: data.updated_at, stargazers_count: data.stargazers_count, forks_count: data.forks_count,
    };
  } catch {
    return base;
  }
}

export const getFeaturedRepos = cache(async () => {
  return Promise.all(siteConfig.featuredRepos.map(fetchRepo));
});
