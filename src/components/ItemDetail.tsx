"use client";

import { useState } from "react";
import { platformIcon, timeAgo } from "@/lib/utils";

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
  tags?: { tag: { id: string; name: string } }[];
};

export function ItemDetail({
  item,
  onClose,
  onDelete,
}: {
  item: Item;
  onClose: () => void;
  onDelete: () => void;
}) {
  const [enriching, setEnriching] = useState(false);

  const handleEnrich = async () => {
    setEnriching(true);
    try {
      await fetch("/api/enrich", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId: item.id }),
      });
    } catch {}
    setEnriching(false);
  };

  // Check if content has a transcript
  const hasTranscript = item.contentText?.includes("[Transcript]:");
  const parts = hasTranscript
    ? item.contentText!.split("[Transcript]:")
    : [item.contentText, null];
  const mainContent = parts[0]?.trim();
  const transcript = parts[1]?.trim();

  return (
    <div className="w-[400px] border-l border-[var(--border)] bg-[var(--bg-secondary)] overflow-y-auto flex-shrink-0">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-[var(--bg-secondary)] border-b border-[var(--border)] px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm">{platformIcon(item.platform)}</span>
          <span className="text-[10px] font-medium text-[var(--text-muted)] uppercase tracking-widest">
            {item.platform}
          </span>
          {item.mediaType && (
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg-elevated)] text-[var(--text-muted)]">
              {item.mediaType}
            </span>
          )}
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-all"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      <div className="p-4 space-y-4">
        {/* Author */}
        {(item.authorHandle || item.authorName) && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[var(--accent-soft)] flex items-center justify-center text-xs font-bold text-[var(--accent)]">
              {(item.authorName || item.authorHandle || "?")[0].toUpperCase()}
            </div>
            <div>
              <div className="text-sm font-medium">
                {item.authorName || item.authorHandle}
              </div>
              {item.authorHandle && (
                <div className="text-xs text-[var(--accent)]">
                  @{item.authorHandle}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Title */}
        {item.title && (
          <h2 className="text-sm font-semibold leading-snug">{item.title}</h2>
        )}

        {/* AI Summary */}
        {item.summary && (
          <div className="bg-[var(--accent-soft)] border border-[var(--accent-border)] rounded-lg p-3">
            <div className="flex items-center gap-1.5 mb-1.5">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--accent)]">
                AI Summary
              </span>
            </div>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              {item.summary}
            </p>
          </div>
        )}

        {/* Content */}
        {mainContent && (
          <Section title="Content">
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap">
              {mainContent}
            </p>
          </Section>
        )}

        {/* Transcript */}
        {transcript && (
          <Section title="Video Transcript">
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap italic">
              {transcript}
            </p>
          </Section>
        )}

        {/* Topics */}
        {item.topics && Array.isArray(item.topics) && item.topics.length > 0 && (
          <Section title="Topics">
            <div className="flex flex-wrap gap-1.5">
              {item.topics.map((topic: string) => (
                <span
                  key={topic}
                  className="text-[11px] px-2.5 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] font-medium"
                >
                  {topic}
                </span>
              ))}
            </div>
          </Section>
        )}

        {/* Tags */}
        {item.tags && item.tags.length > 0 && (
          <Section title="Tags">
            <div className="flex flex-wrap gap-1.5">
              {item.tags.map(({ tag }) => (
                <span
                  key={tag.id}
                  className="text-[11px] px-2.5 py-1 rounded-full bg-[var(--bg-elevated)] text-[var(--text-secondary)]"
                >
                  {tag.name}
                </span>
              ))}
            </div>
          </Section>
        )}

        {/* Metadata */}
        <Section title="Details">
          <div className="space-y-1.5 text-xs text-[var(--text-muted)]">
            {item.bookmarkedAt && (
              <MetaRow
                label="Bookmarked"
                value={`${new Date(item.bookmarkedAt).toLocaleDateString()} (${timeAgo(item.bookmarkedAt)})`}
              />
            )}
            <MetaRow
              label="Captured"
              value={`${new Date(item.capturedAt).toLocaleDateString()} (${timeAgo(item.capturedAt)})`}
            />
            <MetaRow label="Platform" value={item.platform} />
            {item.mediaType && (
              <MetaRow label="Type" value={item.mediaType} />
            )}
          </div>
        </Section>

        {/* Actions */}
        <div className="flex gap-2 pt-2 border-t border-[var(--border)]">
          <a
            href={item.originalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 text-center text-xs font-medium py-2 rounded-lg bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] transition-colors"
          >
            Open Original
          </a>
          <button
            onClick={handleEnrich}
            disabled={enriching}
            className="px-3 text-xs py-2 rounded-lg border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--border-hover)] transition-colors disabled:opacity-50"
          >
            {enriching ? "..." : "Re-enrich"}
          </button>
          <button
            onClick={() => {
              if (confirm("Delete this bookmark?")) onDelete();
            }}
            className="px-3 text-xs py-2 rounded-lg border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--error)] hover:border-[var(--error)]/30 transition-colors"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
        {title}
      </div>
      {children}
    </div>
  );
}

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span>{label}</span>
      <span className="text-[var(--text-secondary)]">{value}</span>
    </div>
  );
}
