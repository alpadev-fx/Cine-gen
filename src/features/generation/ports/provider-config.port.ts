export interface ResolvedProvider {
  value: string;
  apiKey: string | null;
}

export interface ProviderConfigResolver {
  resolve(providerValue: string, fallbackKey?: string): Promise<ResolvedProvider>;
}
