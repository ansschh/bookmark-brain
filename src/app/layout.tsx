import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BookmarkBrain — AI search for your saved posts",
  description:
    "Save Instagram reels, tweets, and web bookmarks. Search them with natural language. Self-hosted, open source.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
