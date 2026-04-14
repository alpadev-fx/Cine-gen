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
  { value: "wan",    label: "Alibaba Wan", desc: "DashScope text-to-video" },
  { value: "runway", label: "Runway",      desc: "Gen-4 cinematic video" },
  { value: "luma",   label: "Luma AI",     desc: "Dream Machine video generation" },
  { value: "zsky",   label: "ZSky AI",     desc: "Free 1080p video with audio" },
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
    { value: "wan2.1-t2v-turbo", label: "T2V Turbo", desc: "Fast text-to-video" },
    { value: "wan2.1-t2v-plus",  label: "T2V Plus",  desc: "Higher quality text-to-video" },
    { value: "wan2.6-t2v",       label: "T2V 2.6",   desc: "Latest text-to-video" },
  ],
  runway: [
    { value: "gen4_turbo", label: "Gen-4 Turbo", desc: "Fast cinematic video" },
  ],
  luma: [
    { value: "ray-2",       label: "Ray 2",       desc: "Full quality video" },
    { value: "ray-flash-2", label: "Ray Flash 2", desc: "Fast video generation" },
  ],
  zsky: [
    { value: "zsky-default", label: "ZSky 1080p", desc: "1080p video with audio" },
  ],
};

export function getModelsForProvider(provider: string): ModelOption[] {
  return MODELS[provider] ?? [];
}

export function getDefaultModel(provider: string): string {
  const models = getModelsForProvider(provider);
  return models[0]?.value ?? "";
}
