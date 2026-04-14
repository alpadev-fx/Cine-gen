import type { PrismaClient } from "@/generated/prisma/client";
import type { ProjectRepository, ProjectSummary, ProjectDetail } from "../ports/project-repository.port";

export class PrismaProjectAdapter implements ProjectRepository {
  constructor(private prisma: PrismaClient) {}

  async list(): Promise<ProjectSummary[]> {
    return this.prisma.project.findMany({
      orderBy: { updatedAt: "desc" },
      include: { _count: { select: { scenes: true } } },
    });
  }

  async findById(id: string): Promise<ProjectDetail | null> {
    return this.prisma.project.findUnique({
      where: { id },
      include: {
        scenes: { orderBy: { sortOrder: "asc" } },
        mergedVideos: { orderBy: { createdAt: "desc" }, take: 1 },
      },
    });
  }

  async createWithDefaultScene(name: string): Promise<ProjectDetail> {
    return this.prisma.project.create({
      data: {
        name: name || "Untitled Project",
        scenes: { create: [{ name: "scene-01", sortOrder: 0 }] },
      },
      include: {
        scenes: { orderBy: { sortOrder: "asc" } },
        mergedVideos: { orderBy: { createdAt: "desc" }, take: 1 },
      },
    });
  }

  async updateName(id: string, name: string) {
    await this.prisma.project.update({ where: { id }, data: { name } });
    return { id };
  }

  async delete(id: string) {
    await this.prisma.project.delete({ where: { id } });
  }
}
