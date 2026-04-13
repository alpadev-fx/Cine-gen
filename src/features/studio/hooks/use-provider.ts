"use client";

import { useState } from "react";
import { getDefaultModel } from "@/domain/provider/provider.model";

const STORAGE_KEY = "cinegen_api_key";

function loadSavedKey(): string {
  if (typeof window === "undefined") return "";
  try {
    return localStorage.getItem(STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

export function useProvider() {
  const [provider, setProviderState] = useState("google");
  const [model, setModel] = useState(getDefaultModel("google"));
  const [apiKey, setApiKey] = useState(loadSavedKey);
  const [showSettings, setShowSettings] = useState(true);

  function setProvider(p: string) {
    setProviderState(p);
    setModel(getDefaultModel(p));
  }

  function saveKey() {
    try {
      localStorage.setItem(STORAGE_KEY, apiKey);
    } catch {
      // localStorage quota exceeded — silently continue
    }
    setShowSettings(false);
  }

  return {
    provider, setProvider,
    model, setModel,
    apiKey, setApiKey,
    showSettings, setShowSettings,
    saveKey,
  };
}
