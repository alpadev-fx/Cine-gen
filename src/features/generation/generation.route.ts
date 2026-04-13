import { createGenerateScenesUseCase } from "./use-cases/generate-scenes.use-case";
import { GoogleVeoAdapter } from "./adapters/google-veo.adapter";
import { LocalFsStorageAdapter } from "./adapters/local-fs-storage.adapter";

const MAX_SCENES = 20;
const MAX_PROMPT_LENGTH = 5000;
const MAX_API_KEY_LENGTH = 500;

// Simple in-memory rate limiter
const activeRequests = new Map<string, number>();
const requestCounts = new Map<string, { count: number; resetAt: number }>();
const MAX_CONCURRENT = 3;
const MAX_PER_MINUTE = 10;

function getClientIp(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    ?? req.headers.get("x-real-ip")
    ?? "unknown";
}

function checkRateLimit(ip: string): string | null {
  const concurrent = activeRequests.get(ip) ?? 0;
  if (concurrent >= MAX_CONCURRENT) {
    return "Too many concurrent requests. Please wait.";
  }

  const now = Date.now();
  const entry = requestCounts.get(ip);
  if (entry && entry.resetAt > now && entry.count >= MAX_PER_MINUTE) {
    return "Rate limit exceeded. Try again in a minute.";
  }

  return null;
}

function trackRequest(ip: string) {
  activeRequests.set(ip, (activeRequests.get(ip) ?? 0) + 1);

  const now = Date.now();
  const entry = requestCounts.get(ip);
  if (!entry || entry.resetAt <= now) {
    requestCounts.set(ip, { count: 1, resetAt: now + 60000 });
  } else {
    entry.count++;
  }
}

function releaseRequest(ip: string) {
  const current = activeRequests.get(ip) ?? 1;
  if (current <= 1) {
    activeRequests.delete(ip);
  } else {
    activeRequests.set(ip, current - 1);
  }
}

export async function POST(req: Request) {
  const ip = getClientIp(req);

  const rateLimitError = checkRateLimit(ip);
  if (rateLimitError) {
    return Response.json({ error: rateLimitError }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { scenes, apiKey, model: requestModel } = body as {
    scenes: { name: string; prompt: string }[];
    provider: string;
    apiKey?: string;
    model?: string;
  };

  // Validate API key
  const key = (typeof apiKey === "string" && apiKey.length <= MAX_API_KEY_LENGTH) ? apiKey : undefined;
  const resolvedKey = key || process.env.GOOGLE_API_KEY;
  if (!resolvedKey) {
    return Response.json({ error: "No API key provided. Set it in Settings or in .env.local" }, { status: 400 });
  }

  // Validate scenes
  if (!scenes || !Array.isArray(scenes) || scenes.length === 0) {
    return Response.json({ error: "No scenes provided" }, { status: 400 });
  }
  if (scenes.length > MAX_SCENES) {
    return Response.json({ error: `Maximum ${MAX_SCENES} scenes allowed` }, { status: 400 });
  }
  for (const scene of scenes) {
    if (typeof scene.prompt !== "string" || scene.prompt.length > MAX_PROMPT_LENGTH) {
      return Response.json({ error: `Prompt exceeds ${MAX_PROMPT_LENGTH} character limit` }, { status: 400 });
    }
  }

  const videoModel = (typeof requestModel === "string" && requestModel.length < 100)
    ? requestModel
    : process.env.GOOGLE_MODEL || "veo-3.0-generate-001";

  trackRequest(ip);
  try {
    const generator = new GoogleVeoAdapter(resolvedKey, videoModel);
    const storage = new LocalFsStorageAdapter();
    const generateScenes = createGenerateScenesUseCase(generator, storage);

    const results = await generateScenes(scenes, {
      aspectRatio: "9:16",
      numberOfVideos: 1,
      durationSeconds: 8,
      personGeneration: "allow_adult",
    });

    return Response.json({ results });
  } catch (err: unknown) {
    console.error("[generation]", err);
    return Response.json({ error: "Video generation failed. Please try again." }, { status: 500 });
  } finally {
    releaseRequest(ip);
  }
}
