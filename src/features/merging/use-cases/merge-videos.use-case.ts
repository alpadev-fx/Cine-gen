import type { VideoMerger } from "../ports/video-merger.port";

export function createMergeVideosUseCase(merger: VideoMerger) {
  return async function mergeVideos(videoPaths: string[]): Promise<string> {
    if (videoPaths.length < 2) {
      throw new Error("Need at least 2 videos to merge");
    }
    return merger.merge(videoPaths, "final");
  };
}
