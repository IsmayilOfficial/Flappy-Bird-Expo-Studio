import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, Trash2 } from 'lucide-react';
import {
  PHYSICS_PRESETS,
  PhysicsConfig,
  PresetId,
  RunRecord,
} from '../types/game';
import { generateExpoFiles } from '../utils/expoSource';

export type StudioTab = 'code' | 'physics' | 'runs';

interface StudioPanelProps {
  activeTab: StudioTab;
  onTabChange: (tab: StudioTab) => void;
  physics: PhysicsConfig;
  onPhysicsChange: (next: PhysicsConfig) => void;
  onSelectPreset: (presetId: PresetId) => void;
  showHitbox: boolean;
  onToggleHitbox: () => void;
  runs: RunRecord[];
  bestScore: number;
  onClearRuns: () => void;
  onDownloadZip: () => void;
}

export const StudioPanel: React.FC<StudioPanelProps> = ({
  activeTab,
  onTabChange,
  physics,
  onPhysicsChange,
  onSelectPreset,
  showHitbox,
  onToggleHitbox,
  runs,
  bestScore,
  onClearRuns,
  onDownloadZip,
}) => {
  const expoFiles = useMemo(() => generateExpoFiles(physics), [physics]);
  const [selectedFilePath, setSelectedFilePath] = useState<string>('App.js');
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  const activeFile =
    expoFiles.find((f) => f.path === selectedFilePath) ?? expoFiles[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopiedPath(activeFile.path);
      window.setTimeout(() => setCopiedPath(null), 1800);
    } catch {
      // Fallback textarea copy if clipboard API is unavailable
      const el = document.createElement('textarea');
      el.value = activeFile.content;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopiedPath(activeFile.path);
      window.setTimeout(() => setCopiedPath(null), 1800);
    }
  };

  const averageScore =
    runs.length > 0
      ? (runs.reduce((acc, r) => acc + r.score, 0) / runs.length).toFixed(1)
      : '0.0';

  return (
    <section
      aria-label="React Native and Expo studio workspace"
      className="flex h-full flex-col rounded-2xl border border-slate-800 bg-slate-900/90"
    >
      {/* Segmented Control Tabs */}
      <div className="flex items-center justify-between gap-4 border-b border-slate-800 px-5 py-3.5">
        <div
          role="tablist"
          aria-label="Studio sections"
          className="flex items-center gap-1 rounded-lg bg-slate-950/70 p-1"
        >
          {(
            [
              { id: 'code', label: 'Expo Source' },
              { id: 'physics', label: 'Physics Lab' },
              { id: 'runs', label: 'Run History' },
            ] as const
          ).map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onTabChange(tab.id)}
                className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 ${
                  isActive
                    ? 'bg-slate-800 text-amber-400'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400">
          <span>Expo SDK 52</span>
          <span aria-hidden="true">·</span>
          <span>React Native</span>
        </div>
      </div>

      {/* Tab Content */}
      <div className="flex-1 p-5">
        {activeTab === 'code' && (
          <div className="flex h-full flex-col">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-100">
                  React Native &amp; Expo Project Files
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  Structured after kubowania/flappy-birds-react-native and synced live with your Physics Lab settings.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-700 whitespace-nowrap shrink-0"
                >
                  {copiedPath === activeFile.path ? (
                    <>
                      <Check size={14} className="text-emerald-400" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy size={14} />
                      <span>Copy File</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={onDownloadZip}
                  className="flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-bold text-slate-950 transition-colors hover:bg-amber-400 whitespace-nowrap shrink-0"
                >
                  <Download size={14} />
                  <span>Download Zip</span>
                </button>
              </div>
            </div>

            {/* File Selector */}
            <div className="mt-4 flex flex-wrap gap-1.5 border-b border-slate-800 pb-3">
              {expoFiles.map((file) => {
                const selected = file.path === activeFile.path;
                return (
                  <button
                    key={file.path}
                    type="button"
                    onClick={() => setSelectedFilePath(file.path)}
                    className={`rounded-md px-2.5 py-1.5 font-mono text-xs transition-colors whitespace-nowrap shrink-0 ${
                      selected
                        ? 'bg-slate-800 text-amber-400'
                        : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                    }`}
                  >
                    {file.path}
                  </button>
                );
              })}
            </div>

            {/* Code Block */}
            <div className="mt-3 flex-1 overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
              <div className="flex items-center justify-between border-b border-slate-800/80 px-4 py-2 text-xs text-slate-400">
                <span className="font-mono text-slate-300">{activeFile.path}</span>
                <span>{activeFile.content.split('\n').length} lines</span>
              </div>
              <pre className="max-h-[420px] overflow-auto p-4 font-mono text-xs leading-relaxed text-slate-200">
                <code>{activeFile.content}</code>
              </pre>
            </div>

            {/* Expo CLI Quickstart */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-3.5 text-xs text-slate-400">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium text-slate-300">Run locally:</span>
                <code className="rounded bg-slate-950 px-2 py-1 font-mono text-slate-200">
                  npm install &amp;&amp; npx expo start
                </code>
              </div>
              <span>Open in Expo Go on iOS or Android</span>
            </div>
          </div>
        )}

        {activeTab === 'physics' && (
          <div className="flex flex-col gap-6">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-100">
                Physics &amp; Difficulty Tuning
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Adjust arcade physics in real time. Values update both the stage and exported Expo code.
              </p>
            </div>

            {/* Presets */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {(Object.keys(PHYSICS_PRESETS) as PresetId[]).map((id) => {
                const preset = PHYSICS_PRESETS[id];
                const selected = physics.presetId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onSelectPreset(id)}
                    className={`rounded-xl border p-3.5 text-left transition-colors ${
                      selected
                        ? 'border-amber-500/70 bg-slate-800 text-white'
                        : 'border-slate-800 bg-slate-950/50 text-slate-300 hover:border-slate-700 hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="text-sm font-semibold">{preset.name}</div>
                    <div className="mt-1 text-xs leading-snug text-slate-400">
                      {preset.description}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Sliders */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <SliderField
                label="Gravity"
                value={physics.gravity}
                min={0.22}
                max={0.8}
                step={0.02}
                unit="px/f²"
                onChange={(v) => onPhysicsChange({ ...physics, gravity: v })}
              />
              <SliderField
                label="Jump Impulse"
                value={physics.jumpVelocity}
                min={5.5}
                max={11.5}
                step={0.2}
                unit="px/f"
                onChange={(v) => onPhysicsChange({ ...physics, jumpVelocity: v })}
              />
              <SliderField
                label="Pipe Scroll Speed"
                value={physics.pipeSpeed}
                min={1.8}
                max={5.0}
                step={0.1}
                unit="px/f"
                onChange={(v) => onPhysicsChange({ ...physics, pipeSpeed: v })}
              />
              <SliderField
                label="Pipe Gap Height"
                value={physics.pipeGap}
                min={124}
                max={240}
                step={4}
                unit="px"
                onChange={(v) => onPhysicsChange({ ...physics, pipeGap: v })}
              />
              <SliderField
                label="Pipe Width"
                value={physics.pipeWidth}
                min={48}
                max={84}
                step={2}
                unit="px"
                onChange={(v) => onPhysicsChange({ ...physics, pipeWidth: v })}
              />
              <SliderField
                label="Hitbox Forgiveness"
                value={physics.hitboxForgiveness}
                min={0}
                max={10}
                step={1}
                unit="px"
                onChange={(v) =>
                  onPhysicsChange({ ...physics, hitboxForgiveness: v })
                }
              />
            </div>

            {/* Utility Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
              <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-300">
                <input
                  type="checkbox"
                  checked={showHitbox}
                  onChange={onToggleHitbox}
                  className="h-4 w-4 rounded border-slate-600 bg-slate-800 accent-amber-500"
                />
                <span>Show collision hitboxes on stage</span>
              </label>

              <button
                type="button"
                onClick={() => onSelectPreset(physics.presetId)}
                className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-700 whitespace-nowrap"
              >
                <RotateCcw size={13} />
                <span>Reset Current Preset</span>
              </button>
            </div>
          </div>
        )}

        {activeTab === 'runs' && (
          <div className="flex h-full flex-col">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-100">
                  Local Run History
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  Saved in your browser storage across sessions.
                </p>
              </div>
              {runs.length > 0 && (
                <button
                  type="button"
                  onClick={onClearRuns}
                  className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-700 whitespace-nowrap"
                >
                  <Trash2 size={13} />
                  <span>Clear Log</span>
                </button>
              )}
            </div>

            {/* Summary Strip */}
            <div className="mt-4 grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
                <div className="text-xs text-slate-400">Best Score</div>
                <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-amber-400">
                  {bestScore}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
                <div className="text-xs text-slate-400">Total Runs</div>
                <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-100">
                  {runs.length}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
                <div className="text-xs text-slate-400">Average</div>
                <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-100">
                  {averageScore}
                </div>
              </div>
            </div>

            {/* Table or Empty State */}
            {runs.length === 0 ? (
              <div className="mt-6 flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 px-6 py-12 text-center">
                <p className="text-sm font-medium text-slate-300">
                  No completed runs yet
                </p>
                <p className="mt-1 max-w-xs text-xs text-slate-400">
                  Press Start Game or hit Spacebar on the left stage to record your first run.
                </p>
              </div>
            ) : (
              <div className="mt-4 flex-1 overflow-auto rounded-xl border border-slate-800 bg-slate-950/50">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-800 text-slate-400">
                    <tr>
                      <th className="px-4 py-2.5 font-medium">Run</th>
                      <th className="px-4 py-2.5 font-medium">Score</th>
                      <th className="px-4 py-2.5 font-medium">Mode</th>
                      <th className="px-4 py-2.5 font-medium">Flight</th>
                      <th className="px-4 py-2.5 font-medium text-right">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 text-slate-200">
                    {runs.map((run, index) => (
                      <tr key={run.id} className="hover:bg-slate-800/30">
                        <td className="px-4 py-2.5 font-mono tabular-nums text-slate-400">
                          #{runs.length - index}
                        </td>
                        <td className="px-4 py-2.5 font-mono font-semibold tabular-nums text-white">
                          {run.score}
                        </td>
                        <td className="px-4 py-2.5 text-slate-300">
                          {run.presetLabel}
                        </td>
                        <td className="px-4 py-2.5 font-mono tabular-nums text-slate-400">
                          {run.durationSec}s
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono tabular-nums text-slate-400">
                          {new Date(run.timestamp).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

interface SliderFieldProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (value: number) => void;
}

const SliderField: React.FC<SliderFieldProps> = ({
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
}) => {
  return (
    <label className="block rounded-xl border border-slate-800 bg-slate-950/50 p-3.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-slate-200">{label}</span>
        <span className="font-mono tabular-nums text-amber-400">
          {Number.isInteger(step) ? value : value.toFixed(2)} {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="mt-3 h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 accent-amber-500"
      />
    </label>
  );
};
