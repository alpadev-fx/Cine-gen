import type { FastifyInstance } from "fastify";
import { existsSync } from "fs";
import { join, resolve } from "path";
import { createMergeVideosUseCase } from "./use-cases/merge-videos.use-case";
import { FfmpegAdapter } from "./adapters/ffmpeg.adapter";

export default async function concatRoutes(fastify: FastifyInstance) {
  const merger = new FfmpegAdapter();
  const mergeVideos = createMergeVideosUseCase(merger);

  fastify.post<{ Body: { videos: string[] } }>("/api/concat", async (req, reply) => {
    const { videos } = req.body;

    if (!videos || videos.length < 2) {
      return reply.code(400).send({ error: "Need at least 2 videos to merge" });
    }

    const videosDir = resolve(join(process.cwd(), "public", "videos"));
    const absPaths: string[] = [];

    for (const v of videos) {
      const cleaned = v.split("?")[0];
      const resolved = resolve(join(process.cwd(), "public", cleaned));
      if (!resolved.startsWith(videosDir)) {
        return reply.code(400).send({ error: "Invalid video path" });
      }
      if (existsSync(resolved)) absPaths.push(resolved);
    }

    if (absPaths.length < 2) {
      return reply.code(400).send({ error: "Not enough valid video files found" });
    }

    try {
      const url = await mergeVideos(absPaths);
      return { url: `${url}?t=${Date.now()}` };
    } catch (err: unknown) {
      fastify.log.error(err, "[merging]");
      return reply.code(500).send({ error: "Video merge failed. Please try again." });
    }
  });
}
