"use client";

import { useState, useEffect, useCallback } from "react";
import { SearchBar } from "@/components/SearchBar";
import { FilterBar } from "@/components/FilterBar";
import { ItemCard } from "@/components/ItemCard";
import { ItemDetail } from "@/components/ItemDetail";
import { Sidebar } from "@/components/Sidebar";
import { AddItemModal } from "@/components/AddItemModal";
import { CollectionsView } from "@/components/CollectionsView";

type Item = {
  id: string;
  platform: string;
  sourceType: string;
  originalUrl: string;
  authorName: string | null;
  authorHandle: string | null;
  title: string | null;
  contentText: string | null;
  mediaType: string | null;
  mediaUrls: string[] | null;
  screenshot: string | null;
  bookmarkedAt: string | null;
  capturedAt: string;
  summary: string | null;
  topics: string[] | null;
  similarity?: number;
  tags?: { tag: { id: string; name: string } }[];
};

type Filters = {
  platform?: string;
  mediaType?: string;
  author?: string;
  sort?: string;
};

export default function Home() {
  const [items, setItems] = useState<Item[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [filters, setFilters] = useState<Filters>({});
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Item[] | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [activeView, setActiveView] = useState<"inbox" | "collections">(
    "inbox"
  );

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.platform) params.set("platform", filters.platform);
      if (filters.mediaType) params.set("mediaType", filters.mediaType);
      if (filters.author) params.set("author", filters.author);
      if (filters.sort) params.set("sort", filters.sort);

      const res = await fetch(`/api/items?${params}`);
      const data = await res.json();
      setItems(data.items || []);
      setTotal(data.total || 0);
    } catch {
      console.error("Failed to fetch items");
    }
    setLoading(false);
  }, [filters]);

  useEffect(() => {
    if (activeView === "inbox") fetchItems();
  }, [fetchItems, activeView]);

  const handleSearch = async (query: string) => {
    if (!query.trim()) {
      setSearchResults(null);
      setSearchQuery("");
      return;
    }
    setSearchQuery(query);
    setSearching(true);
    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });
      const data = await res.json();
      setSearchResults(data.results || []);
    } catch {
      setSearchResults([]);
    }
    setSearching(false);
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/items/${id}`, { method: "DELETE" });
    setItems((prev) => prev.filter((i) => i.id !== id));
    if (searchResults) {
      setSearchResults((prev) => prev?.filter((i) => i.id !== id) || null);
    }
    if (selectedItem?.id === id) setSelectedItem(null);
    setTotal((t) => t - 1);
  };

  const displayItems = searchResults || items;

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar
        activeView={activeView}
        onViewChange={(v) => {
          setActiveView(v);
          setSearchResults(null);
          setSearchQuery("");
          setSelectedItem(null);
        }}
        onAddItem={() => setShowAddModal(true)}
        totalItems={total}
      />

      <main className="flex-1 flex flex-col overflow-hidden">
        {activeView === "collections" ? (
          <CollectionsView />
        ) : (
          <>
            {/* Header */}
            <div className="border-b border-neutral-900 px-5 py-3.5">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h1 className="text-[13px] font-semibold text-neutral-300">
                    {searchQuery ? `Results for "${searchQuery}"` : "All Bookmarks"}
                  </h1>
                  <p className="text-[10px] text-neutral-700 mt-0.5">
                    {loading || searching ? "Searching..." : searchResults ? `${displayItems.length} results` : `${total} bookmarks`}
                  </p>
                </div>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="hidden md:flex items-center gap-1 px-2.5 py-1.5 text-[10px] font-medium rounded-md bg-neutral-800 text-neutral-300 hover:bg-neutral-700 transition-colors"
                >
                  + Add
                </button>
              </div>
              <SearchBar onSearch={handleSearch} loading={searching} />
              <FilterBar filters={filters} onFilterChange={setFilters} />
            </div>

            {/* Items Grid */}
            <div className="flex-1 overflow-y-auto">
              <div className="p-4">
                {loading && !searchResults ? (
                  <LoadingGrid />
                ) : displayItems.length === 0 ? (
                  <EmptyState
                    isSearch={!!searchQuery}
                    onAdd={() => setShowAddModal(true)}
                  />
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-2">
                    {displayItems.map((item, i) => (
                      <div
                        key={item.id}
                        className="animate-in"
                        style={{ animationDelay: `${i * 30}ms` }}
                      >
                        <ItemCard
                          item={item}
                          onClick={() => setSelectedItem(item)}
                          onDelete={() => handleDelete(item.id)}
                          isSearch={!!searchResults}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </main>

      {/* Detail Panel */}
      {selectedItem && (
        <div className="animate-slide-in">
          <ItemDetail
            item={selectedItem}
            onClose={() => setSelectedItem(null)}
            onDelete={() => handleDelete(selectedItem.id)}
          />
        </div>
      )}

      {showAddModal && (
        <AddItemModal
          onClose={() => setShowAddModal(false)}
          onSaved={() => {
            setShowAddModal(false);
            fetchItems();
          }}
        />
      )}
    </div>
  );
}

function LoadingGrid() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-2">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="border border-neutral-900 rounded-lg p-3.5 animate-pulse">
          <div className="flex items-center gap-2 mb-2"><div className="w-6 h-2 bg-neutral-900 rounded" /><div className="w-14 h-2 bg-neutral-900 rounded" /></div>
          <div className="w-20 h-2 bg-neutral-900 rounded mb-2" />
          <div className="space-y-1.5"><div className="w-full h-2 bg-neutral-900 rounded" /><div className="w-4/5 h-2 bg-neutral-900 rounded" /></div>
        </div>
      ))}
    </div>
  );
}

function EmptyState({ isSearch, onAdd }: { isSearch: boolean; onAdd: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <h2 className="text-[13px] font-semibold text-neutral-400 mb-1">
        {isSearch ? "No results found" : "No bookmarks yet"}
      </h2>
      <p className="text-[11px] text-neutral-700 max-w-xs mb-4">
        {isSearch ? "Try different keywords or adjust filters." : "Save your first bookmark using the extension."}
      </p>
      {!isSearch && (
        <button onClick={onAdd} className="px-3 py-1.5 text-[11px] font-medium rounded-md bg-neutral-800 text-neutral-300 hover:bg-neutral-700 transition-colors">
          + Add bookmark
        </button>
      )}
    </div>
  );
}
