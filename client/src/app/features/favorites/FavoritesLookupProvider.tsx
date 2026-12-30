import React, { createContext, useMemo } from "react";
import type { ReactNode } from "react";
import { useAuth } from "@shared/auth/AuthHooks.ts";
import { useIsFavorited } from "./hooks/use-is-favorited";

type FavoritesLookupContextValue = {
  isFavorited: (heritageId: number) => boolean;
  setFavorited: (heritageId: number, favorited: boolean) => void;
  isLoading: boolean;
  error: unknown;
};

const FavoritesLookupContext = createContext<FavoritesLookupContextValue | undefined>(undefined);

function FavoritesLookupInner({ enabled, children }: { enabled: boolean; children: ReactNode }) {
  const { isFavorited, setFavorited, isLoading, error } = useIsFavorited(enabled);

  const value = useMemo(
    () => ({ isFavorited, setFavorited, isLoading, error }),
    [isFavorited, setFavorited, isLoading, error],
  );

  return (
    <FavoritesLookupContext.Provider value={value}>{children}</FavoritesLookupContext.Provider>
  );
}

// GET /api/v1/favorites を一覧ページのカード枚数分バラバラに叩かないよう、
// 取得は最上位でこのProviderが1回だけ行い、各カードは共有のlookupを参照する。
export const FavoritesLookupProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user } = useAuth();

  // ユーザーが確定するまで(認証の確認中と未ログイン)は取得しない。
  // keyでuser切り替え時にuseIsFavoritedを再マウントし、ログイン/ログアウトを反映する。
  return (
    <FavoritesLookupInner key={user?.id ?? "anonymous"} enabled={user !== null}>
      {children}
    </FavoritesLookupInner>
  );
};

export default FavoritesLookupContext;
