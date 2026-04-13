export type SceneStatus = "idle" | "generating" | "done" | "filtered" | "error";

export interface Scene {
  id: string;
  name: string;
  prompt: string;
  status: SceneStatus;
  videoUrl: string | null;
  error?: string;
  activeBadges: string[];
}
