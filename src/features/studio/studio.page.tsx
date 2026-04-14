"use client";

import {
  Clapperboard, Settings, Plus, X, Play,
  Merge, Video, Minus,
} from "lucide-react";
import { BADGE_CATEGORIES } from "@/domain/badge/badge.registry";
import { Loader } from "@/shared/ui/loader";
import { StatusDot } from "@/shared/ui/status-dot";
import { Dropdown } from "@/shared/ui/dropdown";
import { useToast, ToastContainer } from "@/shared/ui/toast";
import { useScenes } from "./hooks/use-scenes";
import { useProvider } from "./hooks/use-provider";
import { useGeneration } from "./hooks/use-generation";
import { useMerging } from "./hooks/use-merging";
import { usePreview } from "./hooks/use-preview";

export default function StudioPage() {
  const {
    scenes, completed,
    updateScene, setSceneCount, addScene, removeScene,
    toggleBadge, markGenerating, markError,
  } = useScenes(1);

  const {
    providers,
    provider, setProvider,
    model, setModel,
    models,
    apiKey, setApiKey,
    showSettings, setShowSettings,
    saveKey,
    hasKey,
  } = useProvider();

  const { isGenerating, handleGenerate } = useGeneration({
    scenes, provider, model, apiKey,
    updateScene, markGenerating, markError,
  });

  const { isMerging, mergedUrl, handleMerge } = useMerging(completed);

  const {
    selectedVideo, previewSrc, previewLabel,
    selectScene, selectMerged, clearPreview,
  } = usePreview(scenes, mergedUrl);

  const { toasts, show: showToast } = useToast();

  async function handleSaveKey() {
    const result = await saveKey();
    if (result === "saved") showToast("API key saved successfully", "success");
    else if (result === "empty") showToast("Enter an API key first", "warning");
    else showToast("Failed to save API key", "error");
  }

  return (
    <div className="flex h-full bg-bg-darker">
      {/* ─── Sidebar ─── */}
      <aside className="w-[280px] shrink-0 bg-bg-dark flex flex-col">
        {/* Brand */}
        <div className="h-14 px-4 flex items-center justify-between border-b border-border">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-accent/90 grid place-items-center">
              <Clapperboard size={15} className="text-white" />
            </div>
            <span className="text-[13px] font-semibold text-text tracking-tight">CineGen Studio</span>
          </div>
          <button
            onClick={() => setShowSettings(!showSettings)}
            className={`p-1.5 rounded-md transition-colors ${showSettings ? "bg-bg-light text-text" : "text-text-muted hover:text-text-dim hover:bg-bg-light"}`}
          >
            <Settings size={15} />
          </button>
        </div>

        {/* Settings drawer */}
        {showSettings && (
          <div className="px-4 py-4 border-b border-border bg-bg-darker/50 flex flex-col gap-4 animate-in">
            <div>
              <label className="text-[10px] font-medium uppercase tracking-[0.1em] text-text-muted mb-2 block">Provider</label>
              <Dropdown value={provider} onChange={setProvider} options={providers} />
            </div>
            <div>
              <label className="text-[10px] font-medium uppercase tracking-[0.1em] text-text-muted mb-2 block">API Key</label>
              <div className="flex gap-2">
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder={
                    provider === "google" ? "AIza..." :
                    provider === "wan" ? "sk-..." :
                    provider === "runway" ? "key_..." :
                    provider === "luma" ? "luma-..." :
                    "Optional for free tier"
                  }
                  className="flex-1 bg-bg border border-border rounded-lg px-3 py-2 text-xs text-text placeholder:text-text-muted focus:border-border-strong transition-colors"
                />
                <button onClick={handleSaveKey} className="px-3 py-2 rounded-lg text-xs font-medium bg-accent text-white hover:bg-accent-hover transition-colors shrink-0">
                  Save
                </button>
              </div>
              <p className="text-[10px] text-text-muted mt-1.5 leading-relaxed">
                {hasKey ? "✓ Key saved. Enter a new one to replace it." : "Saved to database. Falls back to server .env."}
              </p>
            </div>
            <div>
              <label className="text-[10px] font-medium uppercase tracking-[0.1em] text-text-muted mb-2 block">Number of Scenes</label>
              <div className="flex items-center gap-2">
                <div className="flex items-center bg-bg border border-border rounded-lg overflow-hidden">
                  <button onClick={() => { if (scenes.length > 1) setSceneCount(scenes.length - 1); }} className="w-8 h-8 grid place-items-center text-text-muted hover:text-text hover:bg-bg-light transition-colors">
                    <Minus size={12} strokeWidth={2.5} />
                  </button>
                  <span className="w-8 text-center text-sm font-semibold text-text tabular-nums">{scenes.length}</span>
                  <button onClick={() => { if (scenes.length < 20) setSceneCount(scenes.length + 1); }} className="w-8 h-8 grid place-items-center text-text-muted hover:text-text hover:bg-bg-light transition-colors">
                    <Plus size={12} strokeWidth={2.5} />
                  </button>
                </div>
              </div>
            </div>
            <div>
              <label className="text-[10px] font-medium uppercase tracking-[0.1em] text-text-muted mb-2 block">Model</label>
              <Dropdown value={model} onChange={setModel} options={models} />
            </div>
          </div>
        )}

        {/* Video gallery */}
        <div className="flex-1 overflow-y-auto p-3">
          <p className="text-[10px] font-medium uppercase tracking-[0.1em] text-text-muted mb-3 px-1">Gallery</p>
          {completed.length === 0 && !mergedUrl && (
            <div className="text-center py-10 px-4">
              <div className="w-10 h-10 rounded-full bg-bg-light mx-auto mb-3 grid place-items-center">
                <Video size={18} strokeWidth={1.5} className="text-text-muted" />
              </div>
              <p className="text-xs text-text-muted leading-relaxed">Videos will appear here<br />after generation.</p>
            </div>
          )}
          <div className="flex flex-col gap-2">
            {completed.map((scene) => (
              <button
                key={scene.id}
                onClick={() => selectScene(scene.id)}
                className={`group relative rounded-xl overflow-hidden transition-all ${
                  selectedVideo === scene.id ? "ring-2 ring-accent" : "ring-1 ring-border hover:ring-border-strong"
                }`}
              >
                <video src={scene.videoUrl!} className="w-full aspect-video object-cover" muted playsInline
                  onMouseEnter={(e) => (e.target as HTMLVideoElement).play()}
                  onMouseLeave={(e) => { const v = e.target as HTMLVideoElement; v.pause(); v.currentTime = 0; }}
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent h-10 flex items-end px-2.5 pb-1.5">
                  <span className="text-[11px] font-medium text-white/90">{scene.name}</span>
                </div>
                <div className="absolute inset-0 grid place-items-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/20">
                  <div className="w-9 h-9 rounded-full bg-white/15 backdrop-blur-sm grid place-items-center">
                    <Play size={12} fill="white" className="text-white ml-0.5" />
                  </div>
                </div>
              </button>
            ))}
            {mergedUrl && (
              <button
                onClick={selectMerged}
                className={`group relative rounded-xl overflow-hidden transition-all ${
                  selectedVideo === "merged" ? "ring-2 ring-accent" : "ring-1 ring-border hover:ring-border-strong"
                }`}
              >
                <video src={mergedUrl} className="w-full aspect-video object-cover" muted playsInline
                  onMouseEnter={(e) => (e.target as HTMLVideoElement).play()}
                  onMouseLeave={(e) => { const v = e.target as HTMLVideoElement; v.pause(); v.currentTime = 0; }}
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent h-10 flex items-end px-2.5 pb-1.5">
                  <span className="text-[11px] font-bold text-accent">FINAL CUT</span>
                </div>
              </button>
            )}
          </div>
        </div>

        {/* Bottom actions */}
        <div className="p-3 flex flex-col gap-2 border-t border-border">
          {completed.length >= 2 && (
            <button
              onClick={() => handleMerge(selectMerged)}
              disabled={isMerging}
              className="w-full py-2.5 rounded-xl text-xs font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-40 bg-bg border border-border hover:bg-bg-light text-text-dim"
            >
              {isMerging ? <Loader /> : <Merge size={14} />}
              {isMerging ? "Merging..." : `Merge ${completed.length} Scenes`}
            </button>
          )}
          <button
            onClick={handleGenerate}
            disabled={isGenerating || scenes.every((s) => !s.prompt.trim())}
            className="w-full py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2.5 transition-all disabled:opacity-30 disabled:cursor-not-allowed bg-accent hover:bg-accent-hover text-white shadow-lg shadow-accent/10"
          >
            {isGenerating ? (
              <><Loader size="md" /> Generating...</>
            ) : (
              <><Clapperboard size={15} /> Generate</>
            )}
          </button>
        </div>
      </aside>

      {/* ─── Main editor ─── */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-14 px-6 flex items-center justify-between border-b border-border shrink-0">
          <div className="flex items-center gap-3">
            <h2 className="text-sm font-semibold text-text">Scenes</h2>
            <span className="text-xs text-text-muted bg-bg-light px-2 py-0.5 rounded-md font-medium">{scenes.length}</span>
          </div>
          <button onClick={addScene} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-text-dim hover:text-text hover:bg-bg-light transition-colors">
            <Plus size={14} /> Add
          </button>
        </header>

        <div className="flex-1 overflow-y-auto">
          <div className="max-w-3xl mx-auto py-6 px-6 flex flex-col gap-3">
            {scenes.map((scene, idx) => (
              <div
                key={scene.id}
                className={`rounded-2xl transition-all ${
                  scene.status === "generating" ? "bg-amber-500/5 ring-1 ring-amber-500/20" :
                  scene.status === "done" ? "bg-emerald-500/5 ring-1 ring-emerald-500/15" :
                  scene.status === "error" || scene.status === "filtered" ? "bg-red-500/5 ring-1 ring-red-500/15" :
                  "bg-bg ring-1 ring-border hover:ring-border-strong"
                }`}
              >
                <div className="flex items-center justify-between px-4 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <span className="text-[11px] font-bold text-text-muted tabular-nums">{String(idx + 1).padStart(2, "0")}</span>
                    <input
                      value={scene.name}
                      onChange={(e) => updateScene(scene.id, { name: e.target.value })}
                      className="bg-transparent text-sm font-medium text-text border-none p-0"
                      spellCheck={false}
                    />
                  </div>
                  <div className="flex items-center gap-2.5">
                    <StatusDot status={scene.status} />
                    {scenes.length > 1 && (
                      <button onClick={() => removeScene(scene.id)} className="text-text-muted hover:text-red-400 transition-colors">
                        <X size={13} />
                      </button>
                    )}
                  </div>
                </div>
                <textarea
                  value={scene.prompt}
                  onChange={(e) => updateScene(scene.id, { prompt: e.target.value })}
                  placeholder={`Scene ${idx + 1} — camera, lens, lighting, performance, color...`}
                  rows={4}
                  className="w-full bg-transparent px-4 pb-3 text-[13px] leading-[1.7] text-text-dim placeholder:text-text-muted/60 resize-none"
                  disabled={isGenerating}
                />
                <div className="px-4 pb-3 flex flex-col gap-2 border-t border-border/50 pt-2.5">
                  {BADGE_CATEGORIES.map((cat) => (
                    <div key={cat.name} className="flex items-start gap-2">
                      <span className="text-[9px] font-semibold uppercase tracking-[0.1em] text-text-muted pt-[5px] w-14 shrink-0">{cat.name}</span>
                      <div className="flex flex-wrap gap-1">
                        {cat.badges.map((badge) => {
                          const active = scene.activeBadges.includes(badge.label);
                          return (
                            <button
                              key={badge.label}
                              onClick={() => toggleBadge(scene.id, badge, cat)}
                              disabled={isGenerating}
                              className={`px-2 py-0.5 rounded-md text-[10px] font-medium transition-all ${
                                active
                                  ? "bg-accent/15 text-accent border border-accent/30"
                                  : "bg-bg-light/40 text-text-muted border border-transparent hover:border-border hover:text-text-dim"
                              }`}
                            >
                              {badge.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
                {scene.error && (
                  <div className="px-4 pb-3">
                    <p className="text-[11px] text-red-400/90 bg-red-400/10 rounded-lg px-3 py-2 leading-relaxed">{scene.error}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* ─── Preview panel ─── */}
      {selectedVideo && previewSrc && (
        <aside className="w-[320px] shrink-0 bg-bg-dark border-l border-border flex flex-col animate-in">
          <div className="h-14 px-4 flex items-center justify-between border-b border-border shrink-0">
            <span className="text-sm font-semibold text-text">{previewLabel}</span>
            <button onClick={clearPreview} className="text-text-muted hover:text-text transition-colors">
              <X size={15} />
            </button>
          </div>
          <div className="flex-1 grid place-items-center bg-black p-4">
            <video key={previewSrc} src={previewSrc} controls autoPlay loop className="max-h-full max-w-full rounded-lg" />
          </div>
          <div className="p-3 border-t border-border">
            <a
              href={previewSrc}
              download={selectedVideo === "merged" ? "final-cut.mp4" : `${previewLabel}.mp4`}
              className="w-full py-2.5 rounded-xl text-xs font-medium text-center block bg-bg border border-border hover:bg-bg-light transition-colors text-text-dim"
            >
              Download MP4
            </a>
          </div>
        </aside>
      )}
      <ToastContainer toasts={toasts} />
    </div>
  );
}
