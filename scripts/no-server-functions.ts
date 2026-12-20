import type { Plugin } from "vite";

const adapter = "/start-client-core/dist/esm/client/ServerFunctionSerializationAdapter.js";

/**
 * Leaves out what calls server functions, which we don't have. TanStack Start loads it in every browser
 * otherwise, about a tenth of our JavaScript.
 */
export const noServerFunctions = (): Plugin => {
  let replaced = false;
  return {
    name: "no-server-functions",
    apply: "build",
    applyToEnvironment: (environment) => environment.name === "client",
    load: {
      filter: { id: /ServerFunctionSerializationAdapter\.js/ },
      handler(id) {
        if (!id.split("?")[0]?.endsWith(adapter)) return null;
        replaced = true;
        return `export const ServerFunctionSerializationAdapter = {
          key: "$TSS/serverfn",
          test: () => false,
          toSerializable: () => { throw new Error("There are no server functions."); },
          fromSerializable: () => { throw new Error("There are no server functions."); },
        };`;
      },
    },
    buildEnd(error) {
      if (!error && !replaced)
        this.error(`TanStack Start doesn't have ${adapter} anymore. Look for what replaced it.`);
    },
  };
};
