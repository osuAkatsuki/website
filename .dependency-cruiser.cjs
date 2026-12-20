// The layers, from top to bottom. Each may only use those below it.
const layers = ["routes", "pages", "components", "queries", "api", "i18n", "domain"];

const forbidden = layers.slice(1).map((layer, i) => ({
  name: `${layer}-only-uses-lower-layers`,
  severity: "error",
  from: { path: `^src/${layer}/` },
  to: { path: `^src/(${layers.slice(0, i + 1).join("|")})/` },
}));

module.exports = {
  forbidden: [
    ...forbidden,
    {
      name: "no-circular",
      severity: "error",
      // The generated list of routes uses the type of the router, which uses the list.
      from: { pathNot: "^src/(router\\.tsx|routeTree\\.gen\\.ts)$" },
      to: { circular: true },
    },
    {
      name: "components-dont-fetch",
      comment: "Components get their data as props, so that they can be used and tested anywhere.",
      severity: "error",
      from: { path: "^src/components/" },
      to: { path: "^src/(queries|api)/", dependencyTypesNot: ["type-only"] },
    },
    {
      name: "components-are-shared",
      comment:
        "What only one page uses belongs to that page. Their styles are next to them, and these pages are for all.",
      severity: "error",
      from: {},
      module: {
        path: "^src/components/",
        pathNot: "\\.css$|\\.test\\.ts$|/(ErrorPage|NotFoundPage|ForbiddenPage|Heading)\\.tsx$",
        numberOfDependentsLessThan: 2,
      },
    },
    {
      name: "pages-dont-use-each-other",
      comment: "What two pages need belongs in components.",
      severity: "error",
      from: { path: "^src/pages/([^/]+)/" },
      to: { path: "^src/pages/", pathNot: "^src/pages/$1/" },
    },
    {
      name: "domain-is-pure",
      severity: "error",
      from: { path: "^src/domain/" },
      to: { dependencyTypes: ["npm"] },
    },
    {
      name: "no-orphans",
      severity: "error",
      from: { orphan: true, pathNot: "\\.d\\.ts$|routeTree\\.gen|^src/(router|start|server)\\.tsx?$" },
      to: {},
    },
    {
      name: "not-to-dev-dependencies",
      severity: "error",
      from: { path: "^src", pathNot: "\\.test\\.tsx?$" },
      to: { dependencyTypes: ["npm-dev"], dependencyTypesNot: ["type-only"] },
    },
  ],
  options: {
    tsConfig: { fileName: "tsconfig.json" },
    tsPreCompilationDeps: true,
    doNotFollow: { path: "node_modules" },
    enhancedResolveOptions: { exportsFields: ["exports"], conditionNames: ["import", "default"] },
  },
};
