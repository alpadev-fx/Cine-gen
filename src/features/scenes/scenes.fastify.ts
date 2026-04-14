import type { FastifyInstance } from "fastify";
import { PrismaSceneAdapter } from "./adapters/prisma-scene.adapter";

export default async function sceneRoutes(fastify: FastifyInstance) {
  const repo = new PrismaSceneAdapter(fastify.prisma);

  fastify.post<{ Body: { projectId: string; name?: string } }>(
    "/api/scenes",
    async (req, reply) => {
      if (!req.body.projectId) return reply.code(400).send({ error: "projectId is required" });
      return reply.code(201).send(await repo.addToProject(req.body.projectId, req.body.name));
    },
  );

  fastify.put<{ Params: { id: string }; Body: Record<string, unknown> }>(
    "/api/scenes/:id",
    async (req) => repo.update(req.params.id, req.body),
  );

  fastify.delete<{ Params: { id: string } }>(
    "/api/scenes/:id",
    async (req) => { await repo.delete(req.params.id); return { ok: true }; },
  );
}
