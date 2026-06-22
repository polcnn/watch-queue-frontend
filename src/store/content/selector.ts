"use client";

import _ from "lodash";
import { createSelector } from "@reduxjs/toolkit";
import type { RootState } from "@/store/reducers";

export const selectContentState = (state: RootState) => state.content;
export const selectContentItems = (state: RootState) => state.content.items;
export const selectContentStatus = (state: RootState) =>
  state.content.isLoading;
export const selectContentIsFailure = (state: RootState) =>
  state.content.isFailure;
export const selectContentError = (state: RootState) => state.content.error;

export const selectGenres = createSelector(selectContentItems, (items) => {
  const genres = _.sortBy(_.uniq(items.map((c) => c.genre)));
  return ["All", ...genres];
});

export const selectFilteredContent = (search: string, genre: string) =>
  createSelector(selectContentItems, (items) =>
    items.filter((c) => {
      const matchSearch =
        !search || _.toLower(c.title).includes(_.toLower(search));
      const matchGenre = genre === "All" || c.genre === genre;
      return matchSearch && matchGenre;
    }),
  );
