export interface VideoMerger {
  merge(videoPaths: string[], outputName: string): Promise<string>;
}
