import type { Scene } from "./scene.model";

export function createScene(index: number): Scene {
  return {
    id: String(Date.now() + index),
    name: `scene-${String(index).padStart(2, "0")}`,
    prompt: "",
    status: "idle",
    videoUrl: null,
    activeBadges: [],
  };
}

export function createSceneBatch(count: number): Scene[] {
  return Array.from({ length: count }, (_, i) => createScene(i + 1));
}
