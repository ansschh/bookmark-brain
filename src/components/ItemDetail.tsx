"use client";

import { useState } from "react";
import { platformIcon, timeAgo } from "@/lib/utils";

type Item = {
  id: string; platform: string; originalUrl: string; authorName: string | null; authorHandle: string | null;
  title: string | null; contentText: string | null; mediaType: string | null; mediaUrls: string[] | null;
  screenshot: string | null; bookmarkedAt: string | null; capturedAt: string; summary: string | null;
  topics: string[] | null; tags?: { tag: { id: string; name: string } }[];
};

export function ItemDetail({ item, onClose, onDelete }: { item: Item; onClose: () => void; onDelete: () => void }) {
  const [enriching, setEnriching] = useState(false);

  const hasTranscript = item.contentText?.includes("[Transcript]:");
  const parts = hasTranscript ? item.contentText!.split("[Transcript]:") : [item.contentText, null];

  return (
    <div className="w-[360px] border-l border-neutral-900 bg-[#0c0c0c] overflow-y-auto flex-shrink-0">
      <div className="sticky top-0 z-10 bg-[#0c0c0c] border-b border-neutral-900 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="text-[11px]">{platformIcon(item.platform)}</span>
          <span className="text-[9px] text-neutral-700 uppercase tracking-wider">{item.platform}</span>
          {item.mediaType && <span className="text-[9px] px-1 py-0.5 rounded bg-neutral-900 text-neutral-700">{item.mediaType}</span>}
        </div>
        <button onClick={onClose} className="text-neutral-700 hover:text-neutral-400 text-[14px] transition-colors">&times;</button>
      </div>

      <div className="p-4 space-y-3">
        {(item.authorHandle || item.authorName) && (
          <div>
            <div className="text-[12px] text-neutral-300">{item.authorName || item.authorHandle}</div>
            {item.authorHandle && <div className="text-[10px] text-blue-400/60">@{item.authorHandle}</div>}
          </div>
        )}

        {item.title && <h2 className="text-[12px] font-semibold text-neutral-300 leading-snug">{item.title}</h2>}

        {item.summary && (
          <div className="bg-neutral-900/40 border border-neutral-800/50 rounded-md p-3">
            <span className="text-[9px] text-blue-400/50 uppercase tracking-wider">AI Summary</span>
            <p className="text-[11px] text-neutral-400 leading-relaxed mt-1">{item.summary}</p>
          </div>
        )}

        {parts[0]?.trim() && (
          <div>
            <span className="text-[9px] text-neutral-700 uppercase tracking-wider">Content</span>
            <p className="text-[11px] text-neutral-500 leading-relaxed mt-1 whitespace-pre-wrap">{parts[0].trim()}</p>
          </div>
        )}

        {parts[1]?.trim() && (
          <div>
            <span className="text-[9px] text-neutral-700 uppercase tracking-wider">Transcript</span>
            <p className="text-[11px] text-neutral-500 leading-relaxed mt-1 whitespace-pre-wrap italic">{parts[1].trim()}</p>
          </div>
        )}

        {item.topics && Array.isArray(item.topics) && item.topics.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {item.topics.map((t: string) => <span key={t} className="text-[9px] px-1.5 py-0.5 rounded bg-neutral-900 text-neutral-600">{t}</span>)}
          </div>
        )}

        <div className="space-y-1 text-[10px] text-neutral-700 pt-2 border-t border-neutral-900">
          {item.bookmarkedAt && <div className="flex justify-between"><span>Bookmarked</span><span className="text-neutral-500">{timeAgo(item.bookmarkedAt)}</span></div>}
          <div className="flex justify-between"><span>Captured</span><span className="text-neutral-500">{timeAgo(item.capturedAt)}</span></div>
        </div>

        <div className="flex gap-1.5 pt-2">
          <a href={item.originalUrl} target="_blank" rel="noopener noreferrer" className="flex-1 text-center text-[10px] font-medium py-1.5 rounded-md bg-neutral-800 text-neutral-300 hover:bg-neutral-700 transition-colors">Open</a>
          <button onClick={async () => { setEnriching(true); await fetch("/api/enrich", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ itemId: item.id }) }); setEnriching(false); }} disabled={enriching} className="px-3 text-[10px] py-1.5 rounded-md border border-neutral-800 text-neutral-600 hover:text-neutral-400 transition-colors disabled:opacity-50">{enriching ? "..." : "Re-enrich"}</button>
          <button onClick={() => { if (confirm("Delete?")) onDelete(); }} className="px-3 text-[10px] py-1.5 rounded-md border border-neutral-800 text-neutral-600 hover:text-red-500/70 transition-colors">Delete</button>
        </div>
      </div>
    </div>
  );
}
