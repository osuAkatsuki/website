import {
  queryOptions,
  skipToken,
  useMutation,
  useQuery,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";
import { fetchRegistration, fetchVerification, register } from "#/api/registration";

export const registrationQuery = queryOptions({ queryKey: ["registration"], queryFn: fetchRegistration });

export const useRegistration = () => useSuspenseQuery(registrationQuery).data;

export const useRegister = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: register,
    onSuccess: () => {
      // The visitor has an account now.
      void queryClient.invalidateQueries(registrationQuery);
    },
  });
};

export const verificationQuery = (userId: number | undefined) =>
  queryOptions({
    queryKey: ["registration", "verification", userId],
    queryFn: userId === undefined ? skipToken : () => fetchVerification(userId),
  });

/** Asks every few seconds if a new account was verified, as that happens in the game. */
export const useVerification = (userId: number | undefined) =>
  useQuery({
    ...verificationQuery(userId),
    refetchInterval: ({ state }) => (state.data === null ? false : 5000),
  }).data;
