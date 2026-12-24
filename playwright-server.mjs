// Playwright-only Node preload. Never imported by the app.
const empty = process.argv.includes("3285");
Object.assign(process.env, {
  GLOBAL_CONFIG_ID: empty ? "" : "fixture",
  GLOBAL_CONFIG_READ_TOKEN: empty ? "" : "fixture",
  VERCEL_TEAM_ID: "",
  VERCEL_API_TOKEN: "",
  BLOB_READ_WRITE_TOKEN: "",
  RESEND_API_KEY: "re_fixture",
  NEXT_TELEMETRY_DISABLED: "1",
});
const values = new Map([
  ["photoUrl", "/api/files/fixture.png"],
  ["cvUrl", "/api/files/fixture.pdf"],
  ["whatIDo", "Contenido local de prueba"],
]);
const original = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const url = new URL(input instanceof Request ? input.url : input);
  if (url.hostname === "127.0.0.1" || url.hostname === "localhost") return original(input, init);
  if (!empty && url.hostname === "global-config.vercel.com") {
    return Response.json(values.get(url.pathname.split("/").pop()) ?? null);
  }
  if (url.hostname === "api.resend.com") {
    return empty ? Response.json({ id: "local" })
      : Response.json({ name: "validation_error", message: "fixture" }, { status: 422 });
  }
  return new Response(null, { status: 503 });
};
