import { getFeaturedRepos } from "@/src/lib/github";
import ProjectsClient from "@/src/components/ProjectsClient";

export default async function Projects() {
    const repos = await getFeaturedRepos();

    return (
        <section id="proyectos" className="section wrap">
            <div className="sectionhead">
              <div><p className="eyebrow">Portfolio / proyectos destacados</p>
              <h2>Trabajo que se puede demostrar.</h2></div>
              <p>Visita las webs y explora los repositorios disponibles. Las miniaturas son ilustraciones.</p>
            </div>
            <ProjectsClient repos={repos} />
        </section>
    );
}
