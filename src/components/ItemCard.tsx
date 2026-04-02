"use client";

import { platformIcon, timeAgo, truncate } from "@/lib/utils";

type Item = {
  id: string;
  platform: string;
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

export function ItemCard({
  item,
  onClick,
  onDelete,
  isSearch,
}: {
  item: Item;
  onClick: () => void;
  onDelete: () => void;
  isSearch?: boolean;
}) {
  const preview =
    item.summary || item.contentText || item.title || item.originalUrl;
  const similarity = item.similarity
    ? Math.round(item.similarity * 100)
    : null;

  return (
    <div
      onClick={onClick}
      className="group bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-4 cursor-pointer hover:bg-[var(--bg-card-hover)] hover:border-[var(--border-hover)] transition-all duration-150"
    >
      {/* Header row */}
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-2">
          <span className="text-sm leading-none">
            {platformIcon(item.platform)}
          </span>
          <span className="text-[10px] font-medium text-[var(--text-muted)] uppercase tracking-widest">
            {item.platform}
          </span>
          {item.mediaType && (
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg-elevated)] text-[var(--text-muted)]">
              {item.mediaType}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {isSearch && similarity !== null && similarity > 0 && (
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)] font-medium">
              {similarity}% match
            </span>
          )}
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (confirm("Delete this bookmark?")) onDelete();
            }}
            className="opacity-0 group-hover:opacity-100 text-[var(--text-muted)] hover:text-[var(--error)] transition-all p-0.5"
            title="Delete"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      </div>

      {/* Author */}
      {(item.authorHandle || item.authorName) && (
        <div className="text-xs font-medium text-[var(--accent)] mb-1.5 truncate">
          {item.authorHandle ? `@${item.authorHandle}` : item.authorName}
        </div>
      )}

      {/* Content preview */}
      <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed mb-3 line-clamp-3">
        {truncate(preview, 180)}
      </p>

      {/* Topics */}
      {item.topics && Array.isArray(item.topics) && item.topics.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {item.topics.slice(0, 3).map((topic: string) => (
            <span
              key={topic}
              className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] font-medium"
            >
              {topic}
            </span>
          ))}
          {item.topics.length > 3 && (
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--bg-elevated)] text-[var(--text-muted)]">
              +{item.topics.length - 3}
            </span>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between text-[10px] text-[var(--text-muted)] pt-1 border-t border-[var(--border)]/50">
        <span>{timeAgo(item.bookmarkedAt || item.capturedAt)}</span>
        <a
          href={item.originalUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="hover:text-[var(--accent)] transition-colors flex items-center gap-1"
        >
          Open
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
            <polyline points="15 3 21 3 21 9" />
            <line x1="10" y1="14" x2="21" y2="3" />
          </svg>
        </a>
      </div>
    </div>
  );
}
