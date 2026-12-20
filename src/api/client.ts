import { z } from "zod/mini";
import { Refusal } from "#/domain/refusal";
import { apiTransport } from "./environment";

/** In milliseconds. */
const timeout = 20_000;
/** Files can be big, and take long to make. The website's proxy gives up at this point too. */
const fileTimeout = 100_000;

/** The API couldn't be reached, or answered with something that it shouldn't. What it refuses is a `Refusal`. */
export class ApiError extends Error {
  override name = "ApiError";
}

/** Reads something, and checks that it looks as expected. */
export const get = async <T>(
  path: string,
  query: Query,
  schema: z.ZodMiniType<T>,
  milliseconds?: number,
): Promise<T> => readAnswer(path, await request(path, { query }, milliseconds), schema);

/** Returns null if the API says that something doesn't exist, or if it refuses for a reason that means the same. */
export const orNull = async <T>(answer: Promise<T>, reason?: string): Promise<T | null> => {
  try {
    return await answer;
  } catch (error) {
    if (error instanceof Refusal && (error.status === 404 || error.reason === reason)) return null;
    throw error;
  }
};

/** Changes something, and returns what the API says about it. */
export const send = async <T>(
  path: string,
  body: object,
  schema: z.ZodMiniType<T>,
  options?: PostOptions,
): Promise<T> => readAnswer(path, await post(path, body, options), schema);

/** Changes something that has no answer. */
export const sendOnly = async (path: string, body: object, options?: PostOptions): Promise<void> => {
  await post(path, body, options);
};

/** Asks for a file, which can take long. */
export const download = async (path: string, body: object, options?: PostOptions): Promise<Blob> => {
  const response = await post(path, body, options, fileTimeout);
  return response.blob();
};

/** Sends an image. */
export const upload = async (path: string, image: File): Promise<void> => {
  const headers = { "content-type": image.type };
  await request(path, { method: "POST", body: image, headers }, fileTimeout);
};

interface PostOptions {
  /** For emails, which are written in English and in this language. */
  language?: string;
}

const post = (path: string, body: object, { language }: PostOptions = {}, milliseconds?: number) => {
  const headers = { "content-type": "application/json", ...(language && { "accept-language": language }) };
  return request(path, { method: "POST", body: JSON.stringify(body), headers }, milliseconds);
};

type Query = Readonly<Record<string, string | number | undefined>>;

interface RequestOptions {
  method?: "POST";
  query?: Query;
  headers?: Record<string, string>;
  body?: BodyInit;
}

/** Errors only have the path, because browsers get to see them, and where our servers are is private. */
const request = async (
  path: string,
  { query = {}, headers, ...init }: RequestOptions,
  milliseconds = timeout,
): Promise<Response> => {
  const address = `/api/v1${path}${searchOf(query)}`;
  const transport = apiTransport(address);
  let response: Response;
  try {
    response = await fetch(transport.origin + address, {
      ...init,
      // TanStack Query decides what's still fresh. Browsers would even keep a wrong redirect forever.
      cache: "no-store",
      headers: { ...transport.headers, ...headers },
      signal: AbortSignal.timeout(milliseconds),
    });
  } catch (cause) {
    throw new ApiError(`${path} couldn't be reached.`, { cause });
  }
  if (!response.ok) throw await failureOf(path, response);
  return response;
};

const searchOf = (query: Query): string => {
  const search = new URLSearchParams();
  for (const [name, value] of Object.entries(query)) {
    if (value !== undefined) search.set(name, String(value));
  }
  return search.size > 0 ? `?${search}` : "";
};

const refusal = z.object({
  message: z.optional(z.string()),
  reason: z.optional(z.string()),
  user_id: z.optional(z.number()),
});

const failureOf = async (path: string, response: Response): Promise<Error> => {
  const {
    message = "",
    reason,
    user_id: userId,
  } = refusal.safeParse(await readJson(path, response)).data ?? {};
  // The API also says why if it's too busy, for example, which is a 503.
  if (response.status >= 500 && reason === undefined) {
    return new ApiError(`${path} answered with status ${response.status}.`);
  }
  return new Refusal(message, { status: response.status, reason: reason ?? "unknown", userId });
};

const readAnswer = async <T>(path: string, response: Response, schema: z.ZodMiniType<T>): Promise<T> => {
  const parsed = schema.safeParse(await readJson(path, response));
  if (!parsed.success) throw new ApiError(`${path} answered unexpectedly: ${z.prettifyError(parsed.error)}`);
  return parsed.data;
};

const readJson = async (path: string, response: Response): Promise<unknown> => {
  try {
    return await response.json();
  } catch (cause) {
    throw new ApiError(`${path} answered with status ${response.status}, but not with JSON.`, { cause });
  }
};
