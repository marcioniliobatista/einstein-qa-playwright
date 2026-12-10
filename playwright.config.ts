import "dotenv/config";

import { defineConfig, devices } from "@playwright/test";

const isCI = !!process.env.CI;

export default defineConfig({
  testDir: "./tests",

  // Execução e isolamento
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 1 : 2,

  // Tempo limite
  timeout: 30_000,
  expect: {
    timeout: 5_000,
  },

  // Relatórios
  reporter: [["list"], ["html", { open: "never" }]],

  // Configurações compartilhadas
  use: {
    baseURL: process.env.WEB_BASE_URL,

    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",

    actionTimeout: 10_000,
    navigationTimeout: 15_000,
  },

  // Navegador utilizado inicialmente
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
      },
    },
  ],
});
