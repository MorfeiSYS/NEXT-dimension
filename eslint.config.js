// @ts-check
const tseslint = require("typescript-eslint");
const angular = require("angular-eslint");

module.exports = tseslint.config(
    {
        ignores: [
            "node_modules/**",
            "build/**",
            "coverage/**",
            ".angular/**",
            "vendor/**",
            "projects/**",
        ],
    },
    {
        files: ["**/*.ts"],
        extends: [...angular.configs.tsRecommended],
        processor: angular.processInlineTemplates,
        plugins: {"@typescript-eslint": tseslint.plugin},
        languageOptions: {
            parserOptions: {
                project: ["tsconfig.json"],
            },
        },
        rules: {
            // Modernization rules (new in angular-eslint 22): off until migrated
            "@angular-eslint/prefer-standalone": "off",
            "@angular-eslint/prefer-inject": "off",
            "@angular-eslint/prefer-on-push-component-change-detection": "off",
            // Legacy violations: warn only
            "@angular-eslint/contextual-lifecycle": "warn",
            "@angular-eslint/directive-selector": ["error", {type: "attribute", prefix: ["app", "my"], style: "camelCase"}],
            "@angular-eslint/component-selector": ["error", {type: "element", prefix: ["app", "my"], style: "kebab-case"}],
            "@typescript-eslint/dot-notation": "off",
            "@typescript-eslint/explicit-member-accessibility": "off",
            "@typescript-eslint/member-ordering": "off",
            "@typescript-eslint/naming-convention": "off",
            "@typescript-eslint/no-empty-function": "off",
            "@typescript-eslint/no-inferrable-types": "error",
            "@typescript-eslint/no-unused-expressions": "error",
            "@typescript-eslint/no-use-before-define": "off",
            "brace-style": ["error", "1tbs"],
            "curly": "off",
            "eol-last": "off",
            "eqeqeq": ["error", "always"],
            "guard-for-in": "off",
            "max-len": "off",
            "no-bitwise": "off",
            "no-caller": "error",
            "no-console": "off",
            "no-debugger": "error",
            "no-empty": "off",
            "no-eval": "error",
            "no-fallthrough": "error",
            "no-new-wrappers": "error",
            "no-redeclare": "error",
            "no-shadow": ["error", {hoist: "all"}],
            "no-trailing-spaces": "error",
            "no-underscore-dangle": "off",
            "no-unused-labels": "error",
            "no-var": "error",
            "radix": "error",
        },
    },
    {
        files: ["**/*.html"],
        extends: [...angular.configs.templateRecommended],
        rules: {},
    },
);
