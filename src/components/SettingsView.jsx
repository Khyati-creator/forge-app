import React, { useState } from 'react';
import {
  Settings,
  Cpu,
  Key,
  Sliders,
  Database,
  Download,
  Upload,
  RotateCcw,
  Check,
  AlertTriangle,
  Sparkles,
  Zap,
  Save,
  CheckCircle2,
  Trash2
} from 'lucide-react';
import {
  saveSettings,
  exportWorkspaceJSON,
  importWorkspaceJSON,
  DOMAIN_PRESETS
} from '../services/storageService';

/**
 * SettingsView
 * Full Engine Configuration & AI Provider Setup
 */
export default function SettingsView({
  settings,
  onUpdateSettings,
  sources,
  synthesisLines,
  onRestoreWorkspace,
  onResetWorkspace,
  onClearAllSources
}) {
  const [formSettings, setFormSettings] = useState({ ...settings });
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [importError, setImportError] = useState('');
  const [importSuccess, setImportSuccess] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    onUpdateSettings(formSettings);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleExportWorkspace = () => {
    const jsonStr = exportWorkspaceJSON(sources, synthesisLines, formSettings);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `forge-workspace-backup-${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = importWorkspaceJSON(event.target.result);
        onRestoreWorkspace(imported.sources, imported.synthesisLines);
        setImportSuccess(true);
        setImportError('');
        setTimeout(() => setImportSuccess(false), 3000);
      } catch (err) {
        setImportError(err.message || 'Failed to parse workspace JSON.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="h-full bg-[#0C0E15]/85 border border-[#202738] rounded-2xl p-6 sm:p-8 flex flex-col backdrop-blur-xl overflow-y-auto custom-scrollbar shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between pb-6 mb-6 border-b border-[#1C2230]">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-cyan-950/60 border border-cyan-500/40 text-cyan-400 shadow-[0_0_15px_rgba(0,240,255,0.2)]">
            <Settings className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Engine Configuration & AI Setup</h3>
            <p className="text-xs text-gray-400">
              Configure synthesis providers, AI API keys, coordinate behavior, and backup storage
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black shadow-[0_0_15px_rgba(0,240,255,0.3)] transition-all transform hover:scale-[1.02]"
        >
          {savedSuccess ? <Check className="w-4 h-4 stroke-[3]" /> : <Save className="w-4 h-4" />}
          <span>{savedSuccess ? 'Settings Saved!' : 'Save Settings'}</span>
        </button>
      </div>

      <form onSubmit={handleSave} className="space-y-8 max-w-3xl">
        {/* Section 1: AI Provider Settings */}
        <div className="p-5 rounded-2xl bg-[#10131D] border border-[#202738] space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-cyan-400" />
              <h4 className="text-sm font-bold text-white">Synthesis Engine Provider</h4>
            </div>
            <span className="text-xs font-mono text-cyan-300 bg-cyan-950 px-2.5 py-0.5 rounded-full border border-cyan-500/40">
              Active: {formSettings.provider.toUpperCase()}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => setFormSettings({ ...formSettings, provider: 'builtin' })}
              className={`p-3 rounded-xl border text-left transition-all ${
                formSettings.provider === 'builtin'
                  ? 'bg-cyan-950/60 border-cyan-400 text-white shadow-[0_0_15px_rgba(0,240,255,0.2)]'
                  : 'bg-[#141822] border-[#222838] text-gray-400 hover:text-white'
              }`}
            >
              <div className="text-xs font-bold text-cyan-300">Built-in Engine</div>
              <div className="text-[11px] text-gray-400 mt-1">Zero-setup offline neural synthesis</div>
            </button>

            <button
              type="button"
              onClick={() => setFormSettings({ ...formSettings, provider: 'gemini' })}
              className={`p-3 rounded-xl border text-left transition-all ${
                formSettings.provider === 'gemini'
                  ? 'bg-purple-950/60 border-purple-400 text-white shadow-[0_0_15px_rgba(168,85,247,0.2)]'
                  : 'bg-[#141822] border-[#222838] text-gray-400 hover:text-white'
              }`}
            >
              <div className="text-xs font-bold text-purple-300">Google Gemini API</div>
              <div className="text-[11px] text-gray-400 mt-1">Gemini 2.5 Flash / 1.5 Pro synthesis</div>
            </button>

            <button
              type="button"
              onClick={() => setFormSettings({ ...formSettings, provider: 'openai' })}
              className={`p-3 rounded-xl border text-left transition-all ${
                formSettings.provider === 'openai'
                  ? 'bg-emerald-950/60 border-emerald-400 text-white shadow-[0_0_15px_rgba(16,185,129,0.2)]'
                  : 'bg-[#141822] border-[#222838] text-gray-400 hover:text-white'
              }`}
            >
              <div className="text-xs font-bold text-emerald-300">OpenAI API</div>
              <div className="text-[11px] text-gray-400 mt-1">GPT-4o multimodal engine</div>
            </button>
          </div>

          {/* Gemini API Key Configuration */}
          {formSettings.provider === 'gemini' && (
            <div className="p-4 rounded-xl bg-[#141824] border border-purple-500/30 space-y-3 animate-fadeIn">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-300 flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5 text-purple-400" />
                  Google Gemini API Key
                </label>
                <input
                  type="password"
                  value={formSettings.geminiApiKey}
                  onChange={(e) => setFormSettings({ ...formSettings, geminiApiKey: e.target.value })}
                  placeholder="AIzaSy..."
                  className="w-full bg-[#0C0E14] border border-[#2B354C] focus:border-purple-400 rounded-xl px-3.5 py-2 text-xs text-white font-mono focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-300">Gemini Model</label>
                <select
                  value={formSettings.geminiModel}
                  onChange={(e) => setFormSettings({ ...formSettings, geminiModel: e.target.value })}
                  className="w-full bg-[#0C0E14] border border-[#2B354C] focus:border-purple-400 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                >
                  <option value="gemini-2.5-flash">Gemini 2.5 Flash (Recommended - Fastest & High Quality)</option>
                  <option value="gemini-1.5-flash">Gemini 1.5 Flash</option>
                  <option value="gemini-1.5-pro">Gemini 1.5 Pro (Deepest Synthesis)</option>
                </select>
              </div>
            </div>
          )}

          {/* OpenAI API Key Configuration */}
          {formSettings.provider === 'openai' && (
            <div className="p-4 rounded-xl bg-[#141824] border border-emerald-500/30 space-y-3 animate-fadeIn">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-300 flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5 text-emerald-400" />
                  OpenAI API Key
                </label>
                <input
                  type="password"
                  value={formSettings.openaiApiKey}
                  onChange={(e) => setFormSettings({ ...formSettings, openaiApiKey: e.target.value })}
                  placeholder="sk-..."
                  className="w-full bg-[#0C0E14] border border-[#2B354C] focus:border-emerald-400 rounded-xl px-3.5 py-2 text-xs text-white font-mono focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-300">OpenAI Model</label>
                <select
                  value={formSettings.openaiModel}
                  onChange={(e) => setFormSettings({ ...formSettings, openaiModel: e.target.value })}
                  className="w-full bg-[#0C0E14] border border-[#2B354C] focus:border-emerald-400 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                >
                  <option value="gpt-4o">GPT-4o (Omni Reasoning)</option>
                  <option value="gpt-4o-mini">GPT-4o Mini (Fast)</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Section 2: Synthesis Defaults & Style */}
        <div className="p-5 rounded-2xl bg-[#10131D] border border-[#202738] space-y-4">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-purple-400" />
            <h4 className="text-sm font-bold text-white">Synthesis Tone & Interaction Defaults</h4>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-300">Default Narrative Tone</label>
              <select
                value={formSettings.synthesisTone}
                onChange={(e) => setFormSettings({ ...formSettings, synthesisTone: e.target.value })}
                className="w-full bg-[#141822] border border-[#242B3B] focus:border-cyan-400 rounded-xl px-3 py-2 text-xs text-white"
              >
                <option value="executive">Executive Brief (High-level & Strategic)</option>
                <option value="academic">Academic Literature Review (Rigorous & Mechanistic)</option>
                <option value="strategic">Strategic Action Plan (Operational Protocols)</option>
                <option value="concise">Concise Bulleted Summary</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-300">Highlight Flash Duration</label>
              <select
                value={formSettings.highlightDurationMs}
                onChange={(e) =>
                  setFormSettings({ ...formSettings, highlightDurationMs: parseInt(e.target.value, 10) })
                }
                className="w-full bg-[#141822] border border-[#242B3B] focus:border-cyan-400 rounded-xl px-3 py-2 text-xs text-white"
              >
                <option value={2000}>2.0 Seconds</option>
                <option value={3500}>3.5 Seconds (Default)</option>
                <option value={5000}>5.0 Seconds (Extended)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 3: Data Management & Backup */}
        <div className="p-5 rounded-2xl bg-[#10131D] border border-[#202738] space-y-4">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-amber-400" />
            <h4 className="text-sm font-bold text-white">Workspace Data Management</h4>
          </div>

          <p className="text-xs text-gray-400">
            Export all sources and active synthesis to a JSON file or restore from a previous backup.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleExportWorkspace}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-[#161B26] hover:bg-[#22293A] text-cyan-300 border border-cyan-500/30 transition-all"
            >
              <Download className="w-4 h-4" />
              <span>Export Workspace JSON</span>
            </button>

            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-[#161B26] hover:bg-[#22293A] text-purple-300 border border-purple-500/30 cursor-pointer transition-all">
              <Upload className="w-4 h-4" />
              <span>Import Workspace JSON</span>
              <input
                type="file"
                accept=".json"
                onChange={handleImportFile}
                className="hidden"
              />
            </label>

            <button
              type="button"
              onClick={onResetWorkspace}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-[#161B26] hover:bg-amber-950/60 text-amber-300 border border-amber-500/30 transition-all"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset to Sample Data</span>
            </button>

            <button
              type="button"
              onClick={onClearAllSources}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-[#161B26] hover:bg-red-950/60 text-red-300 border border-red-500/30 transition-all"
            >
              <Trash2 className="w-4 h-4" />
              <span>Clear All Sources</span>
            </button>
          </div>

          {importSuccess && (
            <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>Workspace successfully restored from file!</span>
            </div>
          )}

          {importError && (
            <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/40 text-red-300 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              <span>{importError}</span>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}
