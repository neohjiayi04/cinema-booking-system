import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    proxy: {
      "/api": {
        target: "http://127.0.0.1:3001",
        changeOrigin: true,
      },
      "/ws": {
        target: "ws://127.0.0.1:3001",
        ws: true,
        changeOrigin: true,
      },
    },
  },
  test: {
    environment: "jsdom", //Simulates a browser for React tests
    globals: true,
    setupFiles: "./src/test/setup.js", //Loads shared testing configuration
    css: false, //Disables CSS imports in tests
    clearMocks: true, //Clears mock history between tests
    testTimeout: 15000, //Gives slow tests (e.g. userEvent typing) more time when the machine is busy
  }
});