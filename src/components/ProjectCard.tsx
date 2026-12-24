import type { GitHubRepo } from "../lib/github";

// Fixed illustrations only. GitHub text is rendered through React below.
const previews: Record<string, string> = {
  timetrackpro: "<div class=\"art\"><div class=\"mini\"><div class=\"minihead\"><span>TimeTrack / resumen</span> DEMO</div><div>Jornada · horas</div><div class=\"bars\"><i style=\"--h:35%\"></i><i style=\"--h:65%\"></i><i style=\"--h:52%\"></i><i style=\"--h:92%\"></i><i style=\"--h:60%\"></i><i style=\"--h:75%\"></i></div></div></div>",
  CyberWatch: "<div class=\"art\"><div class=\"mini\"><div class=\"minihead\"><span>CyberWatch / CVE</span> DEMO</div><div class=\"rows\"><div><span>Registro A</span><b>ALTA</b></div><div><span>Registro B</span><b style=\"color:var(--blue)\">MEDIA</b></div><div><span>Registro C</span><b style=\"color:var(--green)\">BAJA</b></div></div></div></div>",
};

export default function ProjectCard({ repo }: { repo: GitHubRepo }) {
  const art = Object.hasOwn(previews, repo.name) ? previews[repo.name] : undefined;
  return <article className="card">
    {art ? <div aria-hidden="true" dangerouslySetInnerHTML={{ __html: art }} />
      : <div className="art" aria-hidden="true"><div className="mini mono">
          <div className="minihead">RF / CODE</div>&gt; {repo.name}
        </div></div>}
    <div className="content">
      <span className="badge">{repo.area === "security" ? "CIBERSEGURIDAD" : "DESARROLLO"}</span>
      <h3>{repo.name === "timetrackpro" ? "TimeTrack Pro" : repo.name}</h3>
      <p>{repo.description}</p>
      <div className="tags">{repo.language && <span className="tag">{repo.language}</span>}</div>
      <small>{repo.fallback ? "Datos de GitHub no disponibles" :
        `★ ${repo.stargazers_count} / ${repo.forks_count} forks / ${repo.updated_at.slice(0, 10)}`}</small>
      <a className="projectLink" href={repo.html_url} target="_blank" rel="noopener noreferrer">Ver repositorio</a>
      {repo.homepage && <a href={repo.homepage} target="_blank" rel="noopener noreferrer">Ver demo</a>}
    </div>
  </article>;
}
