import type { FastifyInstance } from "fastify";
import { PrismaApiKeyAdapter } from "./adapters/prisma-api-key.adapter";

export default async function apiKeyRoutes(fastify: FastifyInstance) {
  const repo = new PrismaApiKeyAdapter(fastify.prisma);

  fastify.get<{ Querystring: { providerId?: string } }>(
    "/api/api-keys",
    async (req) => repo.list(req.query.providerId),
  );

  fastify.post<{ Body: { providerId: string; key: string; label?: string } }>(
    "/api/api-keys",
    async (req, reply) => {
      const { providerId, key } = req.body;
      if (!providerId || !key) return reply.code(400).send({ error: "providerId and key are required" });
      return reply.code(201).send(await repo.create(providerId, key, req.body.label));
    },
  );

  fastify.put<{ Params: { id: string }; Body: { key?: string; label?: string } }>(
    "/api/api-keys/:id",
    async (req) => repo.update(req.params.id, req.body),
  );

  fastify.delete<{ Params: { id: string } }>(
    "/api/api-keys/:id",
    async (req) => { await repo.delete(req.params.id); return { ok: true }; },
  );
}
