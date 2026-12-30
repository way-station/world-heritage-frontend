import { useAddFavorite } from "../hooks/use-add-favorite";
import { useRemoveFavorite } from "../hooks/use-remove-favorite";
import { useFavoritesLookup } from "../hooks/use-favorites-lookup";
import { useAuth } from "@shared/auth/AuthHooks.ts";
import { FavoriteHeartButton } from "../components/FavoriteHeartButton";

export function FavoriteButtonContainer({
  heritageId,
  className,
}: {
  heritageId: number;
  className?: string;
}) {
  const { user } = useAuth();
  const { isFavorited: isFavoritedInLookup, setFavorited } = useFavoritesLookup();
  const { submit: submitAdd, isLoading: isAdding } = useAddFavorite();
  const { submit: submitRemove, isLoading: isRemoving } = useRemoveFavorite();

  if (!user) return null;

  const isFavorited = isFavoritedInLookup(heritageId);

  const handleClick = () => {
    if (isFavorited) {
      void submitRemove(heritageId).then((ok) => {
        if (ok) setFavorited(heritageId, false);
      });
    } else {
      void submitAdd(heritageId).then((ok) => {
        if (ok) setFavorited(heritageId, true);
      });
    }
  };

  return (
    <FavoriteHeartButton
      isFavorited={isFavorited}
      isLoading={isAdding || isRemoving}
      onClick={handleClick}
      className={className}
    />
  );
}
