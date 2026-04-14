import "dotenv/config";
import Fastify from "fastify";
import cors from "@fastify/cors";
import sensible from "@fastify/sensible";
import prismaPlugin from "./plugins/prisma.js";
import { InMemoryRateLimiter } from "../shared/lib/rate-limiter.js";

// Each feature is a LEGO piece — remove the import + register to disable it
import providerRoutes from "../features/providers/providers.fastify.js";
import apiKeyRoutes from "../features/api-keys/api-keys.fastify.js";
import projectRoutes from "../features/projects/projects.fastify.js";
import sceneRoutes from "../features/scenes/scenes.fastify.js";
import generateRoutes from "../features/generation/generation.fastify.js";
import concatRoutes from "../features/merging/merging.fastify.js";

const PORT = Number(process.env.API_PORT) || 3200;

// Composition root — instantiate shared adapters once
const rateLimiter = new InMemoryRateLimiter();

async function start() {
  const app = Fastify({ logger: true });

  await app.register(cors, { origin: true });
  await app.register(sensible);
  await app.register(prismaPlugin);

  // Features — plug/unplug as needed
  await app.register(providerRoutes);
  await app.register(apiKeyRoutes);
  await app.register(projectRoutes);
  await app.register(sceneRoutes);
  await app.register(generateRoutes, { rateLimiter });
  await app.register(concatRoutes);

  await app.listen({ port: PORT, host: "0.0.0.0" });
}

start().catch((err) => {
  console.error(err);
  process.exit(1);
});
