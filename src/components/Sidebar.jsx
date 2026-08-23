import React from 'react';
import {
  Sparkles,
  Database,
  Network,
  BarChart3,
  Settings,
  Plus,
  ShieldCheck,
  Zap,
  FolderOpen
} from 'lucide-react';
import { DOMAIN_PRESETS } from '../services/storageService';

/**
 * Sidebar Component
 * Left navigation panel with workspace tabs, active preset switcher,
 * and "+ New Source" button.
 */
export default function Sidebar({
  activeTab,
  setActiveTab,
  onOpenNewSourceModal,
  sourcesCount,
  selectedCount,
  activePreset,
  onLoadPreset
}) {
  const navItems = [
    { id: 'studio', label: 'Synthesis Studio', icon: Sparkles, badge: 'Live' },
    { id: 'vault', label: 'Evidence Vault', icon: Database, count: sourcesCount },
    { id: 'graph', label: 'Coordinate Graph', icon: Network },
    { id: 'analytics', label: 'Cross-Modal Metrics', icon: BarChart3 },
    { id: 'settings', label: 'Engine Settings', icon: Settings }
  ];

  const currentPresetName = DOMAIN_PRESETS[activePreset]?.name || 'Custom Workspace';

  return (
    <aside className="w-64 bg-[#0A0C11]/90 backdrop-blur-xl border-r border-[#1B202D] flex flex-col justify-between p-4 hidden md:flex shrink-0">
      {/* Top Section */}
      <div className="space-y-5">
        {/* "+ New Source" Button */}
        <button
          type="button"
          onClick={onOpenNewSourceModal}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-bold uppercase tracking-wider bg-gradient-to-r from-cyan-500 via-blue-600 to-purple-600 hover:from-cyan-400 hover:via-blue-500 hover:to-purple-500 text-white shadow-[0_0_20px_rgba(0,240,255,0.35)] transition-all transform hover:scale-[1.02] active:scale-[0.98]"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>New Source</span>
        </button>

        {/* Navigation Items */}
        <nav className="space-y-1">
          <div className="px-3 pb-2 text-[10px] font-mono font-semibold uppercase tracking-wider text-gray-400">
            Workspace
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-950/60 to-purple-950/50 text-cyan-200 border border-cyan-500/40 shadow-[0_0_15px_rgba(0,240,255,0.15)] font-semibold'
                    : 'text-gray-400 hover:text-white hover:bg-[#131620] border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-gray-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                    {item.badge}
                  </span>
                )}
                {item.count !== undefined && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-[#161B26] text-gray-400 border border-[#232B3E]">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Domain Presets Quick Switcher */}
        <div className="p-3.5 rounded-xl bg-[#0E1118] border border-[#1E2433] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-gray-300 flex items-center gap-1.5">
              <FolderOpen className="w-3.5 h-3.5 text-purple-400" />
              Domain Knowledge Pack
            </span>
          </div>
          <select
            value={activePreset || 'custom'}
            onChange={(e) => {
              if (onLoadPreset && e.target.value !== 'custom') {
                onLoadPreset(e.target.value);
              }
            }}
            className="w-full bg-[#141822] border border-[#252E40] text-xs text-cyan-300 font-medium rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-cyan-400"
          >
            {Object.values(DOMAIN_PRESETS).map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
            <option value="custom">Custom Workspace</option>
          </select>
        </div>

        {/* Verification Engine Progress Widget */}
        <div className="p-3.5 rounded-xl bg-[#0E1118] border border-[#1E2433] space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-gray-300 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Verification Engine
            </span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
          </div>
          <div className="text-[11px] text-gray-400 leading-snug">
            Deterministic grounding active across <strong>{selectedCount}</strong> / {sourcesCount} anchors.
          </div>
          <div className="w-full bg-[#171B26] rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-gradient-to-r from-cyan-400 to-purple-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.round((selectedCount / (sourcesCount || 1)) * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Footer Status */}
      <div className="pt-4 border-t border-[#181D29] space-y-1.5">
        <div className="flex items-center justify-between text-[11px] font-mono text-gray-400">
          <span>Engine Telemetry</span>
          <span className="text-cyan-400 flex items-center gap-1">
            <Zap className="w-3 h-3" /> Live Synced
          </span>
        </div>
        <div className="text-[10px] text-gray-500 leading-tight">
          Forge Multimodal Architecture &bull; v2.0
        </div>
      </div>
    </aside>
  );
}
