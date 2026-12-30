import { deleteUser } from "../apis";
import { useAsyncMutation } from "@shared/hooks/use-async-mutation.ts";

const remove = (signal: AbortSignal, id: number) => deleteUser(id, { signal });

export function useDeleteUser() {
  const { submit, isSuccess: done, isLoading, error } = useAsyncMutation(remove);

  return { submit, done, isLoading, error };
}
