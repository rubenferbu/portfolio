import { getFeaturedRepos } from "@/src/lib/github";
import ProjectsClient from "@/src/components/ProjectsClient";

export default async function Projects() {
    const repos = await getFeaturedRepos();

    return (
        <section id="proyectos" className="section wrap">
            <div className="sectionhead">
              <div><p className="eyebrow">Portfolio / proyectos destacados</p>
              <h2>Trabajo que se puede demostrar.</h2></div>
              <p>Explora el c&oacute;digo de cada proyecto. Las miniaturas son ilustraciones con datos ficticios.</p>
            </div>
            <ProjectsClient repos={repos} />
        </section>
    );
}
