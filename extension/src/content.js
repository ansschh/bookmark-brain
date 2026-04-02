// BookmarkBrain Extension — Content Script
// Extracts post data from Instagram, X/Twitter, YouTube, TikTok
// + Bulk capture: auto-scrolls saved/bookmarks pages and collects all URLs

// ============================================================
// SINGLE POST EXTRACTORS
// ============================================================

function extractInstagram() {
  const article = document.querySelector("article") ||
    document.querySelector('[role="presentation"]') ||
    document.querySelector("main");

  if (!article) return null;

  const authorEl = article.querySelector("header a") ||
    document.querySelector('header a[href^="/"]');
  const authorHandle = authorEl?.getAttribute("href")?.replace(/\//g, "") || "";
  const authorName = authorEl?.textContent?.trim() || "";

  const captionEl = article.querySelector("h1") ||
    article.querySelector('[class*="Caption"]') ||
    article.querySelector("ul li span");
  const contentText = captionEl?.textContent?.trim() || "";

  const images = Array.from(article.querySelectorAll("img[src]"))
    .map((img) => img.src)
    .filter((src) => src.includes("instagram") && !src.includes("profile"));
  const videos = Array.from(article.querySelectorAll("video source, video"))
    .map((v) => v.src || v.querySelector("source")?.src)
    .filter(Boolean);

  return {
    title: contentText.slice(0, 100),
    contentText,
    authorName,
    authorHandle,
    mediaUrls: [...images, ...videos].slice(0, 5),
  };
}

function extractTwitter() {
  const tweetEl = document.querySelector('[data-testid="tweetText"]') ||
    document.querySelector("article [lang]");
  const contentText = tweetEl?.textContent?.trim() || "";

  const authorEl = document.querySelector(
    '[data-testid="User-Name"] a, article a[href^="/"]'
  );
  const authorHandle =
    authorEl?.getAttribute("href")?.replace("/", "") || "";
  const displayNameEl = document.querySelector(
    '[data-testid="User-Name"] span'
  );
  const authorName = displayNameEl?.textContent?.trim() || "";

  const images = Array.from(
    document.querySelectorAll('[data-testid="tweetPhoto"] img')
  ).map((img) => img.src);

  return {
    title: contentText.slice(0, 100),
    contentText,
    authorName,
    authorHandle,
    mediaUrls: images.slice(0, 4),
  };
}

function extractYouTube() {
  const titleEl = document.querySelector(
    "h1.ytd-video-primary-info-renderer, h1.ytd-watch-metadata yt-formatted-string"
  );
  const title = titleEl?.textContent?.trim() || document.title;

  const channelEl = document.querySelector(
    "#channel-name a, ytd-channel-name a"
  );
  const authorName = channelEl?.textContent?.trim() || "";
  const authorHandle =
    channelEl?.getAttribute("href")?.replace(/.*\/@?/, "") || "";

  const descEl = document.querySelector(
    "#description-inline-expander, ytd-text-inline-expander"
  );
  const contentText = descEl?.textContent?.trim() || "";

  return {
    title,
    contentText: contentText.slice(0, 2000),
    authorName,
    authorHandle,
    mediaUrls: [],
  };
}

function extractGeneric() {
  const title = document.title;
  const metaDesc =
    document.querySelector('meta[name="description"]')?.content || "";
  const ogTitle =
    document.querySelector('meta[property="og:title"]')?.content || "";
  const ogImage =
    document.querySelector('meta[property="og:image"]')?.content || "";

  const mainEl =
    document.querySelector("article") ||
    document.querySelector("main") ||
    document.querySelector('[role="main"]');
  const contentText = mainEl?.textContent?.trim().slice(0, 3000) || metaDesc;

  return {
    title: ogTitle || title,
    contentText,
    authorName: "",
    authorHandle: "",
    mediaUrls: ogImage ? [ogImage] : [],
  };
}

function extractContent() {
  const url = window.location.href;
  if (url.includes("instagram.com")) return extractInstagram();
  if (url.includes("twitter.com") || url.includes("x.com"))
    return extractTwitter();
  if (url.includes("youtube.com")) return extractYouTube();
  return extractGeneric();
}

// ============================================================
// BULK CAPTURE — auto-scroll + scrape bookmarks/saved pages
// ============================================================

let bulkCaptureActive = false;
let bulkCaptureAbort = false;

function createOverlay() {
  const existing = document.getElementById("bb-bulk-overlay");
  if (existing) existing.remove();

  const overlay = document.createElement("div");
  overlay.id = "bb-bulk-overlay";
  overlay.innerHTML = `
    <div style="
      position: fixed; bottom: 24px; right: 24px; z-index: 999999;
      background: #111; border: 1px solid #333; border-radius: 12px;
      padding: 16px 20px; min-width: 300px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      color: #e0e0e0; box-shadow: 0 8px 32px rgba(0,0,0,0.6);
    ">
      <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 10px;">
        <span style="font-size: 18px;">🧠</span>
        <span style="font-weight: 700; font-size: 14px;">BookmarkBrain — Bulk Capture</span>
      </div>
      <div id="bb-bulk-status" style="font-size: 13px; color: #60a5fa; margin-bottom: 6px;">
        Starting...
      </div>
      <div style="display: flex; gap: 8px; align-items: center;">
        <div style="flex: 1; background: #222; border-radius: 6px; height: 6px; overflow: hidden;">
          <div id="bb-bulk-bar" style="width: 0%; height: 100%; background: linear-gradient(90deg, #4263eb, #5c7cfa); transition: width 0.3s;"></div>
        </div>
        <span id="bb-bulk-count" style="font-size: 12px; color: #888; min-width: 40px; text-align: right;">0</span>
      </div>
      <div style="margin-top: 10px; display: flex; gap: 8px;">
        <button id="bb-bulk-stop" style="
          flex: 1; padding: 8px; border: 1px solid #333; border-radius: 6px;
          background: #1a1a1a; color: #f87171; font-size: 12px; font-weight: 600;
          cursor: pointer;
        ">Stop & Save What We Have</button>
      </div>
      <div id="bb-bulk-log" style="margin-top: 8px; max-height: 80px; overflow-y: auto; font-size: 11px; color: #666;"></div>
    </div>
  `;
  document.body.appendChild(overlay);

  document.getElementById("bb-bulk-stop").addEventListener("click", () => {
    bulkCaptureAbort = true;
  });

  return {
    setStatus: (text) => {
      const el = document.getElementById("bb-bulk-status");
      if (el) el.textContent = text;
    },
    setCount: (n) => {
      const el = document.getElementById("bb-bulk-count");
      if (el) el.textContent = String(n);
    },
    setProgress: (pct) => {
      const el = document.getElementById("bb-bulk-bar");
      if (el) el.style.width = pct + "%";
    },
    log: (text) => {
      const el = document.getElementById("bb-bulk-log");
      if (el) {
        el.textContent = text + "\n" + el.textContent;
      }
    },
    remove: () => overlay.remove(),
  };
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

// ---- INSTAGRAM SAVED PAGE SCRAPER ----
// Works on: instagram.com/<username>/saved/ or instagram.com/<username>/saved/<collection>/
function scrapeInstagramSavedLinks() {
  const links = new Set();
  // Saved posts are rendered as <a> tags linking to /p/ or /reel/
  document.querySelectorAll("a[href]").forEach((a) => {
    const href = a.getAttribute("href");
    if (href && (href.includes("/p/") || href.includes("/reel/"))) {
      const fullUrl = href.startsWith("http")
        ? href
        : "https://www.instagram.com" + href;
      links.add(fullUrl);
    }
  });
  return links;
}

// ---- X/TWITTER BOOKMARKS PAGE SCRAPER ----
// Works on: x.com/i/bookmarks
function scrapeTwitterBookmarkLinks() {
  const links = new Set();
  // Each tweet in the bookmarks timeline is an <article> with a time link
  document.querySelectorAll("article").forEach((article) => {
    // Find the tweet permalink (the <a> with a timestamp inside)
    const timeLink = article.querySelector("a[href*='/status/'] time")
      ?.closest("a");
    if (timeLink) {
      const href = timeLink.getAttribute("href");
      const fullUrl = href.startsWith("http")
        ? href
        : "https://x.com" + href;
      links.add(fullUrl);
    }
  });
  return links;
}

// Extract text + author from each visible tweet article on the bookmarks page
function scrapeTwitterBookmarkDetails() {
  const items = [];
  document.querySelectorAll("article").forEach((article) => {
    const timeLink = article.querySelector("a[href*='/status/'] time")
      ?.closest("a");
    if (!timeLink) return;
    const href = timeLink.getAttribute("href");
    const url = href.startsWith("http") ? href : "https://x.com" + href;

    const tweetTextEl = article.querySelector('[data-testid="tweetText"]');
    const contentText = tweetTextEl?.textContent?.trim() || "";

    // Author: first link in the user-name area
    const userNameContainer = article.querySelector('[data-testid="User-Name"]');
    let authorHandle = "";
    let authorName = "";
    if (userNameContainer) {
      const spans = userNameContainer.querySelectorAll("span");
      if (spans.length > 0) authorName = spans[0]?.textContent?.trim() || "";
      const handleLink = userNameContainer.querySelector('a[href^="/"]');
      if (handleLink) {
        authorHandle = handleLink.getAttribute("href").replace("/", "");
      }
    }

    const images = Array.from(
      article.querySelectorAll('[data-testid="tweetPhoto"] img')
    ).map((img) => img.src);

    items.push({
      url,
      title: contentText.slice(0, 100),
      contentText,
      authorName,
      authorHandle,
      mediaUrls: images.slice(0, 4),
    });
  });
  return items;
}

// Extract visible items from Instagram saved grid with what info is accessible
function scrapeInstagramSavedDetails() {
  const items = [];
  const seen = new Set();
  document.querySelectorAll("a[href]").forEach((a) => {
    const href = a.getAttribute("href");
    if (!href || (!href.includes("/p/") && !href.includes("/reel/"))) return;
    const fullUrl = href.startsWith("http")
      ? href
      : "https://www.instagram.com" + href;
    if (seen.has(fullUrl)) return;
    seen.add(fullUrl);

    // Try to grab the thumbnail image
    const img = a.querySelector("img");
    const thumbnail = img?.src || "";
    const alt = img?.alt || "";

    // Detect type
    const mediaType = href.includes("/reel/") ? "reel" : "post";

    items.push({
      url: fullUrl,
      title: alt.slice(0, 100) || "",
      contentText: alt || "",
      authorName: "",
      authorHandle: "",
      mediaUrls: thumbnail ? [thumbnail] : [],
      mediaType,
    });
  });
  return items;
}

async function autoScrollAndCollect(scrapeFn, platform) {
  const ui = createOverlay();
  const allItems = new Map(); // url -> item details
  let noNewCount = 0;
  let scrollAttempts = 0;
  const maxNoNew = 8; // stop after 8 scrolls with no new items

  ui.setStatus("Scrolling and collecting...");

  while (!bulkCaptureAbort) {
    // Scrape currently visible items
    const currentItems = scrapeFn();
    let newCount = 0;

    if (Array.isArray(currentItems)) {
      // Detail scraper returns array of objects
      currentItems.forEach((item) => {
        if (!allItems.has(item.url)) {
          allItems.set(item.url, item);
          newCount++;
        }
      });
    } else {
      // URL-only scraper returns Set
      currentItems.forEach((url) => {
        if (!allItems.has(url)) {
          allItems.set(url, { url });
          newCount++;
        }
      });
    }

    ui.setCount(allItems.size);
    ui.setStatus(`Found ${allItems.size} bookmarks — scrolling...`);

    if (newCount > 0) {
      ui.log(`+${newCount} new (${allItems.size} total)`);
      noNewCount = 0;
    } else {
      noNewCount++;
      ui.log(`Scroll ${scrollAttempts} — no new items (${noNewCount}/${maxNoNew})`);
    }

    if (noNewCount >= maxNoNew) {
      ui.setStatus(`Reached the end! ${allItems.size} bookmarks found.`);
      ui.log("No more new items after multiple scrolls — looks like we hit the bottom.");
      break;
    }

    // Scroll down
    window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
    scrollAttempts++;

    // Wait for content to load — longer waits for infinite scroll
    await sleep(1500 + Math.random() * 1000);

    // Also try scrolling the main scrollable container (Instagram uses different scroll containers)
    const scrollable =
      document.querySelector('[role="main"]') ||
      document.querySelector("main") ||
      document.documentElement;
    if (scrollable !== document.documentElement) {
      scrollable.scrollTop = scrollable.scrollHeight;
    }

    await sleep(500);

    // Progress estimate (we don't know the total, so fake it)
    const pct = Math.min(95, (noNewCount / maxNoNew) * 100);
    ui.setProgress(pct);
  }

  if (bulkCaptureAbort) {
    ui.setStatus(`Stopped. ${allItems.size} bookmarks captured.`);
    ui.log("Stopped by user.");
  }

  ui.setProgress(100);
  bulkCaptureActive = false;
  bulkCaptureAbort = false;

  // Return collected items
  const results = Array.from(allItems.values()).map((item) => ({
    url: item.url,
    title: item.title || "",
    contentText: item.contentText || "",
    authorName: item.authorName || "",
    authorHandle: item.authorHandle || "",
    mediaUrls: item.mediaUrls || [],
    mediaType: item.mediaType || null,
    platform,
  }));

  ui.setStatus(`Done! ${results.length} bookmarks ready. Sending to server...`);

  return { results, ui };
}

async function startBulkCapture() {
  if (bulkCaptureActive) return { error: "Bulk capture already running" };
  bulkCaptureActive = true;
  bulkCaptureAbort = false;

  const url = window.location.href;
  let scrapeFn;
  let platform;

  if (url.includes("instagram.com") && (url.includes("/saved") || url.includes("/saved/"))) {
    scrapeFn = scrapeInstagramSavedDetails;
    platform = "instagram";
  } else if (url.includes("instagram.com")) {
    // User might be on their profile — try the saved tab detection anyway
    scrapeFn = scrapeInstagramSavedDetails;
    platform = "instagram";
  } else if (
    (url.includes("x.com") || url.includes("twitter.com")) &&
    url.includes("/bookmarks")
  ) {
    scrapeFn = scrapeTwitterBookmarkDetails;
    platform = "x";
  } else if (url.includes("x.com") || url.includes("twitter.com")) {
    scrapeFn = scrapeTwitterBookmarkDetails;
    platform = "x";
  } else {
    bulkCaptureActive = false;
    return { error: "Navigate to your Instagram Saved page or X Bookmarks page first." };
  }

  const { results, ui } = await autoScrollAndCollect(scrapeFn, platform);

  // Send results back — the popup/background will batch-send to server
  return { items: results, ui };
}

// ============================================================
// MESSAGE LISTENER
// ============================================================

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.action === "extractContent") {
    const data = extractContent();
    sendResponse(data);
    return true;
  }

  if (message.action === "detectPage") {
    const url = window.location.href;
    const isBookmarksPage =
      (url.includes("instagram.com") && url.includes("/saved")) ||
      ((url.includes("x.com") || url.includes("twitter.com")) &&
        url.includes("/bookmarks"));
    sendResponse({ isBookmarksPage, url });
    return true;
  }

  if (message.action === "bulkCapture") {
    // Run async — we can't keep sendResponse open forever,
    // so we use chrome.runtime.sendMessage to push results back
    startBulkCapture().then((result) => {
      chrome.runtime.sendMessage({
        action: "bulkCaptureComplete",
        ...result,
      });
    });
    sendResponse({ started: true });
    return true;
  }

  if (message.action === "bulkCaptureStop") {
    bulkCaptureAbort = true;
    sendResponse({ ok: true });
    return true;
  }

  return true;
});
