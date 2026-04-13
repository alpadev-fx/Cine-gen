"use client";

import type { SceneStatus } from "@/domain/scene/scene.model";
import { Loader } from "./loader";

const STATUS_COLORS: Record<SceneStatus, string> = {
  idle: "bg-text-muted",
  done: "bg-emerald-400",
  filtered: "bg-amber-400",
  error: "bg-red-400",
  generating: "",
};

export function StatusDot({ status }: { status: SceneStatus }) {
  if (status === "generating") return <Loader />;
  return <span className={`w-2 h-2 rounded-full ${STATUS_COLORS[status]}`} />;
}
