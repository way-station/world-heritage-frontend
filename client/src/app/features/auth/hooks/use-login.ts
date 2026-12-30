import { useCallback } from "react";
import { login, getCurrentUser } from "../apis";
import { toLoginRequest } from "../mapper/to-login-request";
import { setStoredToken } from "@shared/auth/token-storage.ts";
import { useAuth } from "@shared/auth/AuthHooks.ts";
import { useAsyncMutation } from "@shared/hooks/use-async-mutation.ts";
import type { LoginFormValues } from "../types";

export function useLogin() {
  const { setUser } = useAuth();

  const authenticate = useCallback(
    async (signal: AbortSignal, values: LoginFormValues) => {
      const { token } = await login(toLoginRequest(values), { signal });
      const user = await getCurrentUser(token, { signal });
      if (!user) throw new Error("Failed to fetch the current user after login");
      setStoredToken(token);
      setUser(user);
    },
    [setUser],
  );
  const { submit, isLoading, error } = useAsyncMutation(authenticate);

  return { submit, isLoading, error };
}
