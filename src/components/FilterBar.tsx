"use client";

type Filters = { platform?: string; mediaType?: string; author?: string; sort?: string };

const platforms = [
  { value: "", label: "All Platforms" }, { value: "instagram", label: "Instagram" }, { value: "x", label: "X" },
  { value: "youtube", label: "YouTube" }, { value: "tiktok", label: "TikTok" }, { value: "reddit", label: "Reddit" }, { value: "web", label: "Web" },
];
const types = [
  { value: "", label: "All Types" }, { value: "reel", label: "Reels" }, { value: "tweet", label: "Tweets" },
  { value: "video", label: "Videos" }, { value: "image", label: "Images" }, { value: "article", label: "Articles" },
];
const sorts = [
  { value: "captured_at_desc", label: "Newest" }, { value: "bookmarked_at_desc", label: "Bookmarked (New)" }, { value: "bookmarked_at_asc", label: "Bookmarked (Old)" },
];

export function FilterBar({ filters, onFilterChange }: { filters: Filters; onFilterChange: (f: Filters) => void }) {
  const cls = "bg-transparent border border-neutral-800 rounded-md px-2 py-1 text-[10px] text-neutral-500 focus:outline-none focus:border-neutral-700 cursor-pointer";
  return (
    <div className="flex items-center gap-1.5 mt-2 flex-wrap">
      <select className={cls} value={filters.platform || ""} onChange={(e) => onFilterChange({ ...filters, platform: e.target.value || undefined })}>
        {platforms.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
      </select>
      <select className={cls} value={filters.mediaType || ""} onChange={(e) => onFilterChange({ ...filters, mediaType: e.target.value || undefined })}>
        {types.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
      </select>
      <select className={cls} value={filters.sort || "captured_at_desc"} onChange={(e) => onFilterChange({ ...filters, sort: e.target.value })}>
        {sorts.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
      </select>
      {(filters.platform || filters.mediaType) && (
        <button onClick={() => onFilterChange({})} className="text-[10px] text-neutral-600 hover:text-neutral-400">Reset</button>
      )}
    </div>
  );
}
