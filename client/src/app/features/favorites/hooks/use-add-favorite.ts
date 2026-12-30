import { addFavorite } from "../apis";
import { getStoredToken } from "@shared/auth/token-storage.ts";
import { useAsyncMutation } from "@shared/hooks/use-async-mutation.ts";

const add = async (signal: AbortSignal, worldHeritageId: number) => {
  const token = getStoredToken();
  if (!token) throw new Error("Not authenticated");

  await addFavorite({ world_heritage_id: worldHeritageId }, token, { signal });
};

export function useAddFavorite() {
  const { submit, isSuccess: isAdded, isLoading, error } = useAsyncMutation(add);

  return { submit, isAdded, isLoading, error };
}
