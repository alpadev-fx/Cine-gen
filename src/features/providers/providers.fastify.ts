import type { FastifyInstance } from "fastify";
import { PrismaProviderAdapter } from "./adapters/prisma-provider.adapter";

export default async function providerRoutes(fastify: FastifyInstance) {
  const repo = new PrismaProviderAdapter(fastify.prisma);

  fastify.get("/api/providers", async () => repo.listActive());

  fastify.post<{ Body: { value: string; label: string; description?: string } }>(
    "/api/providers",
    async (req, reply) => {
      const { value, label } = req.body;
      if (!value || !label) return reply.code(400).send({ error: "value and label are required" });
      return reply.code(201).send(await repo.create(req.body));
    },
  );

  fastify.put<{ Params: { id: string }; Body: { label?: string; description?: string; active?: boolean } }>(
    "/api/providers/:id",
    async (req) => repo.update(req.params.id, req.body),
  );

  fastify.delete<{ Params: { id: string } }>(
    "/api/providers/:id",
    async (req) => { await repo.delete(req.params.id); return { ok: true }; },
  );
}
