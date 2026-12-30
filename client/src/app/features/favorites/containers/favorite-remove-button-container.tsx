import { useEffect } from "react";
import { useRemoveFavorite } from "../hooks/use-remove-favorite";
import { useFavoritesLookup } from "../hooks/use-favorites-lookup";
import { FavoriteHeartButton } from "../components/FavoriteHeartButton";

export function FavoriteRemoveButtonContainer({
  heritageId,
  onRemoved,
  className,
}: {
  heritageId: number;
  onRemoved?: () => void;
  className?: string;
}) {
  const { submit, isRemoved, isLoading } = useRemoveFavorite();
  const { setFavorited } = useFavoritesLookup();

  useEffect(() => {
    if (isRemoved) onRemoved?.();
  }, [isRemoved, onRemoved]);

  const handleClick = () => {
    void submit(heritageId).then((ok) => {
      if (ok) setFavorited(heritageId, false);
    });
  };

  return (
    <FavoriteHeartButton
      isFavorited={!isRemoved}
      isLoading={isLoading}
      onClick={handleClick}
      className={className}
    />
  );
}
