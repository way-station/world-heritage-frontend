import { useCallback } from "react";
import { getUser } from "../apis";
import { toUserProfile } from "../mapper/to-user-profile";
import { useAsyncQuery } from "@shared/hooks/use-async-query.ts";

export function useGetUser(id: number) {
  const fetchUser = useCallback(
    async (signal: AbortSignal) => toUserProfile(await getUser(id, { signal })),
    [id],
  );
  const { data, isLoading, error } = useAsyncQuery(fetchUser);

  return { data, isLoading, error };
}
