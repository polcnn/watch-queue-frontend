"use client";

import SearchBar from "./SearchBar";
import GenreFilter from "./GenreFilter";
import ContentGrid from "./ContentGrid";

const BrowseView = () => (
  <div className="flex flex-col">
    <div className="flex items-center gap-2 border-b border-border p-3 md:hidden">
      <SearchBar />

      <GenreFilter />
    </div>

    <ContentGrid />
  </div>
);

export default BrowseView;
