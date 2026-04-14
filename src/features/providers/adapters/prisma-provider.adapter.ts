import type { PrismaClient } from "@/generated/prisma/client";
import type { ProviderRepository, ProviderDTO, CreateProviderInput, UpdateProviderInput } from "../ports/provider-repository.port";

export class PrismaProviderAdapter implements ProviderRepository {
  constructor(private prisma: PrismaClient) {}

  async listActive(): Promise<ProviderDTO[]> {
    const rows = await this.prisma.provider.findMany({
      where: { active: true },
      orderBy: { sortOrder: "asc" },
      include: {
        models: { where: { active: true }, orderBy: { sortOrder: "asc" } },
        _count: { select: { apiKeys: true } },
      },
    });

    return rows.map((p: typeof rows[number]) => ({
      id: p.id,
      value: p.value,
      label: p.label,
      desc: p.description,
      hasKey: p._count.apiKeys > 0,
      models: p.models.map((m: typeof p.models[number]) => ({
        id: m.id,
        value: m.value,
        label: m.label,
        desc: m.description,
      })),
    }));
  }

  async create(input: CreateProviderInput) {
    const max = await this.prisma.provider.aggregate({ _max: { sortOrder: true } });
    const provider = await this.prisma.provider.create({
      data: {
        value: input.value,
        label: input.label,
        description: input.description ?? "",
        sortOrder: (max._max.sortOrder ?? -1) + 1,
      },
    });
    return { id: provider.id, value: provider.value };
  }

  async update(id: string, input: UpdateProviderInput) {
    const provider = await this.prisma.provider.update({
      where: { id },
      data: {
        ...(input.label !== undefined && { label: input.label }),
        ...(input.description !== undefined && { description: input.description }),
        ...(input.active !== undefined && { active: input.active }),
      },
    });
    return { id: provider.id };
  }

  async delete(id: string) {
    await this.prisma.provider.delete({ where: { id } });
  }
}
