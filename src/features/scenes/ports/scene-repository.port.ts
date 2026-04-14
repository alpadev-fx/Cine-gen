export interface SceneUpdateInput {
  name?: string;
  prompt?: string;
  status?: "idle" | "generating" | "done" | "filtered" | "error";
  videoUrl?: string | null;
  error?: string | null;
  activeBadges?: string[];
}

export interface SceneRepository {
  addToProject(projectId: string, name?: string): Promise<{ id: string; name: string; sortOrder: number }>;
  update(id: string, data: SceneUpdateInput): Promise<{ id: string }>;
  delete(id: string): Promise<void>;
}
