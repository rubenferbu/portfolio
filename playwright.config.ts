import { defineConfig } from "@playwright/test";
const baseURL = "http://127.0.0.1:3284";
export default defineConfig({
  testMatch: "portfolio.spec.ts",
  use: { baseURL, channel: process.platform === "win32" ? "msedge" : undefined },
  webServer: [3284, 3285].map(port => ({
    command: "node --import ./playwright-server.mjs node_modules/next/dist/bin/next start -H 127.0.0.1 -p " + port,
    url: "http://127.0.0.1:" + port,
    reuseExistingServer: false,
  })),
});
