This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Pruebas locales del portfolio

Con Node 22 y pnpm 11, ejecutar en orden:

    pnpm install --frozen-lockfile
    pnpm test
    pnpm lint
    pnpm exec tsc --noEmit
    pnpm build
    pnpm test:ui

Playwright usa Edge en Windows y Chromium en otros sistemas (pnpm exec playwright install chromium).
Dejar libres los puertos locales 3284 y 3285. El primer servidor usa contenido ficticio
y simula un rechazo de Resend. El segundo omite la foto y el CV y simula un envio aceptado.
Solo esos procesos cargan playwright-server.mjs. No se requieren claves de GitHub,
Vercel ni Resend. La compilacion puede necesitar red para las fuentes de Google.

Playwright intercepta los archivos en el navegador y entrega un PNG y un PDF generados
en memoria. Vitest comprueba la ruta de descarga con Blob simulado. La suite no verifica
la cuenta OAuth, el almacenamiento real ni la entrega de correo. No incluye pruebas
automaticas contra servicios reales.
