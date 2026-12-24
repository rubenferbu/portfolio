import { defineConfig } from "vitest/config";
export default defineConfig({
  resolve: { alias: { "@": process.cwd().replaceAll("\\", "/") } },
  test: { include: ["src/**/*.test.ts"] },
});
