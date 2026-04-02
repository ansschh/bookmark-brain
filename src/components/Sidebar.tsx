"use client";

export function Sidebar({
  activeView,
  onViewChange,
  onAddItem,
  totalItems,
}: {
  activeView: "inbox" | "collections";
  onViewChange: (view: "inbox" | "collections") => void;
  onAddItem: () => void;
  totalItems: number;
}) {
  return (
    <div className="w-52 border-r border-neutral-900 flex flex-col bg-[#0c0c0c] shrink-0">
      <div className="px-4 py-3.5 border-b border-neutral-900">
        <span className="text-[12px] font-bold text-neutral-300 tracking-tight">BookmarkBrain</span>
        <span className="block text-[10px] text-neutral-700 mt-0.5">{totalItems} saved</span>
      </div>

      <div className="px-3 pt-3">
        <button
          onClick={onAddItem}
          className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-[11px] font-medium bg-neutral-800 text-neutral-300 hover:bg-neutral-700 transition-colors"
        >
          + Add Bookmark
        </button>
      </div>

      <nav className="flex-1 px-3 py-2 space-y-0.5">
        <NavBtn active={activeView === "inbox"} onClick={() => onViewChange("inbox")} label="All Bookmarks" />
        <NavBtn active={activeView === "collections"} onClick={() => onViewChange("collections")} label="Collections" />
      </nav>
    </div>
  );
}

function NavBtn({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left px-3 py-1.5 rounded-md text-[11px] transition-colors ${
        active
          ? "bg-blue-500/8 text-blue-400/80 font-medium"
          : "text-neutral-600 hover:text-neutral-400 hover:bg-neutral-800/30"
      }`}
    >
      {label}
    </button>
  );
}
