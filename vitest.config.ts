import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";
import { fileURLToPath, URL } from "node:url";

// Runs every Storybook story as a test in a real browser (Playwright/Chromium),
// including the accessibility checks from @storybook/addon-a11y.
export default defineConfig({
  plugins: [
    react({
      babel: { configFile: false, babelrc: false, targets: "defaults" },
    }),
    storybookTest({ configDir: ".storybook" }),
  ],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    name: "storybook",
    browser: {
      enabled: true,
      provider: playwright(),
      headless: true,
      instances: [{ browser: "chromium" }],
    },
    setupFiles: [".storybook/vitest.setup.ts"],
    coverage: {
      include: ["src/components/shared/**/*.{ts,tsx}"],
      exclude: [
        "src/components/shared/**/*.stories.{ts,tsx}",
        "src/components/shared/**/*.types.ts",
        "src/components/shared/**/index.ts",
        "src/components/shared/**/types.ts",
      ],
    },
  },
});
