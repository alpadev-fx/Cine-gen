export interface ProviderOption {
  value: string;
  label: string;
  desc: string;
}

export interface ModelOption {
  value: string;
  label: string;
  desc: string;
}

export const PROVIDERS: ProviderOption[] = [
  { value: "google", label: "Google Veo", desc: "Gemini API video generation" },
  { value: "wan", label: "Alibaba Wan", desc: "DashScope video generation" },
];

export const MODELS: Record<string, ModelOption[]> = {
  google: [
    { value: "veo-3.0-generate-001", label: "Veo 3", desc: "Best quality" },
    { value: "veo-3.1-generate-preview", label: "Veo 3.1", desc: "4K resolution + native audio" },
    { value: "veo-3.1-fast-generate-preview", label: "Veo 3.1 Fast", desc: "Speed optimized" },
    { value: "veo-3.1-lite-generate-preview", label: "Veo 3.1 Lite", desc: "Most affordable, high volume" },
    { value: "veo-2.0-generate-001", label: "Veo 2", desc: "Stable & reliable" },
  ],
  wan: [
    { value: "wan2.6-i2v-flash", label: "I2V Flash", desc: "Fast image-to-video" },
    { value: "wan2.6-i2v", label: "I2V Standard", desc: "Higher quality output" },
  ],
};

export function getModelsForProvider(provider: string): ModelOption[] {
  return MODELS[provider] ?? [];
}

export function getDefaultModel(provider: string): string {
  const models = getModelsForProvider(provider);
  return models[0]?.value ?? "";
}
