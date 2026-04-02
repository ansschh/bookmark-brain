// BookmarkBrain Extension — Background Service Worker

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(["serverUrl"], (data) => {
    if (!data.serverUrl) {
      chrome.storage.local.set({ serverUrl: "http://localhost:3000" });
    }
  });

  chrome.contextMenus?.create({
    id: "save-to-bookmarkbrain",
    title: "Save to BookmarkBrain",
    contexts: ["page", "link", "selection"],
  });
});

chrome.contextMenus?.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== "save-to-bookmarkbrain") return;

  const { serverUrl, apiKey } = await chrome.storage.local.get([
    "serverUrl",
    "apiKey",
  ]);

  const url = info.linkUrl || info.pageUrl || tab?.url;
  if (!url) return;

  try {
    await fetch(`${serverUrl}/api/items`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(apiKey ? { "x-api-key": apiKey } : {}),
      },
      body: JSON.stringify({
        url,
        title: tab?.title || "",
        contentText: info.selectionText || "",
        sourceType: "extension",
        bookmarkedAt: new Date().toISOString(),
      }),
    });
  } catch (err) {
    console.error("BookmarkBrain save failed:", err);
  }
});

// Handle bulk capture results from content script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "bulkCaptureComplete") {
    if (message.error) {
      // Forward error to any open popup
      chrome.runtime.sendMessage({
        action: "bulkCaptureStatus",
        error: message.error,
      });
      return;
    }

    // Batch send items to server
    batchSendItems(message.items || []);
  }
});

async function batchSendItems(items) {
  const { serverUrl, apiKey } = await chrome.storage.local.get([
    "serverUrl",
    "apiKey",
  ]);

  const server = (serverUrl || "http://localhost:3000").replace(/\/$/, "");
  let sent = 0;
  let failed = 0;
  const batchSize = 5; // send 5 at a time to avoid overwhelming the server

  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize);

    const promises = batch.map((item) =>
      fetch(`${server}/api/items`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(apiKey ? { "x-api-key": apiKey } : {}),
        },
        body: JSON.stringify({
          url: item.url,
          title: item.title || "",
          contentText: item.contentText || "",
          authorName: item.authorName || "",
          authorHandle: item.authorHandle || "",
          mediaUrls: item.mediaUrls || [],
          sourceType: "bulk-capture",
          bookmarkedAt: new Date().toISOString(),
        }),
      })
        .then((res) => {
          if (res.ok) sent++;
          else failed++;
        })
        .catch(() => failed++)
    );

    await Promise.all(promises);

    // Update popup with progress
    chrome.runtime.sendMessage({
      action: "bulkCaptureStatus",
      sent,
      failed,
      total: items.length,
      done: i + batchSize >= items.length,
    });
  }

  // Final status
  chrome.runtime.sendMessage({
    action: "bulkCaptureStatus",
    sent,
    failed,
    total: items.length,
    done: true,
  });
}
