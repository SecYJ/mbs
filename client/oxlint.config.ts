import tanstackQuery from "@tanstack/eslint-plugin-query";
import tanstackRouter from "@tanstack/eslint-plugin-router";
import tailwindcss from "eslint-plugin-tailwindcss";
import { defineConfig } from "oxlint";

import base from "../oxlint.config.ts";

export default defineConfig({
    extends: [base],
    jsPlugins: ["@tanstack/eslint-plugin-router", "@tanstack/eslint-plugin-query", "eslint-plugin-tailwindcss"],
    plugins: [],
    settings: {
        react: {
            version: "19",
        },
        tailwindcss: {
            cssConfigPath: "./src/styles.css",
        },
    },
    rules: {
        ...tanstackRouter.configs.recommended.rules,
        ...tanstackQuery.configs.recommended.rules,
        "@tanstack/query/no-void-query-fn": "off",
        ...("rules" in tailwindcss.configs.recommended ? tailwindcss.configs.recommended.rules : {}),
        "tailwindcss/no-unnecessary-arbitrary-value": "off",
        "tailwindcss/no-custom-classname": [
            "error",
            {
                whitelist: [
                    "dark",
                    "toaster",
                    "eyebrow",
                    "tabular-num",
                    "display-italic",
                    "hairline-draw-in",
                    "login-input-underline",
                    "admin-shell",
                    "admin-table",
                    "pending-.*",
                    "fc-dark-theme",
                ],
            },
        ],
    },
    overrides: [
        {
            files: ["src/routes/**/*.tsx", "src/components/ui/**/*.tsx"],
            rules: {
                "func-style": "off",
            },
        },
    ],
});
