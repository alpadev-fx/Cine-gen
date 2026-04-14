"use client";

import { useState, useEffect, useCallback } from "react";

interface ProviderOption {
  id: string;
  value: string;
  label: string;
  desc: string;
  hasKey: boolean;
  models: { id: string; value: string; label: string; desc: string }[];
}

export type SaveKeyResult = "saved" | "empty" | "error";

export function useProvider() {
  const [providers, setProviders] = useState<ProviderOption[]>([]);
  const [provider, setProviderState] = useState("google");
  const [model, setModel] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [showSettings, setShowSettings] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/providers")
      .then((r) => r.json())
      .then((data: ProviderOption[]) => {
        setProviders(data);
        if (data.length > 0) {
          const first = data[0];
          setProviderState(first.value);
          if (first.models.length > 0) setModel(first.models[0].value);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const currentProvider = providers.find((p) => p.value === provider);
  const models = currentProvider?.models ?? [];

  const setProvider = useCallback((p: string) => {
    setProviderState(p);
    const prov = providers.find((pr) => pr.value === p);
    setModel(prov?.models[0]?.value ?? "");
    setApiKey("");
  }, [providers]);

  const saveKey = useCallback(async (): Promise<SaveKeyResult> => {
    const prov = providers.find((p) => p.value === provider);
    if (!prov || !apiKey.trim()) return "empty";

    try {
      const res = await fetch("/api/api-keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ providerId: prov.id, key: apiKey }),
      });

      if (!res.ok) return "error";

      setProviders((prev) =>
        prev.map((p) => (p.value === provider ? { ...p, hasKey: true } : p))
      );
      setApiKey("");
      return "saved";
    } catch {
      return "error";
    }
  }, [provider, apiKey, providers]);

  return {
    providers,
    provider, setProvider,
    model, setModel,
    models,
    apiKey, setApiKey,
    showSettings, setShowSettings,
    saveKey,
    loading,
    hasKey: currentProvider?.hasKey ?? false,
  };
}
