import { NextResponse } from "next/server";
import { execSync } from "child_process";
import fs from "fs";
import path from "path";
import os from "os";

export async function GET() {
  const extensionDir = path.join(process.cwd(), "extension");
  const tmpZip = path.join(os.tmpdir(), `bookmarkbrain-extension-${Date.now()}.zip`);

  try {
    // Create zip of the extension folder
    // Use tar on Windows (available in Git Bash) or PowerShell
    try {
      execSync(
        `powershell.exe -Command "Compress-Archive -Path '${extensionDir}\\*' -DestinationPath '${tmpZip}' -Force"`,
        { timeout: 10_000 }
      );
    } catch {
      // Fallback: try using tar
      execSync(`tar -czf "${tmpZip}" -C "${extensionDir}" .`, {
        timeout: 10_000,
      });
    }

    const zipBuffer = fs.readFileSync(tmpZip);

    // Cleanup
    try { fs.unlinkSync(tmpZip); } catch {}

    return new NextResponse(zipBuffer, {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition":
          'attachment; filename="bookmarkbrain-extension.zip"',
        "Content-Length": String(zipBuffer.length),
      },
    });
  } catch (error) {
    console.error("Extension zip error:", error);
    return NextResponse.json(
      { error: "Failed to create extension download" },
      { status: 500 }
    );
  }
}
