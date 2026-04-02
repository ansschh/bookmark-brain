"use client";

import { platformIcon, timeAgo, truncate } from "@/lib/utils";

type Item = {
  id: string; platform: string; originalUrl: string; authorName: string | null; authorHandle: string | null;
  title: string | null; contentText: string | null; mediaType: string | null; mediaUrls: string[] | null;
  screenshot: string | null; bookmarkedAt: string | null; capturedAt: string; summary: string | null;
  topics: string[] | null; similarity?: number; tags?: { tag: { id: string; name: string } }[];
};

export function ItemCard({ item, onClick, onDelete, isSearch }: { item: Item; onClick: () => void; onDelete: () => void; isSearch?: boolean }) {
  const preview = item.summary || item.contentText || item.title || item.originalUrl;
  const sim = item.similarity ? Math.round(item.similarity * 100) : null;

  return (
    <div onClick={onClick} className="group p-3.5 rounded-lg border border-neutral-900 hover:border-neutral-800 cursor-pointer transition-colors">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <span className="text-[11px]">{platformIcon(item.platform)}</span>
          <span className="text-[9px] text-neutral-700 uppercase tracking-wider">{item.platform}</span>
          {item.mediaType && <span className="text-[9px] px-1 py-0.5 rounded bg-neutral-900 text-neutral-700">{item.mediaType}</span>}
        </div>
        <div className="flex items-center gap-1.5">
          {isSearch && sim !== null && sim > 0 && <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400/70">{sim}%</span>}
          <button onClick={(e) => { e.stopPropagation(); if (confirm("Delete?")) onDelete(); }} className="opacity-0 group-hover:opacity-100 text-neutral-700 hover:text-red-500/70 transition-all text-[10px]">&times;</button>
        </div>
      </div>

      {(item.authorHandle || item.authorName) && (
        <div className="text-[10px] text-blue-400/60 mb-1 truncate">{item.authorHandle ? `@${item.authorHandle}` : item.authorName}</div>
      )}

      <p className="text-[11px] text-neutral-400 leading-relaxed mb-2 line-clamp-3">{truncate(preview, 160)}</p>

      {item.topics && Array.isArray(item.topics) && item.topics.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-2">
          {item.topics.slice(0, 3).map((t: string) => (
            <span key={t} className="text-[9px] px-1.5 py-0.5 rounded bg-neutral-900 text-neutral-600">{t}</span>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between text-[9px] text-neutral-700 pt-1.5 border-t border-neutral-900/50">
        <span>{timeAgo(item.bookmarkedAt || item.capturedAt)}</span>
        <a href={item.originalUrl} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="hover:text-neutral-500 transition-colors">Open</a>
      </div>
    </div>
  );
}
