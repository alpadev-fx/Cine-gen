import { sleep } from "@/shared/lib/sleep";
import type { VideoGenerator, GenerationConfig, GenerationResult } from "../ports/video-generator.port";

const BASE_URL = "https://api.lumalabs.ai/dream-machine/v1";
const MAX_POLL_ATTEMPTS = 120; // 30 minutes at 15s intervals

interface GenerationResponse {
  id?: string;
  state?: "dreaming" | "completed" | "failed";
  failure_reason?: string | null;
  assets?: { video?: string };
}

export class LumaAdapter implements VideoGenerator {
  private apiKey: string;
  private model: string;

  constructor(apiKey: string, model: string) {
    this.apiKey = apiKey;
    this.model = model;
  }

  async generate(prompt: string, config: GenerationConfig): Promise<GenerationResult> {
    const genId = await this.createGeneration(prompt, config);
    return this.pollAndDownload(genId);
  }

  private headers(): Record<string, string> {
    return {
      Authorization: `Bearer ${this.apiKey}`,
      "Content-Type": "application/json",
    };
  }

  private async createGeneration(prompt: string, config: GenerationConfig): Promise<string> {
    const body = {
      model: this.model,
      prompt,
      aspect_ratio: config.aspectRatio,
      resolution: "1080p",
      duration: `${config.durationSeconds}s`,
    };

    let lastError: unknown;
    for (let attempt = 0; attempt < 3; attempt++) {
      const res = await fetch(`${BASE_URL}/generations`, {
        method: "POST",
        headers: this.headers(),
        body: JSON.stringify(body),
      });

      if (res.status === 429 && attempt < 2) {
        await sleep((attempt + 1) * 30000);
        continue;
      }

      if (!res.ok) {
        const text = await res.text().catch(() => "");
        lastError = new Error(`Luma error ${res.status}: ${text}`);
        if (attempt < 2) {
          await sleep((attempt + 1) * 30000);
          continue;
        }
        throw lastError;
      }

      const data = (await res.json()) as GenerationResponse;
      if (!data.id) throw new Error("No generation ID in Luma response");
      return data.id;
    }

    throw lastError ?? new Error("Failed to create Luma generation");
  }

  private async pollAndDownload(genId: string): Promise<GenerationResult> {
    for (let i = 0; i < MAX_POLL_ATTEMPTS; i++) {
      await sleep(15000);

      let data: GenerationResponse;
      try {
        const res = await fetch(`${BASE_URL}/generations/${genId}`, {
          headers: this.headers(),
        });
        if (!res.ok) continue;
        data = (await res.json()) as GenerationResponse;
      } catch {
        continue;
      }

      if (data.state === "completed") {
        const videoUrl = data.assets?.video;
        if (!videoUrl) return { status: "error", error: "No video URL in completed generation" };

        const dlRes = await fetch(videoUrl);
        if (!dlRes.ok) return { status: "error", error: "Failed to download video" };
        return { status: "done", data: Buffer.from(await dlRes.arrayBuffer()) };
      }

      if (data.state === "failed") {
        return { status: "error", error: data.failure_reason ?? "Luma generation failed" };
      }
    }

    return { status: "error", error: "Video generation timed out after 30 minutes" };
  }
}
