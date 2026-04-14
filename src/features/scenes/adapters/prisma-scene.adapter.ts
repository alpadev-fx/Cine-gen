import type { PrismaClient } from "@/generated/prisma/client";
import type { SceneRepository, SceneUpdateInput } from "../ports/scene-repository.port";

export class PrismaSceneAdapter implements SceneRepository {
  constructor(private prisma: PrismaClient) {}

  async addToProject(projectId: string, name?: string) {
    const max = await this.prisma.scene.aggregate({
      where: { projectId },
      _max: { sortOrder: true },
    });
    const sortOrder = (max._max.sortOrder ?? -1) + 1;
    const autoName = name ?? `scene-${String(sortOrder + 1).padStart(2, "0")}`;

    const scene = await this.prisma.scene.create({
      data: { projectId, name: autoName, sortOrder },
    });
    return { id: scene.id, name: scene.name, sortOrder: scene.sortOrder };
  }

  async update(id: string, data: SceneUpdateInput) {
    await this.prisma.scene.update({
      where: { id },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.prompt !== undefined && { prompt: data.prompt }),
        ...(data.status !== undefined && { status: data.status }),
        ...(data.videoUrl !== undefined && { videoUrl: data.videoUrl }),
        ...(data.error !== undefined && { error: data.error }),
        ...(data.activeBadges !== undefined && { activeBadges: data.activeBadges }),
      },
    });
    return { id };
  }

  async delete(id: string) {
    await this.prisma.scene.delete({ where: { id } });
  }
}
