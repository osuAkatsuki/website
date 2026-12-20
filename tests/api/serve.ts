// `pnpm api`: an API to develop against. Mika is logged in at first, and everybody can log in as her with any password.
import { createApi } from "./api.ts";
import { mika } from "./data.ts";
import { listen } from "./listen.ts";

const api = createApi(mika);
const missing = { message: "Add this to tests/api/api.ts." };

const { origin } = await listen(
  async (request) => (await api(request)) ?? Response.json(missing, { status: 501 }),
  40001,
);
console.log(`The API is at ${origin}`);
