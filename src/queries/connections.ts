import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { fetchConnections, unlink } from "#/api/connections";

export const connectionsQuery = queryOptions({ queryKey: ["connections"], queryFn: fetchConnections });

export const useConnections = () => useSuspenseQuery(connectionsQuery).data;

export const useUnlink = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: unlink,
    onSuccess: () => queryClient.invalidateQueries(connectionsQuery),
  });
};
