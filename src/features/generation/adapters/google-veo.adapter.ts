import { GoogleGenAI } from "@google/genai";
import { readFileSync, existsSync } from "fs";
import { join } from "path";
import { sleep } from "@/shared/lib/sleep";
import type { VideoGenerator, GenerationConfig, GenerationResult } from "../ports/video-generator.port";

const MAX_POLL_ATTEMPTS = 120; // 30 minutes at 15s intervals

function isHttpError(err: unknown): err is { status: number; message?: string } {
  return typeof err === "object" && err !== null && "status" in err;
}

export class GoogleVeoAdapter implements VideoGenerator {
  private ai: GoogleGenAI;
  private model: string;
  private apiKey: string;

  constructor(apiKey: string, model: string) {
    this.ai = new GoogleGenAI({ apiKey });
    this.model = model;
    this.apiKey = apiKey;
  }

  async generate(prompt: string, config: GenerationConfig): Promise<GenerationResult> {
    const imageData = this.loadReferenceImage();

    let operation: ReturnType<typeof this.ai.models.generateVideos> extends Promise<infer T> ? T : never;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        operation = await this.ai.models.generateVideos({
          model: this.model,
          prompt,
          ...(imageData ? { image: imageData } : {}),
          config: {
            aspectRatio: config.aspectRatio,
            numberOfVideos: config.numberOfVideos,
            durationSeconds: config.durationSeconds,
            personGeneration: config.personGeneration,
          },
        });
        break;
      } catch (err: unknown) {
        if (isHttpError(err) && err.status === 429 && attempt < 2) {
          await sleep((attempt + 1) * 30000);
          continue;
        }
        throw err;
      }
    }

    // Poll until done with timeout protection
    let pollCount = 0;
    while (!operation!.done && pollCount < MAX_POLL_ATTEMPTS) {
      await sleep(15000);
      pollCount++;
      try {
        operation = await this.ai.operations.getVideosOperation({ operation: operation! });
      } catch {
        // retry silently on transient poll error
      }
    }

    if (!operation!.done) {
      return { status: "error", error: "Video generation timed out after 30 minutes" };
    }

    // Check RAI filter
    const response = operation!.response;
    if (response?.raiMediaFilteredCount && response.raiMediaFilteredCount > 0) {
      return { status: "filtered", error: "Content filtered by safety policy" };
    }

    if (operation!.error) {
      return { status: "error", error: "Video generation failed" };
    }

    // Extract video
    const video = response?.generatedVideos?.[0]?.video;
    if (video?.videoBytes) {
      return { status: "done", data: Buffer.from(video.videoBytes, "base64") };
    }

    if (video?.uri) {
      const dlRes = await fetch(video.uri, {
        headers: { "x-goog-api-key": this.apiKey },
      });
      if (dlRes.ok) {
        const arrayBuffer = await dlRes.arrayBuffer();
        return { status: "done", data: Buffer.from(arrayBuffer) };
      }
    }

    return { status: "error", error: "No video in response" };
  }

  private loadReferenceImage(): { imageBytes: string; mimeType: string } | undefined {
    const imgPath = join(process.cwd(), "..", "scene.png");
    if (!existsSync(imgPath)) return undefined;
    const buf = readFileSync(imgPath);
    return { imageBytes: buf.toString("base64"), mimeType: "image/png" };
  }
}
