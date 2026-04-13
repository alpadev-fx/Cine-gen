"use client";

export function Loader({ size = "sm" }: { size?: "sm" | "md" }) {
  const d = size === "sm" ? "w-1.5 h-1.5" : "w-2 h-2";
  return (
    <span className="inline-flex items-center gap-1">
      <span className={`${d} rounded-full bg-accent loader-dot`} />
      <span className={`${d} rounded-full bg-accent loader-dot`} />
      <span className={`${d} rounded-full bg-accent loader-dot`} />
    </span>
  );
}
