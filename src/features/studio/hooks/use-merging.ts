"use client";

import { useState } from "react";
import type { Scene } from "@/domain/scene/scene.model";

export function useMerging(completed: Scene[]) {
  const [isMerging, setIsMerging] = useState(false);
  const [mergedUrl, setMergedUrl] = useState<string | null>(null);
  const [mergeError, setMergeError] = useState<string | null>(null);

  async function handleMerge(onMerged?: (url: string) => void) {
    if (completed.length < 2) return;
    setIsMerging(true);
    setMergeError(null);
    try {
      const res = await fetch("/api/concat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ videos: completed.map((s) => s.videoUrl) }),
      });
      const data = await res.json();
      if (data.error) {
        setMergeError(data.error);
        return;
      }
      if (data.url) {
        setMergedUrl(data.url);
        onMerged?.(data.url);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Merge failed";
      setMergeError(message);
    } finally {
      setIsMerging(false);
    }
  }

  function clearMerged() {
    setMergedUrl(null);
    setMergeError(null);
  }

  return { isMerging, mergedUrl, mergeError, handleMerge, clearMerged };
}
