export interface GenerationConfig {
  aspectRatio: string;
  numberOfVideos: number;
  durationSeconds: number;
  personGeneration: string;
}

export interface GenerationResult {
  status: "done" | "filtered" | "error";
  data?: Buffer;
  error?: string;
}

export interface VideoGenerator {
  generate(prompt: string, config: GenerationConfig): Promise<GenerationResult>;
}
