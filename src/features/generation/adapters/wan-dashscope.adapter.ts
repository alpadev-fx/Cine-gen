import { sleep } from "@/shared/lib/sleep";
import type { VideoGenerator, GenerationConfig, GenerationResult } from "../ports/video-generator.port";

const BASE_URL = "https://dashscope-intl.aliyuncs.com";
const MAX_POLL_ATTEMPTS = 120; // 30 minutes at 15s intervals

interface CreateTaskResponse {
  output?: { task_id?: string; task_status?: string };
  code?: string;
  message?: string;
}

interface QueryTaskResponse {
  output?: {
    task_id?: string;
    task_status?: "PENDING" | "RUNNING" | "SUCCEEDED" | "FAILED" | "UNKNOWN";
    video_url?: string;
  };
  code?: string;
  message?: string;
}

export class WanDashScopeAdapter implements VideoGenerator {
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

  private async createTask(prompt: string, config: GenerationConfig): Promise<string> {
    const url = `${BASE_URL}/api/v1/services/aigc/video-generation/video-synthesis`;
    const body = {
      model: this.model,
      input: { prompt },
      parameters: {
        resolution: "1080P",
        duration: config.durationSeconds,
        prompt_extend: true,
        watermark: false,
      },
    };

    let lastError: unknown;
    for (let attempt = 0; attempt < 3; attempt++) {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "Content-Type": "application/json",
          "X-DashScope-Async": "enable",
        },
        body: JSON.stringify(body),
      });

      if (res.status === 429 && attempt < 2) {
        await sleep((attempt + 1) * 30000);
        continue;
      }

      const data = (await res.json()) as CreateTaskResponse;
      if (!res.ok) {
        lastError = new Error(data.message ?? `DashScope error ${res.status}`);
        if (attempt < 2) {
          await sleep((attempt + 1) * 30000);
          continue;
        }
        throw lastError;
      }

      const taskId = data.output?.task_id;
      if (!taskId) throw new Error("No task_id in DashScope response");
      return taskId;
    }

    throw lastError ?? new Error("Failed to create DashScope task");
  }

  private async pollAndDownload(taskId: string): Promise<GenerationResult> {
    for (let i = 0; i < MAX_POLL_ATTEMPTS; i++) {
      await sleep(15000);

      let data: QueryTaskResponse;
      try {
        const res = await fetch(`${BASE_URL}/api/v1/tasks/${taskId}`, {
          headers: { Authorization: `Bearer ${this.apiKey}` },
        });
        data = (await res.json()) as QueryTaskResponse;
      } catch {
        continue; // retry on transient poll error
      }

      const status = data.output?.task_status;

      if (status === "SUCCEEDED") {
        const videoUrl = data.output?.video_url;
        if (!videoUrl) return { status: "error", error: "No video URL in completed task" };

        const dlRes = await fetch(videoUrl);
        if (!dlRes.ok) return { status: "error", error: "Failed to download video" };
        return { status: "done", data: Buffer.from(await dlRes.arrayBuffer()) };
      }

      if (status === "FAILED" || status === "UNKNOWN") {
        const msg = data.message ?? "Video generation failed";
        const isContentFilter = msg.toLowerCase().includes("content") || msg.toLowerCase().includes("policy");
        return { status: isContentFilter ? "filtered" : "error", error: msg };
      }
    }

    return { status: "error", error: "Video generation timed out after 30 minutes" };
  }
}
