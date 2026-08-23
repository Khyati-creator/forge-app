import React from 'react';
import { ExternalLink, FileText, Sparkles } from 'lucide-react';
import { YoutubeIcon } from './Icons';

/**
 * CitationChip
 * Interactive coordinate pill embedded directly within the flowing prose synthesis.
 * Clicking scrolls smoothly to the matching source card in SourceVault and triggers an amber glow.
 */
export default function CitationChip({ citation, sourceId, source, isActive, onClick }) {
  const isYoutube = source?.type === 'youtube' || citation?.toLowerCase().includes('youtube');
  const isPdf = source?.type === 'pdf' || citation?.toLowerCase().includes('pdf') || citation?.toLowerCase().includes('guide');

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        if (onClick) onClick(sourceId);
      }}
      title={source ? `Click to inspect: "${source.title}" (${source.coordinate})` : `Jump to source coordinate`}
      className={`inline-flex items-center gap-1.5 align-baseline mx-1 px-2.5 py-0.5 rounded-full text-xs font-mono font-medium transition-all duration-300 transform select-none cursor-pointer border ${
        isActive
          ? 'bg-amber-500/25 border-amber-400 text-amber-200 shadow-[0_0_12px_rgba(245,158,11,0.45)] ring-2 ring-amber-400/60 scale-105'
          : isYoutube
          ? 'bg-red-950/40 border-red-500/40 text-red-300 hover:bg-red-900/50 hover:border-red-400 hover:text-red-100 hover:shadow-[0_0_10px_rgba(239,68,68,0.3)] hover:scale-105'
          : isPdf
          ? 'bg-cyan-950/40 border-cyan-500/40 text-cyan-300 hover:bg-cyan-900/50 hover:border-cyan-400 hover:text-cyan-100 hover:shadow-[0_0_10px_rgba(6,182,212,0.3)] hover:scale-105'
          : 'bg-purple-950/40 border-purple-500/40 text-purple-300 hover:bg-purple-900/50 hover:border-purple-400 hover:text-purple-100 hover:scale-105'
      }`}
    >
      <span className="relative flex h-1.5 w-1.5">
        <span
          className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
            isActive ? 'bg-amber-400' : isYoutube ? 'bg-red-400' : 'bg-cyan-400'
          }`}
        />
        <span
          className={`relative inline-flex rounded-full h-1.5 w-1.5 ${
            isActive ? 'bg-amber-400' : isYoutube ? 'bg-red-400' : 'bg-cyan-400'
          }`}
        />
      </span>

      {isYoutube ? (
        <YoutubeIcon className="w-3 h-3 text-red-400 shrink-0" />
      ) : isPdf ? (
        <FileText className="w-3 h-3 text-cyan-400 shrink-0" />
      ) : (
        <Sparkles className="w-3 h-3 text-purple-400 shrink-0" />
      )}

      <span className="tracking-tight font-semibold">[{citation}]</span>
    </button>
  );
}
