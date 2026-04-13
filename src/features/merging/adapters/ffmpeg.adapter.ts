import { writeFileSync, unlinkSync, existsSync } from "fs";
import { join, resolve, relative } from "path";
import { execFileSync } from "child_process";
import type { VideoMerger } from "../ports/video-merger.port";

export class FfmpegAdapter implements VideoMerger {
  private outDir: string;

  constructor() {
    this.outDir = resolve(join(process.cwd(), "public", "videos"));
  }

  async merge(videoPaths: string[], outputName: string): Promise<string> {
    const safeName = outputName.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 255) || "final";
    const listFile = join(this.outDir, "concat-list.txt");
    const outPath = join(this.outDir, `${safeName}.mp4`);

    // Validate all paths are within videos directory
    const validPaths = videoPaths.filter((p) => {
      const resolved = resolve(p);
      return resolved.startsWith(this.outDir) && existsSync(resolved);
    });

    if (validPaths.length < 2) {
      throw new Error("Not enough valid video files");
    }

    // Use relative paths so ffmpeg default -safe 1 works
    const lines = validPaths
      .map((p) => `file '${relative(this.outDir, resolve(p))}'`)
      .join("\n");

    try {
      writeFileSync(listFile, lines);
      execFileSync("ffmpeg", [
        "-y", "-f", "concat",
        "-i", listFile,
        "-c", "copy",
        outPath,
      ], { timeout: 60000 });
      return `/videos/${safeName}.mp4`;
    } finally {
      if (existsSync(listFile)) unlinkSync(listFile);
    }
  }
}
