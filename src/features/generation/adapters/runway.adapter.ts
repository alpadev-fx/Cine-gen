import { sleep } from "@/shared/lib/sleep";
import type { VideoGenerator, GenerationConfig, GenerationResult } from "../ports/video-generator.port";

const BASE_URL = "https://api.dev.runwayml.com/v1";
const API_VERSION = "2024-11-06";
const MAX_POLL_ATTEMPTS = 120; // 30 minutes at 15s intervals

interface TaskResponse {
  id?: string;
  status?: "PENDING" | "RUNNING" | "SUCCEEDED" | "FAILED" | "CANCELLED";
  output?: string[];
  failure?: string;
  failureCode?: string;
}

function aspectToRatio(aspectRatio: string): string {
  switch (aspectRatio) {
    case "9:16": return "720:1280";
    case "16:9": return "1280:720";
    case "1:1":  return "1024:1024";
    case "4:3":  return "1024:768";
    case "4:5":  return "768:960";
    default:     return "1280:720";
  }
}

export class RunwayAdapter implements VideoGenerator {
  private apiKey: string;
  private model: string;

  constructor(apiKey: string, model: string) {
    this.apiKey = apiKey;
    this.model = model;
  }

  async generate(prompt: string, config: GenerationConfig): Promise<GenerationResult> {
    const taskId = await this.createTask(prompt, config);
    return this.pollAndDownload(taskId);
  }

  private headers(): Record<string, string> {
    return {
      Authorization: `Bearer ${this.apiKey}`,
      "Content-Type": "application/json",
      "X-Runway-Version": API_VERSION,
    };
  }

  private async createTask(prompt: string, config: GenerationConfig): Promise<string> {
    const body = {
      model: this.model,
      promptText: prompt,
      ratio: aspectToRatio(config.aspectRatio),
      duration: config.durationSeconds,
    };

    let lastError: unknown;
    for (let attempt = 0; attempt < 3; attempt++) {
      const res = await fetch(`${BASE_URL}/image_to_video`, {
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
        lastError = new Error(`Runway error ${res.status}: ${text}`);
        if (attempt < 2) {
          await sleep((attempt + 1) * 30000);
          continue;
        }
        throw lastError;
      }

      const data = (await res.json()) as TaskResponse;
      if (!data.id) throw new Error("No task ID in Runway response");
      return data.id;
    }

    throw lastError ?? new Error("Failed to create Runway task");
  }

  private async pollAndDownload(taskId: string): Promise<GenerationResult> {
    for (let i = 0; i < MAX_POLL_ATTEMPTS; i++) {
      await sleep(15000);

      let data: TaskResponse;
      try {
        const res = await fetch(`${BASE_URL}/tasks/${taskId}`, {
          headers: this.headers(),
        });
        if (!res.ok) continue;
        data = (await res.json()) as TaskResponse;
      } catch {
        continue;
      }

      if (data.status === "SUCCEEDED") {
        const videoUrl = data.output?.[0];
        if (!videoUrl) return { status: "error", error: "No video URL in completed task" };

        const dlRes = await fetch(videoUrl);
        if (!dlRes.ok) return { status: "error", error: "Failed to download video" };
        return { status: "done", data: Buffer.from(await dlRes.arrayBuffer()) };
      }

      if (data.status === "FAILED" || data.status === "CANCELLED") {
        return { status: "error", error: data.failure ?? "Runway generation failed" };
      }
    }

    return { status: "error", error: "Video generation timed out after 30 minutes" };
  }
}
