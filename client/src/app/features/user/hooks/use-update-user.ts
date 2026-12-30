import { updateUser } from "../apis";
import { toUpdateUserRequest } from "../mapper/to-update-user-request";
import { toUserProfile } from "../mapper/to-user-profile";
import type { UpdateUserFormValues } from "../mapper/to-update-user-request";
import { useAsyncMutation } from "@shared/hooks/use-async-mutation.ts";

const update = async (signal: AbortSignal, id: number, values: UpdateUserFormValues) =>
  toUserProfile(await updateUser(id, toUpdateUserRequest(values), { signal }));

export function useUpdateUser() {
  const { submit, data, isLoading, error } = useAsyncMutation(update);

  return { submit, data, isLoading, error };
}
