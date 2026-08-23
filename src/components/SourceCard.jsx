import React, { useState } from 'react';
import {
  FileText,
  ExternalLink,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  BookOpen,
  Copy,
  CheckCheck,
  Play,
  Edit2,
  Trash2,
  Eye,
  Layers
} from 'lucide-react';
import { YoutubeIcon } from './Icons';
import { extractYouTubeId, getYouTubeThumbnail } from '../services/youtubeService';

/**
 * Helper to highlight search matches safely
 */
function HighlightedText({ text, query }) {
  if (!query || !query.trim() || !text) return <span>{text}</span>;

  const trimmedQuery = query.trim();
  const escapedQuery = trimmedQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escapedQuery})`, 'gi');
  const parts = text.split(regex);

  return (
    <span>
      {parts.map((part, i) =>
        regex.test(part) ? (
          <mark
            key={i}
            className="bg-amber-500/25 text-amber-300 font-semibold px-1 py-0.5 rounded border border-amber-500/50 shadow-[0_0_8px_rgba(245,158,11,0.3)] inline"
          >
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </span>
  );
}

/**
 * SourceCard
 * Glassmorphic evidence card with direct external link, in-app media preview,
 * edit/delete actions, search term highlighting, and glowing amber coordinate highlight.
 */
export default function SourceCard({
  source,
  isHighlighted,
  searchQuery,
  onToggleSelect,
  onOpenPreview,
  onEditSource,
  onDeleteSource,
  cardRef
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const isYoutube = source.type === 'youtube';
  const isPdf = source.type === 'pdf';
  const videoId = isYoutube ? extractYouTubeId(source.url) : null;
  const thumbnail = isYoutube && videoId ? getYouTubeThumbnail(videoId) : null;

  const handleCopySnippet = (e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(source.snippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      ref={cardRef}
      id={`source-${source.id}`}
      className={`relative group rounded-xl transition-all duration-300 backdrop-blur-xl ${
        source.selected
          ? 'bg-gradient-to-b from-[#161922]/95 to-[#12141A]/95 border-[#2E3544]'
          : 'bg-[#12141A]/70 border-[#20242D] opacity-75 hover:opacity-100'
      } ${
        isHighlighted
          ? 'ring-2 ring-amber-400 shadow-[0_0_35px_rgba(245,158,11,0.4)] border-amber-400/80 scale-[1.015] z-20'
          : 'hover:border-cyan-500/40 hover:shadow-[0_8px_30px_rgba(0,240,255,0.08)]'
      } border p-5 flex flex-col gap-3.5 overflow-hidden`}
    >
      {/* Ambient glowing gradient accent in card corner */}
      <div
        className={`absolute top-0 right-0 w-48 h-48 -mr-16 -mt-16 rounded-full blur-3xl pointer-events-none transition-opacity duration-500 ${
          isHighlighted
            ? 'bg-amber-500/20 opacity-100'
            : isYoutube
            ? 'bg-red-500/10 group-hover:bg-red-500/20'
            : 'bg-cyan-500/10 group-hover:bg-cyan-500/20'
        }`}
      />

      {/* Header: Checkbox + Badges + Edit/Delete */}
      <div className="flex items-start justify-between gap-3 relative z-10">
        <div className="flex items-center gap-3">
          {/* Custom Glowing Checkbox */}
          <button
            type="button"
            onClick={() => onToggleSelect(source.id)}
            title={source.selected ? 'Exclude from synthesis' : 'Include in synthesis'}
            className={`w-5 h-5 rounded-lg flex items-center justify-center transition-all duration-300 border ${
              source.selected
                ? 'bg-gradient-to-br from-cyan-400 to-blue-600 border-cyan-300 text-black shadow-[0_0_12px_rgba(0,240,255,0.5)] font-bold'
                : 'bg-[#0E1015] border-[#2E3544] text-transparent hover:border-cyan-500/60'
            }`}
          >
            <Check className={`w-3.5 h-3.5 stroke-[3] ${source.selected ? 'opacity-100' : 'opacity-0'}`} />
          </button>

          {/* Type & Coordinate Badge */}
          <div className="flex flex-wrap items-center gap-2">
            {isYoutube ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-red-950/60 border border-red-500/40 text-red-300 shadow-[0_0_10px_rgba(239,68,68,0.15)]">
                <YoutubeIcon className="w-3.5 h-3.5 text-red-400" />
                {source.badge}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-cyan-950/60 border border-cyan-500/40 text-cyan-300 shadow-[0_0_10px_rgba(0,240,255,0.15)]">
                <FileText className="w-3.5 h-3.5 text-cyan-400" />
                {source.badge}
              </span>
            )}

            {/* Category Chip */}
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-medium bg-purple-950/40 border border-purple-500/30 text-purple-300">
              <Layers className="w-3 h-3 text-purple-400" />
              {source.category}
            </span>
          </div>
        </div>

        {/* Right Tools: Coordinate Pill + Edit/Delete */}
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="px-2 py-0.5 rounded text-[11px] font-mono font-medium bg-[#1A1E27] text-gray-300 border border-[#2B313F]">
            {source.coordinate}
          </span>

          {/* Edit Button */}
          {onEditSource && (
            <button
              type="button"
              onClick={() => onEditSource(source)}
              className="p-1 rounded-md text-gray-400 hover:text-white hover:bg-[#1E2332] transition-colors"
              title="Edit source"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Delete Button */}
          {onDeleteSource && (
            <button
              type="button"
              onClick={() => onDeleteSource(source.id)}
              className="p-1 rounded-md text-gray-400 hover:text-red-400 hover:bg-red-950/40 transition-colors"
              title="Delete source"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex gap-4 items-start relative z-10">
        {/* Optional YouTube Thumbnail */}
        {thumbnail && (
          <div
            onClick={() => onOpenPreview && onOpenPreview(source)}
            className="relative shrink-0 w-24 h-16 rounded-lg overflow-hidden border border-[#262F42] group/thumb cursor-pointer shadow-md hidden sm:block"
          >
            <img src={thumbnail} alt="Video Preview" className="w-full h-full object-cover group-hover/thumb:scale-105 transition-transform" />
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center group-hover/thumb:bg-black/20 transition-all">
              <div className="p-1 rounded-full bg-red-600/90 text-white shadow-lg">
                <Play className="w-3 h-3 fill-white" />
              </div>
            </div>
          </div>
        )}

        <div className="flex-1 min-w-0">
          <h3 className="text-sm sm:text-base font-semibold text-white group-hover:text-cyan-200 transition-colors leading-snug">
            <HighlightedText text={source.title} query={searchQuery} />
          </h3>

          {source.fileName && (
            <div className="flex items-center gap-1.5 mt-1 text-xs text-cyan-400/80 font-mono">
              <BookOpen className="w-3 h-3" />
              <HighlightedText text={source.fileName} query={searchQuery} />
            </div>
          )}
        </div>
      </div>

      {/* Snippet / Primary Evidence Quote */}
      <div className="relative z-10 bg-[#0A0C10]/80 border border-[#1E232E] rounded-lg p-3 text-xs sm:text-sm text-gray-300 leading-relaxed font-sans shadow-inner">
        <p>
          <HighlightedText text={source.snippet} query={searchQuery} />
        </p>
      </div>

      {/* Expandable Full Text Drawer */}
      {source.fullText && (
        <div className="relative z-10 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center justify-between w-full py-1 px-1 text-xs font-medium text-gray-400 hover:text-cyan-300 transition-colors"
          >
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-purple-400" />
              {isExpanded ? 'Hide Extracted Context' : 'View Full Extracted Context'}
            </span>
            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {isExpanded && (
            <div className="animate-fadeIn bg-[#08090D] border border-purple-500/20 rounded-lg p-3 text-xs text-gray-300 leading-relaxed font-mono whitespace-pre-wrap max-h-48 overflow-y-auto custom-scrollbar">
              <div className="text-[10px] uppercase font-bold tracking-wider text-purple-400 mb-1 flex items-center gap-1">
                <span>Extraction Stream</span>
              </div>
              <HighlightedText text={source.fullText} query={searchQuery} />
            </div>
          )}
        </div>
      )}

      {/* Footer Actions */}
      <div className="relative z-10 pt-2.5 border-t border-[#1C2029] flex items-center justify-between gap-2 mt-auto">
        <div className="flex items-center gap-2">
          {/* In-App Preview / Play Modal Trigger */}
          {onOpenPreview && (
            <button
              type="button"
              onClick={() => onOpenPreview(source)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#171B24] hover:bg-[#202633] text-gray-200 border border-[#2B313F] transition-all"
            >
              {isYoutube ? <Play className="w-3 h-3 text-red-400 fill-red-400/30" /> : <Eye className="w-3 h-3 text-cyan-400" />}
              <span>{isYoutube ? 'Watch Video' : 'Read Doc'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleCopySnippet}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#171B24] text-gray-400 hover:text-white hover:bg-[#202633] border border-[#2B313F] transition-all"
            title="Copy snippet"
          >
            {copied ? (
              <>
                <CheckCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-300">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>

        {/* Direct Link Button */}
        {source.url && (
          <a
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-300 border ${
              isYoutube
                ? 'bg-gradient-to-r from-red-600/90 to-red-700/90 hover:from-red-500 hover:to-red-600 text-white border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.25)]'
                : 'bg-gradient-to-r from-cyan-600/90 to-blue-700/90 hover:from-cyan-500 hover:to-blue-600 text-white border-cyan-400/50 shadow-[0_0_15px_rgba(0,240,255,0.25)]'
            }`}
          >
            <span>{isYoutube ? 'Open Timestamp' : 'Open Link'}</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
          </a>
        )}
      </div>
    </div>
  );
}
