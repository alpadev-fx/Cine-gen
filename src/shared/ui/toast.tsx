"use client";

import { useState, useCallback, useEffect } from "react";
import { CheckCircle, XCircle, AlertTriangle } from "lucide-react";

type ToastType = "success" | "error" | "warning";

interface Toast {
  id: number;
  message: string;
  type: ToastType;
}

let toastId = 0;

export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const show = useCallback((message: string, type: ToastType = "success") => {
    const id = ++toastId;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3000);
  }, []);

  return { toasts, show };
}

const ICONS = {
  success: CheckCircle,
  error: XCircle,
  warning: AlertTriangle,
} as const;

const COLORS = {
  success: "bg-emerald-500/15 border-emerald-500/30 text-emerald-400",
  error: "bg-red-500/15 border-red-500/30 text-red-400",
  warning: "bg-amber-500/15 border-amber-500/30 text-amber-400",
} as const;

export function ToastContainer({ toasts }: { toasts: Toast[] }) {
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </div>
  );
}

function ToastItem({ toast }: { toast: Toast }) {
  const [visible, setVisible] = useState(false);
  const Icon = ICONS[toast.type];

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true));
    const timer = setTimeout(() => setVisible(false), 2600);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border backdrop-blur-sm transition-all duration-300 ${COLORS[toast.type]} ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
      }`}
    >
      <Icon size={15} strokeWidth={2} />
      <span className="text-xs font-medium">{toast.message}</span>
    </div>
  );
}
