import tanstackQuery from "@tanstack/eslint-plugin-query";
import tanstackRouter from "@tanstack/eslint-plugin-router";
import eslintPluginZod from "eslint-plugin-zod";
import { defineConfig } from "oxlint";

export default defineConfig({
    options: { typeAware: true, typeCheck: true },
    plugins: ["import", "jsx-a11y", "unicorn"],
    jsPlugins: [
        "eslint-plugin-zod",
        "@tanstack/eslint-plugin-router",
        "@tanstack/eslint-plugin-query",
        "./oxlint-plugins/mbs.js",
    ],
    categories: {
        suspicious: "warn",
    },
    settings: {
        react: {
            version: "19",
        },
    },
    rules: {
        ...eslintPluginZod.configs.recommended.rules,
        ...tanstackRouter.configs.recommended.rules,
        ...tanstackQuery.configs.recommended.rules,
        "@tanstack/query/no-void-query-fn": "off",
        "zod/consistent-import": ["error", { syntax: "named" }],
        "import/no-unassigned-import": ["warn", { allow: ["**/*.css"] }],
        "func-style": ["warn", "expression"],
        "prefer-arrow-callback": "warn",
        "mbs/prefer-type-alias": "warn",
        "mbs/no-explicit-return-type": "warn",
        "mbs/no-default-with-catch": "warn",
        "mbs/object-arrow-function": "warn",
    },
    overrides: [
        {
            files: ["client/src/routes/**/*.tsx", "client/src/components/ui/**/*.tsx"],
            rules: {
                "func-style": "off",
            },
        },
    ],
});
