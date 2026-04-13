"use client";

import { useState } from "react";
import type { Scene } from "@/domain/scene/scene.model";
import type { Badge, BadgeCategory } from "@/domain/badge/badge.model";
import { createScene } from "@/domain/scene/scene.factory";
import { toggleBadgeInList } from "@/domain/badge/badge.logic";

export function useScenes(initialCount = 1) {
  const [scenes, setScenes] = useState<Scene[]>(
    () => Array.from({ length: initialCount }, (_, i) => createScene(i + 1))
  );
  const [sceneInput, setSceneInput] = useState(String(initialCount));

  const completed = scenes.filter((s) => s.status === "done" && s.videoUrl);

  function updateScene(id: string, u: Partial<Scene>) {
    setScenes((p) => p.map((s) => (s.id === id ? { ...s, ...u } : s)));
  }

  function setSceneCount(n: number) {
    const count = Math.min(20, Math.max(1, n));
    setSceneInput(String(count));
    setScenes((prev) => {
      if (count > prev.length) {
        return [
          ...prev,
          ...Array.from({ length: count - prev.length }, (_, i) =>
            createScene(prev.length + i + 1)
          ),
        ];
      }
      return prev.slice(0, count);
    });
  }

  function addScene() {
    setSceneCount(scenes.length + 1);
  }

  function removeScene(id: string) {
    if (scenes.length <= 1) return;
    setScenes((p) => p.filter((s) => s.id !== id));
    setSceneInput(String(scenes.length - 1));
  }

  function toggleBadge(sceneId: string, badge: Badge, category: BadgeCategory) {
    setScenes((prev) =>
      prev.map((s) =>
        s.id === sceneId
          ? { ...s, activeBadges: toggleBadgeInList(s.activeBadges, badge, category) }
          : s
      )
    );
  }

  function markGenerating() {
    setScenes((p) =>
      p.map((s) => (s.prompt.trim() ? { ...s, status: "generating", videoUrl: null, error: undefined } : s))
    );
  }

  function markError(error: string) {
    setScenes((p) =>
      p.map((s) => (s.status === "generating" ? { ...s, status: "error", error } : s))
    );
  }

  return {
    scenes, setScenes, completed, sceneInput,
    updateScene, setSceneCount, addScene, removeScene,
    toggleBadge, markGenerating, markError,
  };
}
