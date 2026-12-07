import { defineConfig } from "@playwright/test";
import browserConfig from "./playwright.config";

// Container recreation and the single-player timing run require exclusive use of Compose.
export default defineConfig({
  ...browserConfig,
  testDir: "./tests/persistence",
  workers: 1,
  projects: [{ name: "desktop", use: { viewport: { width: 1280, height: 800 } } }],
});
