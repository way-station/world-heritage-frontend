import { createUser } from "../apis";
import { toCreateUserRequest } from "../mapper/to-create-user-request";
import type { CreateUserFormValues } from "../types";
import { useAsyncMutation } from "@shared/hooks/use-async-mutation.ts";

const create = (signal: AbortSignal, values: CreateUserFormValues) =>
  createUser(toCreateUserRequest(values), { signal });

export function useCreateUser() {
  const { submit, data, isLoading, error } = useAsyncMutation(create);

  return { submit, data, isLoading, error };
}
