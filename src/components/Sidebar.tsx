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
    <div className="w-60 border-r border-[var(--border)] flex flex-col bg-[var(--bg-secondary)] shrink-0">
      {/* Logo */}
      <div className="px-5 py-4 border-b border-[var(--border)]">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-[var(--accent)] flex items-center justify-center">
            <span className="text-sm">🧠</span>
          </div>
          <div>
            <span className="font-semibold text-sm tracking-tight">
              BookmarkBrain
            </span>
            <span className="block text-[10px] text-[var(--text-muted)]">
              {totalItems} saved
            </span>
          </div>
        </div>
      </div>

      {/* Add button */}
      <div className="px-3 pt-3">
        <button
          onClick={onAddItem}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] transition-colors"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add Bookmark
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-2 space-y-0.5">
        <NavItem
          active={activeView === "inbox"}
          onClick={() => onViewChange("inbox")}
          icon={
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
              <path d="M5.45 5.11L2 12v6a2 2 0 002 2h16a2 2 0 002-2v-6l-3.45-6.89A2 2 0 0016.76 4H7.24a2 2 0 00-1.79 1.11z" />
            </svg>
          }
          label="All Bookmarks"
        />
        <NavItem
          active={activeView === "collections"}
          onClick={() => onViewChange("collections")}
          icon={
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z" />
            </svg>
          }
          label="Collections"
        />
      </nav>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-[var(--border)]">
        <p className="text-[10px] text-[var(--text-muted)] leading-relaxed">
          Install the Chrome extension to save with one click from any page
        </p>
      </div>
    </div>
  );
}

function NavItem({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all ${
        active
          ? "bg-[var(--accent-soft)] text-[var(--accent)] font-medium"
          : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
      }`}
    >
      <span className={active ? "text-[var(--accent)]" : "text-[var(--text-muted)]"}>
        {icon}
      </span>
      {label}
    </button>
  );
}
