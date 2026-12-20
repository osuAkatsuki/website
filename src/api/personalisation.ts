import { z } from "zod/mini";
import { send, sendOnly, upload } from "./client";

/** What can be wrong with an image. */
export type ImageRefusal = "image_too_big" | "not_an_image" | "busy";

export type BackgroundRefusal = ImageRefusal | "supporters_only" | "wrong_colour";

/** Saves a colour such as "#ff66aa" as the background of the profile. An empty one removes it. */
export const saveBackgroundColour = (colour: string) => sendOnly("/users/self/background", { colour });

export const saveBackgroundImage = (image: File) => upload("/users/self/background/image", image);

export const saveAvatar = (image: File) => upload("/users/self/avatar", image);

/** Returns the HTML of a text with BBCode, without saving it. */
export const previewUserpage = async (text: string) => {
  const { html } = await send("/userpage/preview", { text }, z.object({ html: z.string() }));
  return html;
};

export const saveUserpage = (text: string) => sendOnly("/users/self/userpage", { data: text });
