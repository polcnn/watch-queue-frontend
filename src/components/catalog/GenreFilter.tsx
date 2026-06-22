"use client";

import { useAppDispatch, useAppSelector } from "@/store";
import { uiActions } from "@/store/ui/action";
import { selectActiveGenre } from "@/store/ui/selector";
import { selectGenres } from "@/store/content/selector";
import { useLocale } from "@/hooks/useLocale";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const GenreFilter = ({ className }: { className?: string }) => {
  const dispatch = useAppDispatch();
  const genres = useAppSelector(selectGenres);
  const activeGenre = useAppSelector(selectActiveGenre);
  const { t } = useLocale();

  return (
    <Select
      value={activeGenre}
      onValueChange={(value) => dispatch(uiActions.setActiveGenre(value))}
    >
      <SelectTrigger size="sm" className={className}>
        <SelectValue placeholder={t("filter.label")}>
          {activeGenre === "All" ? t("filter.all") : activeGenre}
        </SelectValue>
      </SelectTrigger>

      <SelectContent>
        <SelectItem value="All">{t("filter.all")}</SelectItem>

        {genres
          .filter((g) => g !== "All")
          .map((genre) => (
            <SelectItem key={genre} value={genre}>
              {genre}
            </SelectItem>
          ))}
      </SelectContent>
    </Select>
  );
};

export default GenreFilter;
