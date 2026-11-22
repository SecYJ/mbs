/// <reference types="vitest/config" />
import process from "node:process";
import { fileURLToPath } from "node:url";

import reactScan from "@react-scan/vite-plugin-react-scan";
import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig, loadEnv } from "vite";
import { unstableRolldownAdapter } from "vite-bundle-analyzer";
import { analyzer } from "vite-bundle-analyzer";
import { configDefaults } from "vitest/config";

const analyzeClientBundle = process.env.ANALYZE === "true";
const enableReactScan = process.env.REACT_SCAN === "true";
const clientBundleAnalyzer = unstableRolldownAdapter(
    analyzer({
        analyzerMode: "static",
        enabled: analyzeClientBundle,
        fileName: "client-stats",
        openAnalyzer: false,
        reportTitle: "Client Bundle Analyzer",
    }),
);

const DEFAULT_SERVER_ORIGIN = "http://127.0.0.1:3000";

const config = defineConfig(({ mode }) => ({
    test: {
        projects: [
            {
                resolve: {
                    alias: {
                        "@": fileURLToPath(new URL("./src", import.meta.url)),
                    },
                },
                test: {
                    name: "unit",
                    globals: true,
                    include: ["src/**/*.test.ts"],
                    exclude: [...configDefaults.exclude, "src/**/*.browser.test.tsx"],
                    environment: "node",
                },
            },
            {
                extends: true,
                test: {
                    name: "browser",
                    testTimeout: 5000,
                    globals: true,
                    include: ["src/**/*.browser.test.tsx"],
                    browser: {
                        enabled: true,
                        headless: true,
                        provider: playwright({
                            contextOptions: {
                                colorScheme: "dark",
                            },
                        }),
                        instances: [
                            {
                                browser: "chromium",
                                setupFiles: ["./vitest.setup.ts"],
                            },
                        ],
                    },
                },
            },
        ],
    },
    resolve: {
        alias: {
            "@": fileURLToPath(new URL("./src", import.meta.url)),
        },
    },
    server: {
        proxy: {
            "/api": loadEnv(mode, process.cwd(), "").SERVER_ORIGIN || DEFAULT_SERVER_ORIGIN,
        },
    },
    build: {
        rolldownOptions: {
            output: {
                codeSplitting: {
                    // minSize 0 so each requested group materializes even when small.
                    minSize: 0,
                    // `[\\/]` matches the path separator on both POSIX and Windows.
                    // Base libs (react, zod) get higher priority so dependents like the
                    // zod resolver reference those chunks instead of duplicating them.
                    groups: [
                        { name: "react", test: /node_modules[\\/](react-dom|react)[\\/]/, priority: 100 },
                        { name: "zod", test: /node_modules[\\/]zod[\\/]/, priority: 1 },
                        {
                            name: "form",
                            test: /node_modules[\\/](react-hook-form|@hookform[\\/]resolvers)[\\/]/,
                        },
                        { name: "calendar", test: /node_modules[\\/]@fullcalendar[\\/]/ },
                        { name: "ui", test: /node_modules[\\/]@base-ui[\\/]/ },
                        { name: "legend-list", test: /node_modules[\\/]@legendapp[\\/]list[\\/]/ },
                        { name: "xstate", test: /node_modules[\\/](xstate|@xstate[\\/]react)[\\/]/ },
                    ],
                },
            },
        },
    },
    plugins: [
        // zod v4's entry does `export * as locales from "./locales/index.js"`, pulling
        // all ~50 locale files. We only use the default `en` (imported directly by zod
        // core), so stub the barrel to drop the rest. Manual chunking preserves this
        // otherwise-tree-shaken export, so without this the zod chunk bundles them all.
        {
            name: "stub-unused-zod-locales",
            load: (id: string) => {
                if (id.replace(/\\/g, "/").endsWith("/zod/v4/locales/index.js")) {
                    return "export {};";
                }
            },
        },
        tanstackRouter({ target: "react", autoCodeSplitting: true }),
        tailwindcss(),
        react(),
        babel({
            presets: [reactCompilerPreset()],
        }),
        ...(enableReactScan ? [reactScan({ enable: true })] : []),
        clientBundleAnalyzer,
    ],
}));

export default config;
