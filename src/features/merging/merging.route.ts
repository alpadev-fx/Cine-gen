import { existsSync } from "fs";
import { join, resolve } from "path";
import { createMergeVideosUseCase } from "./use-cases/merge-videos.use-case";
import { FfmpegAdapter } from "./adapters/ffmpeg.adapter";

export async function POST(req: Request) {
  const { videos } = (await req.json()) as { videos: string[] };

  if (!videos || videos.length < 2) {
    return Response.json({ error: "Need at least 2 videos to merge" }, { status: 400 });
  }

  const videosDir = resolve(join(process.cwd(), "public", "videos"));

  const absPaths: string[] = [];
  for (const v of videos) {
    const cleaned = v.split("?")[0];
    const resolved = resolve(join(process.cwd(), "public", cleaned));

    if (!resolved.startsWith(videosDir)) {
      return Response.json({ error: "Invalid video path" }, { status: 400 });
    }
    if (!existsSync(resolved)) continue;
    absPaths.push(resolved);
  }

  if (absPaths.length < 2) {
    return Response.json({ error: "Not enough valid video files found" }, { status: 400 });
  }

  try {
    const merger = new FfmpegAdapter();
    const mergeVideos = createMergeVideosUseCase(merger);
    const url = await mergeVideos(absPaths);
    return Response.json({ url: `${url}?t=${Date.now()}` });
  } catch (err: unknown) {
    console.error("[merging]", err);
    return Response.json({ error: "Video merge failed. Please try again." }, { status: 500 });
  }
}
