/** What can be uploaded, for the `accept` of an input. */
export const imageTypes = ["image/png", "image/jpeg", "image/gif"] as const;

export const avatarTypes = [...imageTypes, "image/webp"] as const;

export type ImageType = (typeof avatarTypes)[number];

const biggestFile = 10 * 1024 * 1024;

/** Checks what can be known before a file is sent. The API also looks at the picture in it. */
export const canUpload = (
  { type, size }: { type: string; size: number },
  types: readonly ImageType[],
): boolean => types.some((known) => known === type) && size <= biggestFile;
