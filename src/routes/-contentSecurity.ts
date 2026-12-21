import { createIsomorphicFn } from "@tanstack/react-start";
import { gameServerUrl } from "#/domain/urls";

/** Returns what marks our own scripts in a page. It's new for every request. Browsers don't need one. */
export const createNonce = createIsomorphicFn()
  .server((): string | undefined => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16)))))
  .client((): string | undefined => undefined);

const captcha = "https://www.google.com/recaptcha/ https://www.gstatic.com/recaptcha/";

/** Cloudflare adds it to every page, to count visits. */
const analytics = "https://static.cloudflareinsights.com";

/**
 * Tells browsers what a page may load and where its forms may lead, so that a text from a player that isn't made safe
 * somewhere still can't do any harm. Players can use pictures and sounds from everywhere in their userpages.
 */
export const contentSecurityPolicy = (nonce: string): string =>
  [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' ${captcha} ${analytics}`,
    "style-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com https://fonts.googleapis.com",
    "font-src 'self' data: https://cdnjs.cloudflare.com https://fonts.gstatic.com",
    "img-src * data: blob:",
    "media-src *",
    `connect-src 'self' ${gameServerUrl} https://cloudflareinsights.com`,
    `frame-src https://www.youtube.com https://clips.twitch.tv https://recaptcha.google.com/recaptcha/ ${captcha}`,
    "form-action 'self' https://www.paypal.com",
    "base-uri 'none'",
    "object-src 'none'",
    "frame-ancestors 'none'",
  ].join("; ");
