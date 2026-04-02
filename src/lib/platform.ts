/** Detect platform from URL */
export function detectPlatform(url: string): string {
  try {
    const hostname = new URL(url).hostname.toLowerCase();
    if (hostname.includes("instagram.com")) return "instagram";
    if (hostname.includes("twitter.com") || hostname.includes("x.com"))
      return "x";
    if (hostname.includes("youtube.com") || hostname.includes("youtu.be"))
      return "youtube";
    if (hostname.includes("tiktok.com")) return "tiktok";
    if (hostname.includes("reddit.com")) return "reddit";
    if (hostname.includes("linkedin.com")) return "linkedin";
    return "web";
  } catch {
    return "web";
  }
}

/** Detect media type from URL and platform */
export function detectMediaType(
  url: string,
  platform: string
): string | null {
  const path = new URL(url).pathname.toLowerCase();

  if (platform === "instagram") {
    if (path.includes("/reel")) return "reel";
    if (path.includes("/p/")) return "image";
    if (path.includes("/stories/")) return "story";
    return "post";
  }
  if (platform === "x") {
    return "tweet";
  }
  if (platform === "youtube") {
    if (path.includes("/shorts")) return "short";
    return "video";
  }
  if (platform === "tiktok") return "video";

  return null;
}

/** Extract author handle from URL if possible */
export function extractAuthorFromUrl(
  url: string,
  platform: string
): string | null {
  try {
    const path = new URL(url).pathname;
    if (platform === "instagram" || platform === "x" || platform === "tiktok") {
      const match = path.match(/^\/([^/?]+)/);
      if (match && !["p", "reel", "reels", "stories", "explore", "status"].includes(match[1])) {
        return match[1];
      }
    }
    return null;
  } catch {
    return null;
  }
}
