import { fileURLToPath } from "node:url";

import eslintPluginZod from "eslint-plugin-zod";
import { defineConfig } from "oxlint";

export default defineConfig({
    options: { typeAware: true, typeCheck: true },
    plugins: ["import", "jsx-a11y", "unicorn"],
    jsPlugins: ["eslint-plugin-zod", fileURLToPath(new URL("./oxlint-plugins/mbs.js", import.meta.url))],
    categories: {
        suspicious: "warn",
    },
    rules: {
        ...eslintPluginZod.configs.recommended.rules,
        "zod/consistent-import": ["error", { syntax: "named" }],
        "import/no-unassigned-import": ["error", { allow: ["**/*.css"] }],
        "func-style": ["error", "expression"],
        "prefer-arrow-callback": "error",
        "mbs/prefer-type-alias": "error",
        "mbs/no-explicit-return-type": "error",
        "mbs/no-default-with-catch": "error",
        "mbs/object-arrow-function": "error",
    },
});
