import { execFile } from "child_process";
import { promisify } from "util";
import fs from "fs";
import path from "path";
import os from "os";

const execFileAsync = promisify(execFile);

const TMP_DIR = path.join(os.tmpdir(), "bookmarkbrain");

// Ensure temp directory exists
function ensureTmpDir() {
  if (!fs.existsSync(TMP_DIR)) {
    fs.mkdirSync(TMP_DIR, { recursive: true });
  }
}

/**
 * Check if a URL is likely a video that we can transcribe
 */
export function isVideoUrl(url: string, mediaType: string | null): boolean {
  const videoTypes = ["video", "reel", "short"];
  if (mediaType && videoTypes.includes(mediaType)) return true;

  const urlLower = url.toLowerCase();
  if (urlLower.includes("/reel/")) return true;
  if (urlLower.includes("/reels/")) return true;
  if (urlLower.includes("youtube.com/watch")) return true;
  if (urlLower.includes("youtube.com/shorts")) return true;
  if (urlLower.includes("youtu.be/")) return true;
  if (urlLower.includes("tiktok.com/")) return true;
  // X/Twitter videos — we try for all tweets since many have video
  if (
    (urlLower.includes("x.com/") || urlLower.includes("twitter.com/")) &&
    urlLower.includes("/status/")
  )
    return true;

  return false;
}

/**
 * Download audio from a video URL using yt-dlp
 * Returns path to the audio file, or null if download failed
 */
export async function downloadAudio(
  url: string
): Promise<string | null> {
  ensureTmpDir();

  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const outputPath = path.join(TMP_DIR, `${id}.%(ext)s`);
  const expectedOutput = path.join(TMP_DIR, `${id}.m4a`);
  const expectedMp3 = path.join(TMP_DIR, `${id}.mp3`);
  const expectedOpus = path.join(TMP_DIR, `${id}.opus`);
  const expectedWebm = path.join(TMP_DIR, `${id}.webm`);

  try {
    await execFileAsync(
      "yt-dlp",
      [
        "--extract-audio",
        "--audio-format", "m4a",
        "--audio-quality", "5", // medium quality, smaller file
        "--no-playlist",
        "--max-filesize", "50m",
        "--socket-timeout", "30",
        "--output", outputPath,
        "--quiet",
        "--no-warnings",
        url,
      ],
      { timeout: 120_000 } // 2 minute timeout
    );

    // Find the output file (extension might vary)
    for (const candidate of [expectedOutput, expectedMp3, expectedOpus, expectedWebm]) {
      if (fs.existsSync(candidate)) return candidate;
    }

    // Check for any file with the id prefix
    const files = fs.readdirSync(TMP_DIR);
    const match = files.find((f) => f.startsWith(id));
    if (match) return path.join(TMP_DIR, match);

    console.error("yt-dlp completed but no output file found");
    return null;
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    // Not all URLs have video — that's expected
    if (
      msg.includes("is not a video") ||
      msg.includes("Unsupported URL") ||
      msg.includes("no video")
    ) {
      return null;
    }
    console.error(`yt-dlp download failed for ${url}:`, msg);
    return null;
  }
}

/**
 * Convert audio to a format Whisper accepts (mp3, max 25MB)
 * using ffmpeg
 */
export async function convertToMp3(inputPath: string): Promise<string> {
  const outputPath = inputPath.replace(/\.[^.]+$/, ".mp3");
  if (inputPath === outputPath) return inputPath;

  try {
    await execFileAsync(
      "ffmpeg",
      [
        "-i", inputPath,
        "-vn", // no video
        "-ar", "16000", // 16kHz sample rate (good for speech)
        "-ac", "1", // mono
        "-b:a", "64k", // low bitrate to keep file small
        "-y", // overwrite
        outputPath,
      ],
      { timeout: 60_000 }
    );

    // Clean up original
    fs.unlinkSync(inputPath);
    return outputPath;
  } catch {
    // If conversion fails, try using original
    return inputPath;
  }
}

