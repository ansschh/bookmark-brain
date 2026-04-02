"use client";

import Link from "next/link";
import { Particles } from "@/components/ui/particles";
import { ShimmerButton } from "@/components/ui/shimmer-button";
import { AnimatedGradientText } from "@/components/ui/animated-gradient-text";
import { TypingAnimation } from "@/components/ui/typing-animation";
import { BorderBeam } from "@/components/ui/border-beam";
import { Marquee } from "@/components/ui/marquee";

const searchExamples = [
  "startup advice tweets from January",
  "that reel about discipline and focus",
  "cooking videos I saved last week",
  "everything from @naval",
];

const platforms = [
  { name: "Instagram", logo: <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C16.67.014 16.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg> },
  { name: "X / Twitter", logo: <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg> },
  { name: "YouTube", logo: <svg width="22" height="16" viewBox="0 0 24 17" fill="currentColor"><path d="M23.498 2.186a3.016 3.016 0 00-2.122-2.136C19.505.356 12 .356 12 .356s-7.505 0-9.377.694A3.016 3.016 0 00.502 3.186C-.192 5.058-.192 8.5-.192 8.5s0 3.442.694 5.314a3.016 3.016 0 002.122 2.136c1.871.694 9.377.694 9.377.694s7.505 0 9.377-.694a3.016 3.016 0 002.122-2.136C24.192 11.942 24.192 8.5 24.192 8.5s0-3.442-.694-5.314zM9.545 12.136V4.864L15.818 8.5 9.545 12.136z"/></svg> },
  { name: "TikTok", logo: <svg width="18" height="20" viewBox="0 0 16 18" fill="currentColor"><path d="M8.02 0h3.12c.21 2.26 1.68 3.96 3.86 4.28v3.08c-1.34-.08-2.58-.52-3.64-1.26v5.58c0 6.28-6.84 8.24-9.58 3.74-1.76-2.9-.68-8 5.02-8.2v3.24c-.44.08-.9.2-1.32.36-1.26.48-1.96 1.4-1.78 2.8.34 2.62 4.56 3.4 4.2-1.72V0h.12z"/></svg> },
  { name: "Reddit", logo: <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0A12 12 0 000 12a12 12 0 0012 12 12 12 0 0012-12A12 12 0 0012 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 01-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 01.042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 014.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 01.14-.197.35.35 0 01.238-.042l2.906.617a1.214 1.214 0 011.108-.701zM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249zm5.5 0c-.687 0-1.248.561-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.687-.562-1.249-1.25-1.249zm-5.466 3.99a.327.327 0 00-.231.094.33.33 0 000 .463c.842.842 2.484.913 2.961.913.477 0 2.105-.056 2.961-.913a.361.361 0 00.029-.463.33.33 0 00-.464 0c-.547.533-1.684.73-2.512.73-.828 0-1.979-.196-2.512-.73a.326.326 0 00-.232-.094z"/></svg> },
  { name: "Any Web", logo: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/></svg> },
];

const features = [
  { title: "Natural language search", desc: "Type what you remember. AI parses it into semantic + metadata filters." },
  { title: "Bulk capture", desc: "Auto-scrolls your Saved or Bookmarks page and grabs every post." },
  { title: "Video transcription", desc: "Search what was spoken in videos via Whisper." },
  { title: "AI summaries & tags", desc: "Every bookmark gets an automatic summary and topics." },
  { title: "Multi-platform", desc: "Instagram, X, YouTube, TikTok, Reddit, any website." },
  { title: "Self-hosted", desc: "Runs locally. Your data stays on your machine." },
];

export default function LandingPage() {
  return (
    <div className="relative min-h-screen overflow-hidden" style={{ background: '#0a0a0a' }}>
      <Particles className="fixed inset-0 z-0 h-screen w-screen" quantity={30} color="#444" size={0.3} staticity={60} />

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-4 max-w-4xl mx-auto">
        <span className="text-[13px] font-bold tracking-tight text-neutral-300">BookmarkBrain</span>
        <div className="flex items-center gap-3">
          <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="text-[11px] text-neutral-600 hover:text-neutral-400 transition-colors">GitHub</a>
          <Link href="/dashboard" className="text-[11px] px-2.5 py-1 rounded-md border border-neutral-800 text-neutral-500 hover:text-neutral-300 hover:border-neutral-700 transition-all">Dashboard</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 max-w-2xl mx-auto px-6 pt-16 pb-12 text-center">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-neutral-800 mb-6 text-[10px] text-neutral-500">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500/80 animate-pulse" />
          Open source &middot; Self-hosted
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight leading-tight mb-3 text-neutral-200">
          Search your{" "}
          <AnimatedGradientText colorFrom="#60a5fa" colorTo="#e0e0e0" className="text-2xl sm:text-3xl font-bold">
            saved posts
          </AnimatedGradientText>{" "}
          with AI
        </h1>

        <p className="text-[13px] text-neutral-600 max-w-sm mx-auto mb-6 leading-relaxed">
          Save Instagram reels, tweets, and bookmarks. Find any of them instantly with natural language.
        </p>

        {/* Search demo */}
        <div className="relative max-w-xs mx-auto mb-8 rounded-md border border-neutral-800 bg-neutral-900/60 px-3 py-2.5 overflow-hidden">
          <BorderBeam size={50} duration={8} colorFrom="#3b82f6" colorTo="#60a5fa" />
          <div className="flex items-center gap-2">
            <svg className="w-3 h-3 text-neutral-700 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <TypingAnimation words={searchExamples} className="text-[12px] text-neutral-500" duration={45} deleteSpeed={25} pauseDelay={2000} loop showCursor cursorStyle="line" />
          </div>
        </div>

        <div className="flex items-center justify-center gap-2">
          <a href="/api/extension/download" download>
            <ShimmerButton background="rgba(59,130,246,0.12)" shimmerColor="rgba(59,130,246,0.08)" borderRadius="8px" className="text-[12px] font-medium h-9 px-4 gap-1.5">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              Download Extension
            </ShimmerButton>
          </a>
          <Link href="/dashboard" className="text-[12px] px-4 h-9 flex items-center rounded-lg border border-neutral-800 text-neutral-500 hover:text-neutral-300 hover:border-neutral-700 transition-all">
            Open Dashboard
          </Link>
        </div>
      </section>

      {/* Platforms */}
      <section className="relative z-10 py-6 border-y border-neutral-900">
        <Marquee pauseOnHover className="[--duration:30s] [--gap:1rem]">
          {platforms.map((p) => (
            <div key={p.name} className="flex items-center gap-3 px-5 py-3 rounded-xl border border-neutral-800/50 bg-neutral-900/40 text-neutral-500 hover:text-neutral-400 hover:border-neutral-700/50 transition-colors">
              <span className="shrink-0">{p.logo}</span>
              <span className="text-[12px] font-medium whitespace-nowrap">{p.name}</span>
            </div>
          ))}
        </Marquee>
      </section>

      {/* How it works */}
      <section className="relative z-10 max-w-3xl mx-auto px-6 py-14">
        <div className="grid grid-cols-3 gap-2">
          {[
            { n: "1", t: "Capture", d: "Extension saves posts. Bulk mode auto-scrolls and captures everything." },
            { n: "2", t: "Enrich", d: "AI summarizes, tags, and embeds. Videos get transcribed." },
            { n: "3", t: "Search", d: "Ask in plain English. Hybrid search finds it instantly." },
          ].map((s) => (
            <div key={s.n} className="p-4 rounded-lg border border-neutral-900 hover:border-neutral-800 transition-colors">
              <span className="text-[10px] text-neutral-700">{s.n}.</span>
              <h3 className="text-[12px] font-semibold text-neutral-300 mt-1 mb-1">{s.t}</h3>
              <p className="text-[11px] text-neutral-600 leading-relaxed">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 max-w-3xl mx-auto px-6 pb-14">
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2">
          {features.map((f) => (
            <div key={f.title} className="p-4 rounded-lg border border-neutral-900 hover:border-neutral-800 transition-colors">
              <h3 className="text-[12px] font-semibold text-neutral-300 mb-1">{f.title}</h3>
              <p className="text-[11px] text-neutral-600 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 max-w-md mx-auto px-6 py-14 text-center">
        <p className="text-[14px] font-semibold text-neutral-300 mb-1">Stop scrolling to find that one post.</p>
        <p className="text-[11px] text-neutral-600 mb-5">5 minutes to set up. Free forever.</p>
        <div className="flex items-center justify-center gap-2">
          <a href="/api/extension/download" download>
            <ShimmerButton background="rgba(59,130,246,0.12)" shimmerColor="rgba(59,130,246,0.08)" borderRadius="8px" className="text-[12px] font-medium h-9 px-4 gap-1.5">
              Download Extension
            </ShimmerButton>
          </a>
          <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="text-[12px] px-4 h-9 flex items-center gap-1.5 rounded-lg border border-neutral-800 text-neutral-500 hover:text-neutral-300 hover:border-neutral-700 transition-all">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
            GitHub
          </a>
        </div>
      </section>

      <footer className="relative z-10 border-t border-neutral-900 py-4 text-center">
        <p className="text-[10px] text-neutral-700">BookmarkBrain &middot; MIT License</p>
      </footer>
    </div>
  );
}
