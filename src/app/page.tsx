"use client";

import Link from "next/link";
import { Particles } from "@/components/magicui/particles";
import { ShimmerButton } from "@/components/magicui/shimmer-button";
import { AnimatedGradientText } from "@/components/magicui/animated-gradient-text";
import { BentoGrid, BentoCard } from "@/components/magicui/bento-grid";
import { TypingAnimation } from "@/components/magicui/typing-animation";

const searchExamples = [
  '"startup advice tweets from January"',
  '"that reel about discipline and focus"',
  '"cooking videos I saved last week"',
  '"everything from @naval"',
  '"AI clips about transformers"',
];

export default function LandingPage() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <Particles className="z-0" quantity={50} color="#6366f1" />

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-4 max-w-6xl mx-auto">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[var(--accent)] flex items-center justify-center text-sm">
            🧠
          </div>
          <span className="font-semibold text-sm tracking-tight">
            BookmarkBrain
          </span>
        </div>
        <div className="flex items-center gap-3">
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors"
          >
            GitHub
          </a>
          <Link
            href="/dashboard"
            className="text-xs font-medium px-3.5 py-1.5 rounded-lg border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-hover)] transition-all"
          >
            Dashboard
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 max-w-4xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[var(--border)] bg-[var(--bg-card)] mb-6 text-xs text-[var(--text-muted)]">
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--success)] animate-pulse" />
          Open source &middot; Self-hosted &middot; Your data stays yours
        </div>

        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1] mb-4">
          Search your{" "}
          <AnimatedGradientText>saved posts</AnimatedGradientText>
          <br />
          with AI
        </h1>

        <p className="text-base md:text-lg text-[var(--text-muted)] max-w-xl mx-auto mb-4 leading-relaxed font-light">
          Save thousands of Instagram reels, tweets, and bookmarks.
          <br />
          Find any of them in seconds.
        </p>

        {/* Typing search examples */}
        <div className="h-8 flex items-center justify-center mb-8">
          <span className="text-sm text-[var(--text-muted)] font-light">
            Try:{" "}
          </span>
          <TypingAnimation
            texts={searchExamples}
            className="text-sm text-[var(--accent)] font-medium ml-1"
            speed={45}
            pause={2500}
          />
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <a href="/api/extension/download" download>
            <ShimmerButton className="text-sm h-11 px-6">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Download Extension
            </ShimmerButton>
          </a>
          <Link
            href="/dashboard"
            className="text-sm font-medium px-6 h-11 flex items-center rounded-xl border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-hover)] hover:bg-[var(--bg-card)] transition-all"
          >
            Open Dashboard
          </Link>
        </div>
      </section>

      {/* How it works */}
      <section className="relative z-10 max-w-4xl mx-auto px-6 py-16">
        <h2 className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text-muted)] mb-10">
          How it works
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              step: "01",
              title: "Capture",
              desc: "Click the extension on any post, or bulk-capture your entire saved/bookmarks page with auto-scroll.",
            },
            {
              step: "02",
              title: "Enrich",
              desc: "AI generates summaries, topics, and embeddings. Video bookmarks get transcribed automatically.",
            },
            {
              step: "03",
              title: "Search",
              desc: 'Ask in plain English: "show me the startup advice tweets from January" and get instant results.',
            },
          ].map((item, i) => (
            <div
              key={item.step}
              className="relative p-5 rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] animate-in"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <span className="text-[10px] font-bold text-[var(--accent)] tracking-widest">
                {item.step}
              </span>
              <h3 className="text-sm font-semibold mt-2 mb-1.5">
                {item.title}
              </h3>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 max-w-5xl mx-auto px-6 py-16">
        <h2 className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text-muted)] mb-10">
          Features
        </h2>

        <BentoGrid className="gap-3">
          <BentoCard
            title="Natural Language Search"
            description="Type what you remember, not keywords. AI parses your query into semantic search + metadata filters."
            icon={
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
            }
          />
          <BentoCard
            title="Bulk Capture"
            description="Auto-scrolls your Instagram Saved or X Bookmarks page to the bottom, capturing every single post."
            icon={
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="22 12 16 12 14 15 10 15 8 12 2 12" /><path d="M5.45 5.11L2 12v6a2 2 0 002 2h16a2 2 0 002-2v-6l-3.45-6.89A2 2 0 0016.76 4H7.24a2 2 0 00-1.79 1.11z" /></svg>
            }
          />
          <BentoCard
            title="Video Transcription"
            description="Search what was said inside videos. yt-dlp + Whisper transcribes audio so you can search spoken content."
            icon={
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polygon points="23 7 16 12 23 17 23 7" /><rect x="1" y="5" width="15" height="14" rx="2" ry="2" /></svg>
            }
          />
          <BentoCard
            title="Multi-Platform"
            description="Instagram, X/Twitter, YouTube, TikTok, Reddit, and any web page. One place for everything."
            icon={
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" /><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" /></svg>
            }
          />
          <BentoCard
            title="AI Summaries & Tags"
            description="Every bookmark gets an automatic summary and topic tags. Browse by topic without manual organization."
            icon={
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>
            }
          />
          <BentoCard
            title="Self-Hosted & Private"
            description="Runs on your machine. Your bookmarks never leave your computer. Bring your own API key."
            icon={
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0110 0v4" /></svg>
            }
          />
        </BentoGrid>
      </section>

      {/* CTA */}
      <section className="relative z-10 max-w-2xl mx-auto px-6 py-20 text-center">
        <h2 className="text-2xl font-bold tracking-tight mb-3">
          Stop scrolling to find that one post
        </h2>
        <p className="text-sm text-[var(--text-muted)] mb-8 font-light">
          Set up in 5 minutes. Free and open source forever.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <a href="/api/extension/download" download>
            <ShimmerButton className="text-sm h-11 px-6">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Download Extension
            </ShimmerButton>
          </a>
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium px-6 h-11 flex items-center gap-2 rounded-xl border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-hover)] transition-all"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
            View on GitHub
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-[var(--border)] py-6 text-center">
        <p className="text-[10px] text-[var(--text-muted)]">
          BookmarkBrain &middot; Open source &middot; MIT License
        </p>
      </footer>
    </div>
  );
}
