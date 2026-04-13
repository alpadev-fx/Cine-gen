"use client";

import { useState } from "react";
import type { Scene } from "@/domain/scene/scene.model";
import { buildPrompt } from "@/domain/prompt/prompt.builder";

interface UseGenerationOptions {
  scenes: Scene[];
  provider: string;
  model: string;
  apiKey: string;
  updateScene: (id: string, u: Partial<Scene>) => void;
  markGenerating: () => void;
  markError: (error: string) => void;
}

export function useGeneration(opts: UseGenerationOptions) {
  const [isGenerating, setIsGenerating] = useState(false);

  async function handleGenerate() {
    const toGen = opts.scenes.filter((s) => s.prompt.trim());
    if (!toGen.length) return;

    setIsGenerating(true);
    opts.markGenerating();

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: opts.provider,
          model: opts.model,
          apiKey: opts.apiKey || undefined,
          scenes: toGen.map((s) => ({ name: s.name, prompt: buildPrompt(s.prompt, s.activeBadges) })),
        }),
      });
      const data = await res.json();

      if (data.error) {
        opts.markError(data.error);
        return;
      }

      if (data.results) {
        for (const r of data.results) {
          const sc = opts.scenes.find((s) => s.name === r.name);
          if (sc) {
            opts.updateScene(sc.id, {
              status: r.status,
              videoUrl: r.url ? `${r.url}?t=${Date.now()}` : null,
              error: r.error,
            });
          }
        }
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Unknown error";
      opts.markError(message);
    } finally {
      setIsGenerating(false);
    }
  }

  return { isGenerating, handleGenerate };
}
