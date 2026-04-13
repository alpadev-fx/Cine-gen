export interface VideoStorage {
  save(sceneName: string, data: Buffer): Promise<string>;
  getOutputDir(): string;
}
