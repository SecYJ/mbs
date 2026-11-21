import { defineConfig } from "oxfmt";

export default defineConfig({
    ignorePatterns: ["AGENTS.md", "routeTree.gen.ts", "**/drizzle/**", "**/dist/**"],
    printWidth: 120,
    tabWidth: 4,
    sortImports: true,
    sortTailwindcss: {
        stylesheet: "./client/src/styles.css",
        functions: ["cn"],
    },
});
