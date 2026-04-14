export const MAX_SCENES = 20;
export const MAX_PROMPT_LENGTH = 5000;
export const MAX_API_KEY_LENGTH = 500;

export const DEFAULT_MODELS: Record<string, string> = {
  google: process.env.GOOGLE_MODEL || "veo-3.0-generate-001",
  wan: "wan2.1-t2v-turbo",
  runway: "gen4_turbo",
  luma: "ray-2",
  zsky: "zsky-default",
};

export const DURATION_DEFAULTS: Record<string, number> = {
  google: 8, wan: 5, runway: 5, luma: 5, zsky: 5,
};

export const ENV_KEYS: Record<string, string | undefined> = {
  google: process.env.GOOGLE_API_KEY,
  wan: process.env.DASHSCOPE_API_KEY,
  runway: process.env.RUNWAY_API_KEY,
  luma: process.env.LUMA_API_KEY,
  zsky: process.env.ZSKY_API_KEY,
};
