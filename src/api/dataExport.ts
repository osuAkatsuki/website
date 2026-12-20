import { download } from "./client";
import type { PasswordCheckRefusal } from "./settings";

export type ExportRefusal = PasswordCheckRefusal | "too_many_exports" | "busy";

/** Returns a zip file with what we store about the player, who also gets an email about it. */
export const exportData = (currentPassword: string, language: string) =>
  download("/users/self/data", { current_password: currentPassword }, { language });
