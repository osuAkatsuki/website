import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { fetchPremium } from "#/api/premium";

export const premiumQuery = queryOptions({ queryKey: ["premium"], queryFn: fetchPremium });

export const usePremium = () => useSuspenseQuery(premiumQuery).data;
