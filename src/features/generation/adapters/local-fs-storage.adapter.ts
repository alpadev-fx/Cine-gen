import { writeFileSync, mkdirSync, existsSync } from "fs";
import { join } from "path";
import type { VideoStorage } from "../ports/video-storage.port";

const RESERVED_NAMES = new Set(["final", "concat-list"]);

export class LocalFsStorageAdapter implements VideoStorage {
  private outDir: string;

  constructor() {
    this.outDir = join(process.cwd(), "public", "videos");
    if (!existsSync(this.outDir)) {
      mkdirSync(this.outDir, { recursive: true });
    }
  }

  async save(sceneName: string, data: Buffer): Promise<string> {
    const safeName = sceneName
      .replace(/[^a-zA-Z0-9_-]/g, "")
      .slice(0, 255)
      .trim() || "untitled";

    if (RESERVED_NAMES.has(safeName)) {
      throw new Error("Reserved filename");
    }

    const outPath = join(this.outDir, `${safeName}.mp4`);
    writeFileSync(outPath, data);
    return `/videos/${safeName}.mp4`;
  }

  getOutputDir(): string {
    return this.outDir;
  }
}
