import type { PrismaClient } from "@/generated/prisma/client";
import type { ApiKeyRepository, ApiKeyListItem } from "../ports/api-key-repository.port";

export class PrismaApiKeyAdapter implements ApiKeyRepository {
  constructor(private prisma: PrismaClient) {}

  async list(providerId?: string): Promise<ApiKeyListItem[]> {
    return this.prisma.apiKey.findMany({
      where: providerId ? { providerId } : undefined,
      select: {
        id: true,
        providerId: true,
        label: true,
        createdAt: true,
        provider: { select: { value: true, label: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async create(providerId: string, key: string, label?: string) {
    const row = await this.prisma.apiKey.create({
      data: { providerId, key, label: label ?? "default" },
    });
    return { id: row.id, label: row.label };
  }

  async update(id: string, data: { key?: string; label?: string }) {
    const row = await this.prisma.apiKey.update({
      where: { id },
      data: {
        ...(data.key !== undefined && { key: data.key }),
        ...(data.label !== undefined && { label: data.label }),
      },
    });
    return { id: row.id, label: row.label };
  }

  async delete(id: string) {
    await this.prisma.apiKey.delete({ where: { id } });
  }
}
