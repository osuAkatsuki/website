const here = "https://akatsuki.invalid";

/**
 * Returns the address of a page that people go to after logging in, or nothing if it isn't one of ours. Our login must
 * not lead to other websites, which could pretend to be us. Browsers have their own idea of what an address means,
 * such as "/\example.com", so this reads it like they do.
 */
export const safeRedirect = (address: string): string | undefined => {
  if (!address.startsWith("/") || !URL.canParse(address, here)) return undefined;
  const { origin, pathname, search, hash } = new URL(address, here);
  // "/.//example.com" becomes "//example.com", which is another website.
  if (origin !== here || pathname.startsWith("//")) return undefined;
  return pathname + search + hash;
};
