export async function isValidAudioUrlAvailable(url: string): Promise<boolean> {
  try {
    if (typeof caches !== "undefined") {
      const cached = await caches.match(url);
      if (cached) {
        const ct = cached.headers.get("content-type") || "";
        if (ct.includes("audio") || ct.includes("octet-stream")) {
          return true;
        }
      }
    }

    const res = await fetch(url, {
      method: "GET",
      headers: { Range: "bytes=0-1" },
    });
    if (!res.ok) return false;
    const ct = res.headers.get("content-type") || "";
    return ct.includes("audio") || ct.includes("octet-stream");
  } catch {
    return false;
  }
}

export function base64ToMp3Blob(base64: string, mimeType = "audio/mpeg"): Blob {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
}

export async function cacheMp3BlobForOffline(
  staticUrl: string,
  blob: Blob
): Promise<void> {
  try {
    if (typeof caches === "undefined") return;
    const cache = await caches.open("podcast-mp3-cache");
    const response = new Response(blob, {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Content-Length": String(blob.size),
      },
    });
    await cache.put(staticUrl, response);
  } catch {
    // Ignore Cache Storage errors in restricted contexts
  }
}
