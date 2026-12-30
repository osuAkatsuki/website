import {
  keepPreviousData,
  queryOptions,
  skipToken,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  previewUserpage,
  saveAvatar,
  saveBackgroundColour,
  saveBackgroundImage,
  saveUserpage,
} from "#/api/personalisation";
import { refreshProfiles } from "./profile";
import { startOver } from "./session";

export const useSaveAvatar = () => {
  const queryClient = useQueryClient();
  // Its address is in almost everything that was loaded. Even after an error, the website can have the new one already,
  // when only the game's copy couldn't be stored.
  return useMutation({ mutationFn: saveAvatar, onSettled: () => startOver(queryClient) });
};

/** Saves an image or a colour as the background of the player's profile. An empty colour removes it. */
export const useSaveBackground = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (background: File | string) =>
      typeof background === "string" ? saveBackgroundColour(background) : saveBackgroundImage(background),
    onSuccess: () => refreshProfiles(queryClient),
  });
};

const previewQuery = (text: string | undefined) =>
  queryOptions({
    queryKey: ["userpagePreview", text],
    queryFn: text === undefined ? skipToken : () => previewUserpage(text),
    staleTime: Infinity,
  });

/** Returns what a userpage will look like. It's undefined until there is a text. */
export const useUserpagePreview = (text: string | undefined) =>
  useQuery({ ...previewQuery(text), placeholderData: keepPreviousData });

export const useSaveUserpage = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saveUserpage,
    onSuccess: () => refreshProfiles(queryClient),
  });
};
