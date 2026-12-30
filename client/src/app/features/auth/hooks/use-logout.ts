import { useCallback } from "react";
import { logout } from "../apis";
import { getStoredToken } from "@shared/auth/token-storage.ts";
import { useAuth } from "@shared/auth/AuthHooks.ts";
import { useAsyncMutation } from "@shared/hooks/use-async-mutation.ts";

export function useLogout() {
  const { clearAuth } = useAuth();

  const endSession = useCallback(
    async (signal: AbortSignal) => {
      try {
        const token = getStoredToken();
        if (token) await logout(token, { signal });
      } finally {
        // API が失敗しても、この端末では必ずログアウトした状態にする。
        clearAuth();
      }
    },
    [clearAuth],
  );
  const { submit, isLoading, error } = useAsyncMutation(endSession);

  return { submit, isLoading, error };
}
