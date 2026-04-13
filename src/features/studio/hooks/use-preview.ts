"use client";

import { useState } from "react";
import type { Scene } from "@/domain/scene/scene.model";

export function usePreview(scenes: Scene[], mergedUrl: string | null) {
  const [selectedVideo, setSelectedVideo] = useState<string | null>(null);

  const isMerged = selectedVideo === "merged";
  const previewSrc = isMerged
    ? mergedUrl
    : scenes.find((s) => s.id === selectedVideo)?.videoUrl ?? null;
  const previewLabel = isMerged
    ? "Final Cut"
    : scenes.find((s) => s.id === selectedVideo)?.name ?? null;

  function selectScene(id: string) {
    setSelectedVideo(id);
  }

  function selectMerged() {
    setSelectedVideo("merged");
  }

  function clearPreview() {
    setSelectedVideo(null);
  }

  return {
    selectedVideo, isMerged,
    previewSrc, previewLabel,
    selectScene, selectMerged, clearPreview,
  };
}
