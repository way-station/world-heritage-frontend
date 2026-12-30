import { removeFavorite } from "../apis";
import { getStoredToken } from "@shared/auth/token-storage.ts";
import { useAsyncMutation } from "@shared/hooks/use-async-mutation.ts";

const remove = async (signal: AbortSignal, worldHeritageId: number) => {
  const token = getStoredToken();
  if (!token) throw new Error("Not authenticated");

  await removeFavorite(worldHeritageId, token, { signal });
};

export function useRemoveFavorite() {
  const { submit, isSuccess: isRemoved, isLoading, error } = useAsyncMutation(remove);

  return { submit, isRemoved, isLoading, error };
}
