import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { fetchWebsite } from "#/api/website";

export const websiteQuery = queryOptions({ queryKey: ["website"], queryFn: fetchWebsite });

export const useWebsite = () => useSuspenseQuery(websiteQuery).data;
