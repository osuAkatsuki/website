import js from "@eslint/js";
import query from "@tanstack/eslint-plugin-query";
import router from "@tanstack/eslint-plugin-router";
import jsxA11y from "eslint-plugin-jsx-a11y";
import reactHooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";

const noRawHtml = {
  selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']",
  message: "Only src/components/TrustedHtml.tsx may insert HTML, so that there's one place to check.",
};

const noDefaultExport = {
  selector: "ExportDefaultDeclaration",
  message: "Give it a name, so that it's called the same everywhere.",
};

const href = "JSXOpeningElement[name.name='a'] > JSXAttribute[name.name='href']";
// Other programs answer these, and files aren't pages. `isOwnPage` in src/domain/urls.ts says the same about texts.
const ownPage = "/^(\\u002F(?!\\u002F|discord$|(api|static|web\\u002Freplays)\\u002F)|\\?)/";
const noPlainLinks = [`Literal[value=${ownPage}]`, `TemplateElement:first-child[value.raw=${ownPage}]`].map(
  (address) => ({
    selector: `${href} ${address}`,
    message: "Use <Link>. An <a> loads the whole website again.",
  }),
);

// Those that end with .invalid exist nowhere.
const wholeAddress = "/^https?:\\u002F\\u002F(?!.*\\.invalid$)./";
const noAddresses = [`Literal[value=${wholeAddress}]`, `TemplateElement[value.raw=${wholeAddress}]`].map(
  (selector) => ({ selector, message: "Addresses of other websites belong in src/domain/urls.ts." }),
);

export default tseslint.config(
  { ignores: ["eslint.config.js", ".dependency-cruiser.cjs", ".output", "src/routeTree.gen.ts"] },
  js.configs.recommended,
  tseslint.configs.strictTypeChecked,
  tseslint.configs.stylisticTypeChecked,
  reactHooks.configs.flat["recommended-latest"],
  jsxA11y.flatConfigs.strict,
  router.configs["flat/recommended"],
  query.configs["flat/recommended-strict"],
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    linterOptions: { reportUnusedDisableDirectives: "error" },
    rules: {
      "@typescript-eslint/switch-exhaustiveness-check": "error",
      "@typescript-eslint/consistent-type-imports": "error",
      "@typescript-eslint/only-throw-error": [
        "error",
        // The router's way to leave a page that is loading
        {
          allow: [{ from: "package", package: "@tanstack/router-core", name: ["Redirect", "NotFoundError"] }],
        },
      ],
      // Numbers read the same in a text as anywhere else.
      "@typescript-eslint/restrict-template-expressions": ["error", { allowNumber: true }],
      "no-else-return": "error",
      "no-restricted-imports": [
        "error",
        {
          paths: [
            { name: "zod", message: "Use zod/mini, which is much smaller in the browser." },
            {
              name: "@tanstack/react-start",
              importNames: ["createServerFn"],
              message: "Loaders run on the server and in the browser, and talk to the API from both.",
            },
          ],
        },
      ],
      "no-console": "error",
      "no-restricted-syntax": ["error", noRawHtml, noDefaultExport, ...noPlainLinks, ...noAddresses],
      "react-hooks/exhaustive-deps": "error",
    },
  },
  {
    // Their tools ask for a default export.
    files: ["*.config.ts", "src/server.ts"],
    rules: { "no-restricted-syntax": ["error", noRawHtml] },
  },
  {
    files: ["src/components/TrustedHtml.tsx"],
    rules: { "no-restricted-syntax": "off" },
  },
  {
    files: [
      "src/domain/urls.ts",
      "src/routes/-contentSecurity.ts",
      "src/**/*.test.*",
      "scripts/**",
      "tests/**",
    ],
    rules: { "no-restricted-syntax": ["error", noRawHtml, noDefaultExport] },
  },
  {
    // Run by hand, and they talk to whoever runs them.
    files: ["scripts/**", "tests/api/serve.ts"],
    rules: { "no-console": "off" },
  },
);
