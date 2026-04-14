import type { FastifyInstance } from "fastify";
import type { RateLimiter } from "@/shared/lib/rate-limiter";
import { PrismaProviderConfigAdapter } from "./adapters/prisma-provider-config.adapter";
import { LocalFsStorageAdapter } from "./adapters/local-fs-storage.adapter";
import { createExecuteGenerationUseCase, ValidationError } from "./use-cases/execute-generation.use-case";

interface GenerateBody {
  scenes: { name: string; prompt: string }[];
  provider: string;
  apiKey?: string;
  model?: string;
}

export interface GenerationRouteOptions {
  rateLimiter: RateLimiter;
}

export default async function generateRoutes(
  fastify: FastifyInstance,
  opts: GenerationRouteOptions,
) {
  const providerResolver = new PrismaProviderConfigAdapter(fastify.prisma);
  const storage = new LocalFsStorageAdapter();
  const executeGeneration = createExecuteGenerationUseCase(providerResolver, storage);

  fastify.post<{ Body: GenerateBody }>("/api/generate", async (req, reply) => {
    const limitError = opts.rateLimiter.check(req.ip);
    if (limitError) return reply.code(429).send({ error: limitError });

    opts.rateLimiter.track(req.ip);
    try {
      const results = await executeGeneration(req.body);
      return { results };
    } catch (err) {
      if (err instanceof ValidationError) {
        return reply.code(400).send({ error: err.message });
      }
      fastify.log.error(err, "[generation]");
      return reply.code(500).send({ error: "Video generation failed. Please try again." });
    } finally {
      opts.rateLimiter.release(req.ip);
    }
  });
}
