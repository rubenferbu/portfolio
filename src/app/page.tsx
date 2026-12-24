import Image from "next/image";
import { approvedFile, readContent } from "@/src/lib/global-config";
import { siteConfig } from "@/src/config/site";
import About from "@/src/components/About";
import Projects from "@/src/components/Projects";
import Contact from "@/src/components/Contact";
import Winter from "@/src/components/Winter";
import "./portfolio.css";

export default async function Home() {
  const [content, photo, cv] = await Promise.all([
    readContent(siteConfig.about), approvedFile("photoUrl"), approvedFile("cvUrl"),
  ]);
  return <>
    <Winter />
    <main id="inicio">
      <section className="hero"><div className="wrap">
<div><span className="availability"><i className="dot"></i> Abierto a oportunidades y colaboraciones</span><p className="eyebrow" style={{marginTop:18}}>Carmona · Sevilla / ES</p><h1>De los sistemas<br/>al código.<br/><em>Del código a<br/>la seguridad.</em></h1><p className="lede">Diseño soluciones para problemas reales. Desarrollo software con una visión de sistemas y una mentalidad de ciberseguridad.</p><p className="intro">{photo && <Image src={photo} alt={siteConfig.name} width={42} height={42} unoptimized />}<strong>Rubén Fernández</strong> · Técnico IT y desarrollador, en evolución constante en ciberseguridad aplicada.</p><div className="actions"><a className="cta" href="#proyectos">Ver proyectos</a><a className="cta outline" href="#contacto">Contactar</a>{cv && <a className="cta outline" href={cv}>Descargar CV</a>}<a className="tiny" href="https://github.com/rubenferbu" target="_blank" rel="noopener noreferrer">GitHub ↗</a></div></div>
<div className="visual"><div className="visualHeader mono"><span>RF / TECH STACK</span><span className="terminaldots" aria-hidden="true"><i></i><i></i><i></i></span></div>
<div style={{display:"contents"}} dangerouslySetInnerHTML={{__html:"<svg class=\"diagram\" viewBox=\"0 0 500 386\" role=\"img\" aria-labelledby=\"graphTitle graphDesc\">\n<title id=\"graphTitle\">Las tres ramas de Rubén</title><desc id=\"graphDesc\">Sistemas, desarrollo y ciberseguridad conectados con un núcleo de aprendizaje y proyectos.</desc>\n<defs><pattern id=\"grid\" width=\"24\" height=\"24\" patternUnits=\"userSpaceOnUse\"><path d=\"M24 0H0V24\" fill=\"none\" stroke=\"var(--line)\" stroke-width=\".6\" opacity=\".55\"/></pattern><radialGradient id=\"halo\"><stop offset=\"0\" stop-color=\"#35b8e4\" stop-opacity=\".20\"/><stop offset=\"1\" stop-color=\"#35b8e4\" stop-opacity=\"0\"/></radialGradient></defs>\n<rect width=\"500\" height=\"386\" fill=\"url(#grid)\"/><circle cx=\"250\" cy=\"214\" r=\"159\" fill=\"url(#halo)\"/><g opacity=\".65\"><circle cx=\"250\" cy=\"207\" r=\"138\" fill=\"none\" stroke=\"var(--line)\" stroke-dasharray=\"4 7\"/><circle cx=\"250\" cy=\"207\" r=\"102\" fill=\"none\" stroke=\"var(--line)\"/></g>\n<path class=\"edge\" d=\"M250 85V134M105 275L165 230M395 275L335 230M90 95V159H165M410 95V159H335\"/><path class=\"edge glowEdge\" d=\"M250 85V134M105 275L165 230M395 275L335 230\"/>\n<rect class=\"nodebox\" x=\"170\" y=\"23\" width=\"160\" height=\"62\" rx=\"8\"/><text x=\"250\" y=\"46\" text-anchor=\"middle\" class=\"svgtiny\">01 / INFRAESTRUCTURA</text><text x=\"250\" y=\"67\" text-anchor=\"middle\" class=\"svglabel\">Sistemas IT</text>\n<rect class=\"nodebox\" x=\"17\" y=\"275\" width=\"178\" height=\"75\" rx=\"8\"/><text x=\"106\" y=\"297\" text-anchor=\"middle\" class=\"svgtiny\">02 / SOFTWARE</text><text x=\"106\" y=\"320\" text-anchor=\"middle\" class=\"svglabel\">Desarrollo</text><text x=\"106\" y=\"338\" text-anchor=\"middle\" class=\"svgsub\">Web · móvil · APIs</text>\n<rect class=\"nodebox\" x=\"305\" y=\"275\" width=\"178\" height=\"75\" rx=\"8\"/><text x=\"394\" y=\"297\" text-anchor=\"middle\" class=\"svgtiny\">03 / DEFENSA</text><text x=\"394\" y=\"320\" text-anchor=\"middle\" class=\"svglabel\">Ciberseguridad</text><text x=\"394\" y=\"338\" text-anchor=\"middle\" class=\"svgsub\">Análisis · forense</text>\n<rect x=\"163\" y=\"134\" width=\"174\" height=\"112\" rx=\"16\" stroke=\"var(--blue)\" stroke-width=\"1.5\" fill=\"var(--panel)\"/><path d=\"M177 150H196M177 150V169M323 230H304M323 230V211\" stroke=\"var(--blue)\" stroke-width=\"2\" fill=\"none\"/><text x=\"250\" y=\"194\" text-anchor=\"middle\" fill=\"var(--blue)\" font-family=\"ui-monospace,monospace\" font-size=\"52\" font-weight=\"800\" letter-spacing=\"-8\">RF</text><text x=\"250\" y=\"221\" text-anchor=\"middle\" class=\"svgtiny\">CURIOSIDAD SIN LÍMITES</text>\n<circle cx=\"250\" cy=\"134\" r=\"3.5\" fill=\"var(--blue)\"/><circle cx=\"165\" cy=\"230\" r=\"3.5\" fill=\"var(--violet)\"/><circle cx=\"335\" cy=\"230\" r=\"3.5\" fill=\"var(--green)\"/><text x=\"25\" y=\"16\" class=\"svgtiny\">PERFIL / 3 ÁREAS</text><text x=\"477\" y=\"376\" text-anchor=\"end\" class=\"svgtiny\">EVIDENCIA &gt; PROMESAS</text>\n</svg>"}} /><div className="diagramfoot mono"><span>Enfoque multidisciplinar</span><strong>BUILD · LEARN · SECURE</strong></div></div>
</div></section>
<div className="wrap quickstack"><div><span className="num">01</span><span><b>Sistemas</b><span>Diagnóstico · redes · automatización</span></span></div><div><span className="num">02</span><span><b>Desarrollo</b><span>Web · móvil · backend</span></span></div><div><span className="num">03</span><span><b>Seguridad</b><span>Entornos controlados · evidencia</span></span></div></div>

      <Projects />
      <section className="path section" id="trayectoria"><div className="wrap"><p className="eyebrow">Perfil / trayectoria</p><h2>Una evolución, tres perspectivas.</h2><div className="cards"><div className="pathcard"><h3>Mi base: sistemas</h3><p>Experiencia técnica en soporte, mantenimiento y migraciones. Entender el origen de los problemas antes de resolverlos.</p></div><div className="pathcard"><h3>Construir soluciones</h3><p>Desarrollo de aplicaciones web y móviles. Convertir incidencias repetidas en flujos más simples.</p></div><div className="pathcard"><h3>Proteger lo que construyo</h3><p>Formación y prácticas de ciberseguridad. Validar con pruebas, documentar y corregir.</p></div></div></div></section>
<section className="section wrap" id="laboratorio"><div className="sectionhead"><div><p className="eyebrow">RF / Lab</p><h2>Aprender haciendo.</h2></div><p>Líneas de aprendizaje con datos ficticios o autorizados.</p></div><div className="credentialRow"><div className="cred"><b>Digital Forensics</b><p>Evidencias, hashes y cronología.</p></div><div className="cred"><b>Blue Team</b><p>Análisis y clasificación de alertas.</p></div><div className="cred"><b>Tooling</b><p>Automatización y creación de utilidades.</p></div></div></section>

      <About {...content} stack={[...siteConfig.about.stack]} />
      <section id="credenciales" className="wrap section">
        <p className="eyebrow">Formaci&oacute;n / credenciales</p>
        <h2>Conocimiento verificable.</h2>
        <div className="credentialRow">
          {siteConfig.credentials.map(item => (
            <a key={item.id} className="cred" target="_blank" rel="noopener noreferrer"
              href={item.type === "credly" ? item.secondaryUrl : item.type === "image" ? item.image : item.verifyUrl}>
              <b>{item.title}</b><p>{item.issuer} <span aria-hidden="true">↗</span></p>
            </a>
          ))}
        </div>
      </section>
      <Contact />
    </main>
    <footer className="footer"><div className="wrap">
      <span>&copy; {siteConfig.name}</span>
      <a href={siteConfig.social.linkedin}>LinkedIn <span aria-hidden="true">↗</span></a>
      <a href={siteConfig.social.github}>GitHub <span aria-hidden="true">↗</span></a>
      <span>Curiosidad sin l&iacute;mites.</span>
    </div></footer>
  </>;
}