/**
 * Transcribe audio file using OpenAI Whisper API
 * (OpenRouter doesn't support Whisper, so we call OpenAI directly
 *  or fall back to a local approach)
 */
export async function transcribeAudio(
  audioPath: string
): Promise<string | null> {
  const fileSize = fs.statSync(audioPath).size;

  // Whisper max is 25MB
  if (fileSize > 25 * 1024 * 1024) {
    console.error("Audio file too large for Whisper:", fileSize);
    return null;
  }

  // Priority order:
  // 1. Groq (free, fast whisper-large-v3)
  // 2. OpenAI Whisper (paid, reliable)

  // Try Groq first (free tier available at console.groq.com)
  if (process.env.GROQ_API_KEY) {
    const result = await transcribeWithGroq(audioPath);
    if (result) return result;
  }

  // Try OpenAI Whisper
  if (process.env.OPENAI_API_KEY) {
    const result = await transcribeWithWhisper(audioPath, process.env.OPENAI_API_KEY);
    if (result) return result;
  }

  console.log("[transcribe] Video transcription requires GROQ_API_KEY (free at console.groq.com) or OPENAI_API_KEY. Skipping.");
  return null;
}

async function transcribeWithWhisper(
  audioPath: string,
  apiKey: string
): Promise<string | null> {
  const fileBuffer = fs.readFileSync(audioPath);
  const blob = new Blob([fileBuffer], { type: "audio/mpeg" });

  const formData = new FormData();
  formData.append("file", new File([blob], path.basename(audioPath), { type: "audio/mpeg" }));
  formData.append("model", "whisper-1");
  formData.append("response_format", "text");

  const response = await fetch("https://api.openai.com/v1/audio/transcriptions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const err = await response.text();
    console.error("Whisper API error:", err);
    return null;
  }

  const text = await response.text();
  return text.trim() || null;
}

async function transcribeWithGroq(
  audioPath: string
): Promise<string | null> {
  const groqKey = process.env.GROQ_API_KEY;
  if (!groqKey) {
    console.log("No GROQ_API_KEY — skipping transcription. Add one for free at console.groq.com");
    return null;
  }

  const fileBuffer = fs.readFileSync(audioPath);
  const blob = new Blob([fileBuffer], { type: "audio/mpeg" });

  const formData = new FormData();
  formData.append("file", new File([blob], path.basename(audioPath), { type: "audio/mpeg" }));
  formData.append("model", "whisper-large-v3");
  formData.append("response_format", "text");

  const response = await fetch(
    "https://api.groq.com/openai/v1/audio/transcriptions",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${groqKey}`,
      },
      body: formData,
    }
  );

  if (!response.ok) {
    const err = await response.text();
    console.error("Groq Whisper error:", err);
    return null;
  }

  const text = await response.text();
  return text.trim() || null;
}

/**
 * Clean up a temporary audio file
 */
export function cleanupAudio(audioPath: string) {
  try {
    if (fs.existsSync(audioPath)) fs.unlinkSync(audioPath);
  } catch {
    // ignore cleanup errors
  }
}

/**
 * Full pipeline: download video → extract audio → transcribe
 */
export async function transcribeFromUrl(
  url: string
): Promise<string | null> {
  console.log(`[transcribe] Starting for: ${url}`);

  const audioPath = await downloadAudio(url);
  if (!audioPath) {
    console.log(`[transcribe] No audio downloaded for: ${url}`);
    return null;
  }

  console.log(`[transcribe] Audio downloaded: ${audioPath}`);

  try {
    const mp3Path = await convertToMp3(audioPath);
    console.log(`[transcribe] Converted to mp3: ${mp3Path}`);

    const transcript = await transcribeAudio(mp3Path);
    console.log(
      `[transcribe] Transcript: ${
        transcript ? transcript.slice(0, 100) + "..." : "null"
      }`
    );

    cleanupAudio(mp3Path);
    return transcript;
  } catch (error) {
    console.error(`[transcribe] Failed for ${url}:`, error);
    cleanupAudio(audioPath);
    return null;
  }
}
