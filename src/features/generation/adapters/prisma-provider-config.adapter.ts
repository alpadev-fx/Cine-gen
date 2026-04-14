import type { PrismaClient } from "@/generated/prisma/client";
import type { ProviderConfigResolver, ResolvedProvider } from "../ports/provider-config.port";
import { ENV_KEYS, MAX_API_KEY_LENGTH } from "@/domain/generation/generation.constants";

export class PrismaProviderConfigAdapter implements ProviderConfigResolver {
  constructor(private prisma: PrismaClient) {}

  async resolve(providerValue: string, fallbackKey?: string): Promise<ResolvedProvider> {
    const dbProvider = await this.prisma.provider.findFirst({
      where: { value: providerValue, active: true },
      include: { apiKeys: { take: 1, orderBy: { createdAt: "desc" } } },
    });

    const resolvedValue = dbProvider?.value ?? "google";
    const dbKey = dbProvider?.apiKeys[0]?.key ?? null;
    const envKey = ENV_KEYS[resolvedValue] ?? null;
    const sanitizedFallback = (typeof fallbackKey === "string" && fallbackKey.length <= MAX_API_KEY_LENGTH)
      ? fallbackKey
      : null;

    return {
      value: resolvedValue,
      apiKey: dbKey || envKey || sanitizedFallback,
    };
  }
}
