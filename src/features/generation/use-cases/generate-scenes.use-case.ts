import type { VideoGenerator, GenerationConfig } from "../ports/video-generator.port";
import type { VideoStorage } from "../ports/video-storage.port";
import { sleep } from "@/shared/lib/sleep";

export interface SceneInput {
  name: string;
  prompt: string;
}

export interface SceneResult {
  name: string;
  url: string | null;
  status: "done" | "filtered" | "error";
  error?: string;
}

export function createGenerateScenesUseCase(
  generator: VideoGenerator,
  storage: VideoStorage
) {
  return async function generateScenes(
    scenes: SceneInput[],
    config: GenerationConfig
  ): Promise<SceneResult[]> {
    const results: SceneResult[] = [];

    for (let i = 0; i < scenes.length; i++) {
      const scene = scenes[i];
      try {
        const result = await generator.generate(scene.prompt, config);

        if (result.status === "done" && result.data) {
          const url = await storage.save(scene.name, result.data);
          results.push({ name: scene.name, url, status: "done" });
        } else {
          results.push({ name: scene.name, url: null, status: result.status, error: result.error });
        }
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Unknown error";
        results.push({ name: scene.name, url: null, status: "error", error: message });
      }

      if (i < scenes.length - 1) await sleep(5000);
    }

    return results;
  };
}
