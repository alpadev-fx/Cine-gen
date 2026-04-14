import type { ProviderConfigResolver } from "../ports/provider-config.port";
import type { VideoGenerator, GenerationConfig } from "../ports/video-generator.port";
import type { VideoStorage } from "../ports/video-storage.port";
import { createGenerateScenesUseCase, type SceneResult } from "./generate-scenes.use-case";
import { GoogleVeoAdapter } from "../adapters/google-veo.adapter";
import { WanDashScopeAdapter } from "../adapters/wan-dashscope.adapter";
import { RunwayAdapter } from "../adapters/runway.adapter";
import { LumaAdapter } from "../adapters/luma.adapter";
import { ZSkyAdapter } from "../adapters/zsky.adapter";
import {
  MAX_SCENES, MAX_PROMPT_LENGTH,
  DEFAULT_MODELS, DURATION_DEFAULTS,
} from "@/domain/generation/generation.constants";

export interface GenerationInput {
  scenes: { name: string; prompt: string }[];
  provider: string;
  model?: string;
  apiKey?: string;
}

function createGenerator(provider: string, apiKey: string, model: string): VideoGenerator {
  switch (provider) {
    case "wan":    return new WanDashScopeAdapter(apiKey, model);
    case "runway": return new RunwayAdapter(apiKey, model);
    case "luma":   return new LumaAdapter(apiKey, model);
    case "zsky":   return new ZSkyAdapter(apiKey, model);
    default:       return new GoogleVeoAdapter(apiKey, model);
  }
}

export function createExecuteGenerationUseCase(
  providerResolver: ProviderConfigResolver,
  storage: VideoStorage,
) {
  return async function executeGeneration(input: GenerationInput): Promise<SceneResult[]> {
    // Resolve provider + API key via port (DB → env → fallback)
    const resolved = await providerResolver.resolve(input.provider, input.apiKey);

    if (!resolved.apiKey && resolved.value !== "zsky") {
      throw new ValidationError("No API key configured. Add one in Settings.");
    }

    // Validate scenes
    if (!input.scenes || input.scenes.length === 0) {
      throw new ValidationError("No scenes provided");
    }
    if (input.scenes.length > MAX_SCENES) {
      throw new ValidationError(`Maximum ${MAX_SCENES} scenes allowed`);
    }
    for (const s of input.scenes) {
      if (typeof s.prompt !== "string" || s.prompt.length > MAX_PROMPT_LENGTH) {
        throw new ValidationError(`Prompt exceeds ${MAX_PROMPT_LENGTH} character limit`);
      }
    }

    // Resolve model
    const model = (typeof input.model === "string" && input.model.length < 100)
      ? input.model
      : DEFAULT_MODELS[resolved.value];

    // Create generator + execute
    const generator = createGenerator(resolved.value, resolved.apiKey ?? "", model);
    const generateScenes = createGenerateScenesUseCase(generator, storage);

    const config: GenerationConfig = {
      aspectRatio: "9:16",
      numberOfVideos: 1,
      durationSeconds: DURATION_DEFAULTS[resolved.value] ?? 5,
      personGeneration: "allow_adult",
    };

    return generateScenes(input.scenes, config);
  };
}

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}
