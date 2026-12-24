# Rubén Fernández · Portfolio

[Visitar el portfolio](https://rubenfernandez.vercel.app/) · [Proyectos](https://rubenfernandez.vercel.app/#proyectos) · [Contacto](https://rubenfernandez.vercel.app/#contacto)

Portfolio personal en español sobre sistemas, desarrollo y ciberseguridad. Reúne proyectos, trayectoria, formación y vías de contacto en una página adaptable con temas claro y oscuro.

## Proyectos destacados

| Proyecto | Qué encontrarás |
| --- | --- |
| [TimeTrack Pro](https://github.com/rubenferbu/timetrackpro) | Registro de tiempo y gestión de jornadas. |
| [CyberWatch](https://github.com/rubenferbu/CyberWatch) | Consulta de información sobre vulnerabilidades publicadas. |
| [Protección Civil Carmona](https://proteccioncivilcarmona.vercel.app/) | Web de voluntariado con información ciudadana, contacto no urgente y redes sociales. |

El catálogo conserva las fichas locales de seis repositorios aunque GitHub no responda. Los metadatos públicos se revalidan cada hora. La ficha de Protección Civil enlaza directamente a su web y se muestra sin consultar GitHub. La búsqueda admite nombres sin tildes. Los filtros de lenguaje se aplican a los proyectos con lenguaje conocido.

## Desarrollo local

El proyecto utiliza Next.js 16, React 19, TypeScript y Tailwind CSS 4. Entorno probado con Node.js 22.24 y pnpm 11.15.

```sh
git clone https://github.com/rubenferbu/portfolio.git
cd portfolio
pnpm install --frozen-lockfile
pnpm dev
```

Abre [localhost:3000](http://localhost:3000). Para probar una compilación de producción, detén el servidor de desarrollo y ejecuta `pnpm build` y luego `pnpm start`. La descarga de las fuentes de Google puede requerir conexión a internet.

### Integraciones opcionales

La portada puede utilizar el catálogo y los textos locales sin credenciales. Guarda las claves de desarrollo en `.env.local` y configura las de producción en el proveedor de alojamiento. Evita incluir secretos en el repositorio o en variables públicas del navegador.

| Servicio | Comportamiento |
| --- | --- |
| GitHub | Consulta los repositorios públicos de `src/config/site.ts` sin token. |
| Vercel Global Config y Blob | Los textos personalizados, la foto y el CV dependen de la configuración remota. Sin archivos aprobados se omiten sus enlaces. |
| Auth.js | El panel requiere OAuth con GitHub y autorización en el servidor. |
| Resend | La acción de contacto requiere `RESEND_API_KEY`. Si falla, se mantiene el enlace de correo directo. |

## Verificación

Ejecuta desde la raíz del proyecto con los puertos 3284 y 3285 libres.

```sh
pnpm test
pnpm lint
pnpm exec tsc --noEmit
pnpm build
pnpm test:ui
```

- **Vitest** comprueba el catálogo ante fallos parciales y totales, la validación del formulario, permisos, configuración y archivos.
- **Playwright** abre la compilación local en Edge para Windows y Chromium en los demás sistemas. Si falta Chromium, ejecuta `pnpm exec playwright install chromium`. Comprueba búsqueda, enlaces, navegación por teclado, temas, movimiento reducido y vistas de móvil y escritorio.
- **Datos de prueba.** Solo los servidores de Playwright cargan `playwright-server.mjs`. Uno proporciona contenido ficticio y simula un rechazo de correo. El otro omite foto y CV y simula un envío aceptado. El navegador recibe un PNG y un PDF generados en memoria.

Estas pruebas no validan el inicio de sesión real, la entrega de correo ni las escrituras en servicios remotos. El límite de envíos funciona por instancia.

## Guía del código

| Ruta | Responsabilidad |
| --- | --- |
| [src/app/page.tsx](src/app/page.tsx) | Composición de la portada y lectura de contenido. |
| [src/config/site.ts](src/config/site.ts) | Textos predeterminados, enlaces y selección de proyectos. |
| [src/lib/github.ts](src/lib/github.ts) | Carga y validación de metadatos públicos. |
| [src/components](src/components) | Tarjetas, filtros, contacto y efectos estacionales opcionales. |
| [src/app/portfolio.css](src/app/portfolio.css) | Diseño adaptable y protección de los textos frente a las animaciones. |
| [src/lib/portfolio.test.ts](src/lib/portfolio.test.ts) · [portfolio.spec.ts](portfolio.spec.ts) | Pruebas unitarias, de integración y de navegador. |
