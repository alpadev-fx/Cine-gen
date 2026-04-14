import type { FastifyInstance } from "fastify";
import { PrismaProjectAdapter } from "./adapters/prisma-project.adapter";

export default async function projectRoutes(fastify: FastifyInstance) {
  const repo = new PrismaProjectAdapter(fastify.prisma);

  fastify.get("/api/projects", async () => repo.list());

  fastify.post<{ Body: { name?: string } }>(
    "/api/projects",
    async (req, reply) => reply.code(201).send(await repo.createWithDefaultScene(req.body?.name ?? "")),
  );

  fastify.get<{ Params: { id: string } }>(
    "/api/projects/:id",
    async (req, reply) => {
      const project = await repo.findById(req.params.id);
      if (!project) return reply.code(404).send({ error: "Project not found" });
      return project;
    },
  );

  fastify.put<{ Params: { id: string }; Body: { name?: string } }>(
    "/api/projects/:id",
    async (req) => repo.updateName(req.params.id, req.body.name ?? ""),
  );

  fastify.delete<{ Params: { id: string } }>(
    "/api/projects/:id",
    async (req) => { await repo.delete(req.params.id); return { ok: true }; },
  );
}
