export interface ProjectSummary {
  id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
  _count: { scenes: number };
}

export interface ProjectDetail {
  id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
  scenes: {
    id: string;
    name: string;
    prompt: string;
    status: string;
    videoUrl: string | null;
    error: string | null;
    activeBadges: string[];
    sortOrder: number;
  }[];
  mergedVideos: { id: string; url: string; createdAt: Date }[];
}

export interface ProjectRepository {
  list(): Promise<ProjectSummary[]>;
  findById(id: string): Promise<ProjectDetail | null>;
  createWithDefaultScene(name: string): Promise<ProjectDetail>;
  updateName(id: string, name: string): Promise<{ id: string }>;
  delete(id: string): Promise<void>;
}
