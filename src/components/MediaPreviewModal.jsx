import React, { useState } from 'react';
import { X, ExternalLink, FileText, Clock, BookOpen, Layers, Maximize2 } from 'lucide-react';
import { YoutubeIcon } from './Icons';
import { extractYouTubeId, extractTimestampSeconds, getYouTubeEmbedUrl, formatSecondsToTimestamp } from '../services/youtubeService';

/**
 * MediaPreviewModal
 * Displays in-app timestamped YouTube player or document reader with highlighted excerpts.
 */
export default function MediaPreviewModal({ source, isOpen, onClose }) {
  if (!isOpen || !source) return null;

  const isYoutube = source.type === 'youtube';
  const videoId = isYoutube ? extractYouTubeId(source.url) : null;
  const startSeconds = isYoutube ? extractTimestampSeconds(source.url) : 0;
  const embedUrl = isYoutube ? getYouTubeEmbedUrl(videoId, startSeconds) : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="bg-[#0E1017] border border-[#262C3D] rounded-2xl w-full max-w-3xl max-h-[92vh] overflow-hidden shadow-2xl flex flex-col relative">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#1E2332] flex items-center justify-between bg-[#12151F]">
          <div className="flex items-center gap-3 pr-4 overflow-hidden">
            <div className={`p-2 rounded-xl border ${
              isYoutube
                ? 'bg-red-950/60 border-red-500/40 text-red-400'
                : 'bg-cyan-950/60 border-cyan-500/40 text-cyan-400'
            }`}>
              {isYoutube ? <YoutubeIcon className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
            </div>
            <div className="overflow-hidden">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono font-semibold uppercase px-2 py-0.5 rounded bg-[#1A1F2C] text-gray-300 border border-[#2B3346]">
                  {source.coordinate}
                </span>
                <span className="text-xs text-gray-400 truncate">{source.category}</span>
              </div>
              <h3 className="text-sm sm:text-base font-bold text-white truncate mt-0.5">
                {source.title}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-[#1E2332] transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 custom-scrollbar space-y-4">
          {isYoutube ? (
            <div className="space-y-4">
              {/* Responsive Video Player */}
              <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-black border border-[#222838] shadow-2xl">
                {embedUrl ? (
                  <iframe
                    src={embedUrl}
                    title={source.title}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center h-full p-6 text-center text-gray-400">
                    <YoutubeIcon className="w-12 h-12 text-red-500/50 mb-2" />
                    <p className="text-sm">Direct YouTube stream available via external link.</p>
                  </div>
                )}
              </div>

              {/* Timestamp Info */}
              <div className="p-3.5 rounded-xl bg-[#141824] border border-[#232B3E] flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-gray-300">
                  <Clock className="w-4 h-4 text-amber-400" />
                  <span>Anchored Timestamp: <strong className="text-white font-mono">{formatSecondsToTimestamp(startSeconds)}</strong></span>
                </div>
                {source.url && (
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold text-red-300 hover:text-red-200 bg-red-950/60 hover:bg-red-900/60 border border-red-500/40 rounded-lg transition-all"
                  >
                    <span>Open in YouTube</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Document Banner */}
              <div className="p-4 rounded-xl bg-gradient-to-r from-cyan-950/40 to-purple-950/30 border border-cyan-500/30 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <BookOpen className="w-5 h-5 text-cyan-400" />
                  <div>
                    <div className="text-xs font-bold text-white">{source.fileName || source.title}</div>
                    <div className="text-[11px] text-cyan-300 font-mono">Coordinate Anchor: {source.coordinate}</div>
                  </div>
                </div>
                {source.url && (
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-cyan-300 bg-cyan-950/60 hover:bg-cyan-900/60 border border-cyan-500/40 rounded-lg transition-all"
                  >
                    <span>Open Original Source</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Primary Evidence Excerpt */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-300 uppercase tracking-wider">
              Primary Evidence Snippet
            </label>
            <div className="p-4 rounded-xl bg-[#090B10] border border-[#1F2535] text-sm text-gray-200 leading-relaxed font-sans shadow-inner">
              {source.snippet}
            </div>
          </div>

          {/* Full Extracted Context */}
          {source.fullText && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-purple-300 uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-purple-400" />
                Full Extracted Document Context
              </label>
              <div className="p-4 rounded-xl bg-[#07080C] border border-purple-500/20 text-xs text-gray-300 leading-relaxed font-mono whitespace-pre-wrap max-h-60 overflow-y-auto custom-scrollbar">
                {source.fullText}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#1C212E] bg-[#10131B] flex items-center justify-between">
          <span className="text-xs text-gray-500 font-mono">Forge Coordinate Verification Engine</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl text-xs font-semibold bg-[#181C26] hover:bg-[#202738] text-gray-300 hover:text-white border border-[#2A3142] transition-all"
          >
            Close Viewer
          </button>
        </div>
      </div>
    </div>
  );
}
