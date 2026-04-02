"use client";

type Filters = {
  platform?: string;
  mediaType?: string;
  author?: string;
  sort?: string;
};

const platforms = [
  { value: "", label: "All Platforms" },
  { value: "instagram", label: "Instagram" },
  { value: "x", label: "X / Twitter" },
  { value: "youtube", label: "YouTube" },
  { value: "tiktok", label: "TikTok" },
  { value: "reddit", label: "Reddit" },
  { value: "web", label: "Web" },
];

const mediaTypes = [
  { value: "", label: "All Types" },
  { value: "reel", label: "Reels" },
  { value: "tweet", label: "Tweets" },
  { value: "video", label: "Videos" },
  { value: "image", label: "Images" },
  { value: "article", label: "Articles" },
  { value: "thread", label: "Threads" },
];

const sortOptions = [
  { value: "captured_at_desc", label: "Newest First" },
  { value: "bookmarked_at_desc", label: "Bookmarked (Newest)" },
  { value: "bookmarked_at_asc", label: "Bookmarked (Oldest)" },
];

export function FilterBar({
  filters,
  onFilterChange,
}: {
  filters: Filters;
  onFilterChange: (f: Filters) => void;
}) {
  const selectClass =
    "bg-[var(--bg-card)] border border-[var(--border)] rounded-md px-2.5 py-1.5 text-xs text-[var(--text-secondary)] focus:outline-none focus:border-[var(--accent)] cursor-pointer hover:border-[var(--border-hover)] transition-colors appearance-none";

  const hasFilters = filters.platform || filters.mediaType || filters.author;

  return (
    <div className="flex items-center gap-2 mt-3 flex-wrap">
      <select
        className={selectClass}
        value={filters.platform || ""}
        onChange={(e) =>
          onFilterChange({ ...filters, platform: e.target.value || undefined })
        }
      >
        {platforms.map((p) => (
          <option key={p.value} value={p.value}>{p.label}</option>
        ))}
      </select>

      <select
        className={selectClass}
        value={filters.mediaType || ""}
        onChange={(e) =>
          onFilterChange({ ...filters, mediaType: e.target.value || undefined })
        }
      >
        {mediaTypes.map((m) => (
          <option key={m.value} value={m.value}>{m.label}</option>
        ))}
      </select>

      <select
        className={selectClass}
        value={filters.sort || "captured_at_desc"}
        onChange={(e) => onFilterChange({ ...filters, sort: e.target.value })}
      >
        {sortOptions.map((s) => (
          <option key={s.value} value={s.value}>{s.label}</option>
        ))}
      </select>

      {hasFilters && (
        <button
          onClick={() => onFilterChange({})}
          className="text-xs text-[var(--accent)] hover:text-[var(--accent-hover)] transition-colors"
        >
          Reset
        </button>
      )}
    </div>
  );
}
