"use client";

import { useState } from "react";

export function SearchBar({
  onSearch,
  loading,
}: {
  onSearch: (q: string) => void;
  loading?: boolean;
}) {
  const [query, setQuery] = useState("");

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSearch(query); }} className="relative">
      <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-neutral-700" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder='Search... "startup advice from January"'
        className="w-full bg-neutral-900/50 border border-neutral-800 rounded-md px-3 py-2 pl-9 text-[12px] text-neutral-300 focus:outline-none focus:border-blue-500/30 placeholder:text-neutral-700 transition-colors"
      />
      {query && (
        <button type="button" onClick={() => { setQuery(""); onSearch(""); }} className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-700 hover:text-neutral-400 text-[10px]">
          Clear
        </button>
      )}
    </form>
  );
}
