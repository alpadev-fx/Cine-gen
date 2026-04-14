import type { VideoGenerator, GenerationConfig, GenerationResult } from "../ports/video-generator.port";

const BASE_URL = "https://zsky.ai/api/v1";

export class ZSkyAdapter implements VideoGenerator {
  private apiKey: string;
  private model: string;

  constructor(apiKey: string, model: string) {
    this.apiKey = apiKey;
    this.model = model;
  }

  async generate(prompt: string, config: GenerationConfig): Promise<GenerationResult> {
    const body = {
      prompt,
      duration: config.durationSeconds,
      resolution: "1080p",
      audio: true,
      style: "cinematic",
    };

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (this.apiKey) {
      headers["Authorization"] = `Bearer ${this.apiKey}`;
    }

    let lastError: unknown;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const res = await fetch(`${BASE_URL}/video/generate`, {
          method: "POST",
          headers,
          body: JSON.stringify(body),
        });

        if (res.status === 429 && attempt < 2) {
          await new Promise((r) => setTimeout(r, (attempt + 1) * 30000));
          continue;
        }

        if (!res.ok) {
          const text = await res.text().catch(() => "");
          lastError = new Error(`ZSky error ${res.status}: ${text}`);
          if (attempt < 2) continue;
          throw lastError;
        }

        const contentType = res.headers.get("content-type") ?? "";

        // ZSky returns MP4 binary directly
        if (contentType.includes("video") || contentType.includes("octet-stream")) {
          return { status: "done", data: Buffer.from(await res.arrayBuffer()) };
        }

        // Fallback: JSON response with a URL
        const data = (await res.json()) as { url?: string; error?: string };
        if (data.error) {
          return { status: "error", error: data.error };
        }
        if (data.url) {
          const dlRes = await fetch(data.url);
          if (!dlRes.ok) return { status: "error", error: "Failed to download video" };
          return { status: "done", data: Buffer.from(await dlRes.arrayBuffer()) };
        }

        return { status: "error", error: "Unexpected ZSky response format" };
      } catch (err) {
        lastError = err;
        if (attempt < 2) continue;
      }
    }

    const message = lastError instanceof Error ? lastError.message : "ZSky generation failed";
    return { status: "error", error: message };
  }
}
