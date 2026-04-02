// BookmarkBrain Extension — Popup Script

// ============================================================
// ELEMENTS
// ============================================================
const statusEl = document.getElementById("status");
const platformEl = document.getElementById("platform");
const pageTitleEl = document.getElementById("pageTitle");
const pageUrlEl = document.getElementById("pageUrl");
const notesEl = document.getElementById("notes");
const saveBtn = document.getElementById("saveBtn");
const serverUrlInput = document.getElementById("serverUrl");
const apiKeyInput = document.getElementById("apiKey");
const openDashboard = document.getElementById("openDashboard");

// Bulk elements
const bulkStatusEl = document.getElementById("bulkStatus");
const bulkCaptureBtn = document.getElementById("bulkCaptureBtn");
const bulkProgress = document.getElementById("bulkProgress");
const bulkBar = document.getElementById("bulkBar");
const bulkSent = document.getElementById("bulkSent");
const bulkTotal = document.getElementById("bulkTotal");
const bulkPlatform = document.getElementById("bulkPlatform");
const bulkPageType = document.getElementById("bulkPageType");
const bulkPageDetect = document.getElementById("bulkPageDetect");

// ============================================================
// TABS
// ============================================================
document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
    document.querySelectorAll(".tab-content").forEach((c) => c.classList.remove("active"));
    tab.classList.add("active");
    document.getElementById("tab-" + tab.dataset.tab).classList.add("active");
  });
});

// ============================================================
// HELPERS
// ============================================================
function setStatus(text, type = "idle") {
  statusEl.textContent = text;
  statusEl.className = `status ${type}`;
}

function setBulkStatus(text, type = "idle") {
  bulkStatusEl.textContent = text;
  bulkStatusEl.className = `status ${type}`;
}

function detectPlatform(url) {
  if (url.includes("instagram.com")) return "instagram";
  if (url.includes("twitter.com") || url.includes("x.com")) return "x";
  if (url.includes("youtube.com") || url.includes("youtu.be")) return "youtube";
  if (url.includes("tiktok.com")) return "tiktok";
  if (url.includes("reddit.com")) return "reddit";
  return "web";
}

// ============================================================
// SETTINGS
// ============================================================
chrome.storage.local.get(["serverUrl", "apiKey"], (data) => {
  serverUrlInput.value = data.serverUrl || "http://localhost:3000";
  apiKeyInput.value = data.apiKey || "";
});

serverUrlInput.addEventListener("change", () => {
  chrome.storage.local.set({ serverUrl: serverUrlInput.value });
});
apiKeyInput.addEventListener("change", () => {
  chrome.storage.local.set({ apiKey: apiKeyInput.value });
});

// ============================================================
// SINGLE SAVE — Get current tab info
// ============================================================
chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
  const tab = tabs[0];
  if (!tab) return;

  const url = tab.url || "";
  const platform = detectPlatform(url);

  platformEl.textContent = platform.toUpperCase();
  pageTitleEl.textContent = tab.title || "Untitled";
  pageUrlEl.textContent = url;

  // Detect if we're on a bookmarks page for the bulk tab
  try {
    const response = await chrome.tabs.sendMessage(tab.id, {
      action: "detectPage",
    });
    if (response?.isBookmarksPage) {
      bulkPageDetect.style.display = "block";
      bulkPlatform.textContent = platform.toUpperCase();
      bulkPageType.textContent = "Bookmarks/Saved page detected!";
      setBulkStatus("Ready — this page looks right!", "success");
    }
  } catch {
    // Content script not loaded
  }

  // Extract content for single save
  try {
    const response = await chrome.tabs.sendMessage(tab.id, {
      action: "extractContent",
    });
    if (response) {
      if (response.contentText) {
        pageTitleEl.textContent =
          response.title || response.contentText.slice(0, 80);
      }
      saveBtn.dataset.extracted = JSON.stringify(response);
    }
  } catch {
    console.log("Content script not available, will save URL only");
  }
});

// ============================================================
// SINGLE SAVE — Save button
// ============================================================
saveBtn.addEventListener("click", async () => {
  const tab = (
    await chrome.tabs.query({ active: true, currentWindow: true })
  )[0];
  if (!tab) return;

  const serverUrl = serverUrlInput.value.replace(/\/$/, "");
  const apiKey = apiKeyInput.value;

  if (!serverUrl) {
    setStatus("Set your server URL first", "error");
    return;
  }

  setStatus("Saving...", "loading");
  saveBtn.disabled = true;

  let extracted = {};
  try {
    extracted = JSON.parse(saveBtn.dataset.extracted || "{}");
  } catch {}

  const payload = {
    url: tab.url,
    title: extracted.title || tab.title,
    contentText: extracted.contentText || "",
    contentHtml: extracted.contentHtml || "",
    authorName: extracted.authorName || "",
    authorHandle: extracted.authorHandle || "",
    mediaUrls: extracted.mediaUrls || [],
    sourceType: "extension",
    notes: notesEl.value || "",
    bookmarkedAt: new Date().toISOString(),
  };

  try {
    const res = await fetch(`${serverUrl}/api/items`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(apiKey ? { "x-api-key": apiKey } : {}),
      },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      setStatus("Saved!", "success");
      setTimeout(() => window.close(), 1500);
    } else {
      const err = await res.json();
      setStatus(`Error: ${err.error || res.statusText}`, "error");
    }
  } catch (err) {
    setStatus("Connection failed — is the server running?", "error");
  }

  saveBtn.disabled = false;
});

// ============================================================
// BULK CAPTURE
// ============================================================
bulkCaptureBtn.addEventListener("click", async () => {
  const tab = (
    await chrome.tabs.query({ active: true, currentWindow: true })
  )[0];
  if (!tab) return;

  setBulkStatus("Starting bulk capture...", "loading");
  bulkCaptureBtn.disabled = true;
  bulkCaptureBtn.textContent = "Capturing... (check the page)";
  bulkProgress.classList.add("active");

  try {
    await chrome.tabs.sendMessage(tab.id, { action: "bulkCapture" });
  } catch {
    setBulkStatus(
      "Content script not loaded. Refresh the page and try again.",
      "error"
    );
    bulkCaptureBtn.disabled = false;
    bulkCaptureBtn.textContent = "Start Bulk Capture";
  }
});

// Listen for bulk capture progress from background script
chrome.runtime.onMessage.addListener((message) => {
  if (message.action === "bulkCaptureStatus") {
    if (message.error) {
      setBulkStatus(message.error, "error");
      bulkCaptureBtn.disabled = false;
      bulkCaptureBtn.textContent = "Start Bulk Capture";
      return;
    }

    const { sent, failed, total, done } = message;
    bulkSent.textContent = `${sent} sent${failed ? `, ${failed} failed` : ""}`;
    bulkTotal.textContent = `${total} found`;

    const pct = total > 0 ? Math.round((sent / total) * 100) : 0;
    bulkBar.style.width = pct + "%";

    if (done) {
      setBulkStatus(
        `Done! ${sent} bookmarks saved to BookmarkBrain.`,
        "success"
      );
      bulkCaptureBtn.disabled = false;
      bulkCaptureBtn.textContent = "Start Bulk Capture";
    } else {
      setBulkStatus(
        `Sending to server... ${sent}/${total}`,
        "loading"
      );
    }
  }
});

// ============================================================
// OPEN DASHBOARD
// ============================================================
openDashboard.addEventListener("click", (e) => {
  e.preventDefault();
  const serverUrl = serverUrlInput.value.replace(/\/$/, "");
  chrome.tabs.create({ url: serverUrl || "http://localhost:3000" });
});
