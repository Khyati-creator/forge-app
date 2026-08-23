import React from 'react';
import {
  Database,
  CheckCircle2,
  XCircle,
  FileText,
  Plus,
  Search,
  Sparkles,
  Layers,
  Trash2,
  RotateCw,
  SlidersHorizontal
} from 'lucide-react';
import { YoutubeIcon } from './Icons';
import SourceCard from './SourceCard';
import { DOMAIN_PRESETS } from '../services/storageService';

/**
 * SourceVault (65% Left Canvas)
 * Knowledge vault managing multimodal evidence cards with deep fuzzy search,
 * filters, bulk actions, and preset packs.
 */
export default function SourceVault({
  sources,
  searchQuery,
  typeFilter,
  setTypeFilter,
  categoryFilter,
  setCategoryFilter,
  selectedOnly,
  setSelectedOnly,
  highlightedSourceId,
  onToggleSelect,
  onSelectAll,
  onDeselectAll,
  onInvertSelection,
  onDeleteSelected,
  onOpenPreview,
  onEditSource,
  onDeleteSource,
  cardRefs,
  onOpenNewSourceModal,
  activePreset,
  onLoadPreset
}) {
  // Categories extraction
  const categories = ['All', ...new Set(sources.map((s) => s.category))];

  // Deep search matching logic
  const trimmedSearch = searchQuery.toLowerCase().trim();

  const filteredSources = sources.filter((source) => {
    // 1. Search Query filter
    if (trimmedSearch) {
      const matchTitle = source.title?.toLowerCase().includes(trimmedSearch);
      const matchFile = source.fileName?.toLowerCase().includes(trimmedSearch);
      const matchSnippet = source.snippet?.toLowerCase().includes(trimmedSearch);
      const matchFullText = source.fullText?.toLowerCase().includes(trimmedSearch);
      const matchCoordinate = source.coordinate?.toLowerCase().includes(trimmedSearch);
      const matchCategory = source.category?.toLowerCase().includes(trimmedSearch);

      if (!matchTitle && !matchFile && !matchSnippet && !matchFullText && !matchCoordinate && !matchCategory) {
        return false;
      }
    }

    // 2. Type Filter
    if (typeFilter !== 'all' && source.type !== typeFilter) {
      return false;
    }

    // 3. Category Filter
    if (categoryFilter !== 'All' && source.category !== categoryFilter) {
      return false;
    }

    // 4. Selected Only Filter
    if (selectedOnly && !source.selected) {
      return false;
    }

    return true;
  });

  const selectedCount = sources.filter((s) => s.selected).length;

  return (
    <section className="flex flex-col h-full overflow-hidden bg-[#0A0C10]/60 backdrop-blur-md rounded-2xl border border-[#1A1E26] shadow-2xl">
      {/* Vault Header Bar */}
      <div className="p-4 sm:p-5 border-b border-[#1A1E26] bg-[#0E1017]/80 flex flex-col gap-3.5">
        {/* Title & Stats */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border border-cyan-500/30 text-cyan-400 shadow-[0_0_15px_rgba(0,240,255,0.15)]">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-white tracking-wide">Source Evidence Vault</h2>
                <span className="px-2 py-0.5 text-xs font-mono font-semibold rounded-full bg-cyan-950/80 text-cyan-300 border border-cyan-500/40">
                  {selectedCount} / {sources.length} Active
                </span>
              </div>
              <p className="text-xs text-gray-400 mt-0.5">
                Multimodal anchor pool: PDF research, clinical trials & timestamped video transcripts
              </p>
            </div>
          </div>

          {/* Quick Selection & Ingestion Actions */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={onSelectAll}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#161A23] hover:bg-[#202634] text-cyan-300 border border-cyan-500/30 transition-all"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
              <span>Select All</span>
            </button>
            <button
              type="button"
              onClick={onDeselectAll}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#161A23] hover:bg-[#202634] text-gray-400 hover:text-gray-200 border border-[#262D3D] transition-all"
            >
              <XCircle className="w-3.5 h-3.5" />
              <span>Deselect</span>
            </button>
            {onInvertSelection && (
              <button
                type="button"
                onClick={onInvertSelection}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#161A23] hover:bg-[#202634] text-gray-400 hover:text-purple-300 border border-[#262D3D] transition-all"
                title="Invert selection"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>Invert</span>
              </button>
            )}
            {selectedCount > 0 && onDeleteSelected && (
              <button
                type="button"
                onClick={onDeleteSelected}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-red-950/40 hover:bg-red-900/60 text-red-300 border border-red-500/30 transition-all"
                title="Delete selected sources"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete ({selectedCount})</span>
              </button>
            )}
            <button
              type="button"
              onClick={onOpenNewSourceModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black shadow-[0_0_15px_rgba(0,240,255,0.3)] transition-all transform hover:scale-[1.02]"
            >
              <Plus className="w-3.5 h-3.5 stroke-[3]" />
              <span>Add Source</span>
            </button>
          </div>
        </div>

        {/* Filter Pills Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-[#161A23]">
          {/* Media Type Filter */}
          <div className="flex items-center gap-1 bg-[#090B0F] p-1 rounded-xl border border-[#1F2430]">
            <button
              type="button"
              onClick={() => setTypeFilter('all')}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                typeFilter === 'all'
                  ? 'bg-cyan-500 text-black font-semibold shadow-[0_0_10px_rgba(0,240,255,0.4)]'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              All ({sources.length})
            </button>
            <button
              type="button"
              onClick={() => setTypeFilter('pdf')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                typeFilter === 'pdf'
                  ? 'bg-cyan-600 text-white font-semibold shadow-[0_0_10px_rgba(0,240,255,0.3)]'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <FileText className="w-3 h-3 text-cyan-400" />
              PDFs ({sources.filter((s) => s.type === 'pdf').length})
            </button>
            <button
              type="button"
              onClick={() => setTypeFilter('youtube')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                typeFilter === 'youtube'
                  ? 'bg-red-600 text-white font-semibold shadow-[0_0_10px_rgba(239,68,68,0.3)]'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <YoutubeIcon className="w-3 h-3 text-red-400" />
              YouTube ({sources.filter((s) => s.type === 'youtube').length})
            </button>
          </div>

          {/* Category Dropdown/Pills & Selected Toggle */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-1 overflow-x-auto custom-scrollbar">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                    categoryFilter === cat
                      ? 'bg-purple-900/60 text-purple-200 border border-purple-500/50 shadow-[0_0_8px_rgba(168,85,247,0.3)]'
                      : 'bg-[#12151C] text-gray-400 hover:text-gray-200 border border-[#202533]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setSelectedOnly(!selectedOnly)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all border ${
                selectedOnly
                  ? 'bg-amber-950/60 border-amber-500/60 text-amber-300 shadow-[0_0_10px_rgba(245,158,11,0.25)]'
                  : 'bg-[#12151C] border-[#202533] text-gray-400 hover:text-gray-200'
              }`}
            >
              Active Only
            </button>
          </div>
        </div>

        {/* Search Match Banner */}
        {trimmedSearch && (
          <div className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-amber-950/30 border border-amber-500/30 text-amber-200 text-xs">
            <div className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5 text-amber-400" />
              <span>
                Matching evidence for <strong className="text-amber-300">"{searchQuery}"</strong>: {filteredSources.length} sources found
              </span>
            </div>
            <span className="text-[11px] text-amber-400/80 font-mono">Matched terms highlighted</span>
          </div>
        )}
      </div>

      {/* Sources Card List (Scrollable) */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5 custom-scrollbar">
        {filteredSources.length > 0 ? (
          filteredSources.map((source) => (
            <SourceCard
              key={source.id}
              source={source}
              isHighlighted={highlightedSourceId === source.id}
              searchQuery={searchQuery}
              onToggleSelect={onToggleSelect}
              onOpenPreview={onOpenPreview}
              onEditSource={onEditSource}
              onDeleteSource={onDeleteSource}
              cardRef={(el) => {
                if (cardRefs.current) {
                  cardRefs.current[source.id] = el;
                }
              }}
            />
          ))
        ) : (
          <div className="flex flex-col items-center justify-center p-12 text-center border-2 border-dashed border-[#202634] rounded-2xl">
            <div className="p-4 rounded-full bg-[#12151D] border border-[#252C3D] text-gray-400 mb-3">
              <Search className="w-8 h-8 text-cyan-400/60" />
            </div>
            <h4 className="text-base font-semibold text-white">No evidence sources match criteria</h4>
            <p className="text-xs text-gray-400 max-w-sm mt-1">
              Adjust search filters, clear criteria, or add new multimodal documents and video transcripts to the vault.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
