import React, { useState, useRef } from 'react';
import {
  X,
  Plus,
  FileText,
  Sparkles,
  Link as LinkIcon,
  Tag,
  Layers,
  Check,
  UploadCloud,
  Loader2,
  FileUp,
  Sliders,
  CheckCircle2
} from 'lucide-react';
import { YoutubeIcon } from './Icons';
import { parseDocumentFile, generateSourcesFromDoc } from '../services/pdfService';
import {
  extractYouTubeId,
  extractTimestampSeconds,
  formatSecondsToTimestamp,
  getYouTubeThumbnail,
  parseTranscriptIntoSources
} from '../services/youtubeService';
import { DOMAIN_PRESETS } from '../services/storageService';

/**
 * NewSourceModal
 * Fully functional multi-tab ingestion modal:
 * 1. PDF / Document Drag & Drop with real text extraction
 * 2. YouTube Video link parser & timestamped transcript segmenter
 * 3. Raw Article / Notes text entry
 * 4. Curated Domain Presets loader
 */
export default function NewSourceModal({ isOpen, onClose, onAddSource, onAddMultipleSources, onLoadPreset }) {
  const [activeTab, setActiveTab] = useState('pdf_upload'); // 'pdf_upload' | 'youtube' | 'manual' | 'presets'

  // PDF Upload State
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedDoc, setUploadedDoc] = useState(null);
  const [docCategory, setDocCategory] = useState('Research & Papers');
  const [chunkPerPage, setChunkPerPage] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef(null);

  // YouTube Ingestion State
  const [ytUrl, setYtUrl] = useState('');
  const [ytTitle, setYtTitle] = useState('');
  const [ytTimestamp, setYtTimestamp] = useState('00:00');
  const [ytCategory, setYtCategory] = useState('Video Lectures');
  const [ytTranscript, setYtTranscript] = useState('');
  const [ytSnippet, setYtSnippet] = useState('');
  const [ytSynthesisText, setYtSynthesisText] = useState('');

  // Manual / Raw Text State
  const [manualType, setManualType] = useState('pdf');
  const [manualTitle, setManualTitle] = useState('');
  const [manualUrl, setManualUrl] = useState('');
  const [manualCoordinate, setManualCoordinate] = useState('');
  const [manualCategory, setManualCategory] = useState('General Knowledge');
  const [manualSnippet, setManualSnippet] = useState('');
  const [manualFullText, setManualFullText] = useState('');
  const [manualSynthesisText, setManualSynthesisText] = useState('');

  if (!isOpen) return null;

  // Handle PDF / File Selection
  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadError('');
    try {
      const parsedData = await parseDocumentFile(file);
      setUploadedDoc(parsedData);
    } catch (err) {
      console.error('File parsing error:', err);
      setUploadError(err.message || 'Failed to parse file. Please try a valid PDF or text file.');
    } finally {
      setIsUploading(false);
    }
  };

  // Submit PDF Extracted Sources
  const handleConfirmDocUpload = () => {
    if (!uploadedDoc) return;
    const generated = generateSourcesFromDoc(uploadedDoc, docCategory, chunkPerPage);
    if (onAddMultipleSources && generated.length > 1) {
      onAddMultipleSources(generated);
    } else if (generated.length > 0) {
      onAddSource(generated[0]);
    }
    onClose();
  };

  // Handle YouTube URL change to auto-extract timestamp & title
  const handleYtUrlChange = (urlVal) => {
    setYtUrl(urlVal);
    const secs = extractTimestampSeconds(urlVal);
    if (secs > 0) {
      setYtTimestamp(formatSecondsToTimestamp(secs));
    }
  };

  // Submit YouTube Ingestion
  const handleSubmitYouTube = (e) => {
    e.preventDefault();
    if (!ytUrl.trim()) return;

    // Check if transcript segmentation is requested
    if (ytTranscript.trim() && onAddMultipleSources) {
      const segmented = parseTranscriptIntoSources(ytTranscript, ytTitle, ytUrl, ytCategory);
      if (segmented.length > 0) {
        onAddMultipleSources(segmented);
        onClose();
        return;
      }
    }

    const videoId = extractYouTubeId(ytUrl);
    const coord = `YouTube ${ytTimestamp || '00:00'}`;
    const newId = `yt-${Date.now()}`;

    const newSource = {
      id: newId,
      type: 'youtube',
      title: ytTitle.trim() || (videoId ? `YouTube Analysis (${videoId})` : 'YouTube Video Reference'),
      url: ytUrl.trim(),
      badge: `YouTube Video • ${ytTimestamp || '00:00'}`,
      coordinate: coord,
      snippet: ytSnippet.trim() || `Referenced discussion timestamped at ${ytTimestamp} in video.`,
      fullText: ytTranscript.trim() || ytSnippet.trim(),
      selected: true,
      category: ytCategory.trim() || 'Video Lectures'
    };

    const newSynthesisLine = ytSynthesisText.trim()
      ? {
          id: `line-${Date.now()}`,
          sourceId: newId,
          text: ytSynthesisText.trim(),
          citation: coord
        }
      : null;

    onAddSource(newSource, newSynthesisLine);
    onClose();
  };

  // Submit Manual Entry
  const handleSubmitManual = (e) => {
    e.preventDefault();
    if (!manualTitle.trim() || !manualSnippet.trim()) return;

    const newId = `src-${Date.now()}`;
    const coord = manualCoordinate.trim() || (manualType === 'pdf' ? 'Doc p.1' : 'Web Reference');

    const newSource = {
      id: newId,
      type: manualType,
      title: manualTitle.trim(),
      url: manualUrl.trim(),
      badge: manualType === 'pdf' ? `Document • ${coord}` : `Web Source • ${coord}`,
      coordinate: coord,
      snippet: manualSnippet.trim(),
      fullText: manualFullText.trim() || manualSnippet.trim(),
      selected: true,
      category: manualCategory.trim() || 'General Knowledge'
    };

    const newSynthesisLine = manualSynthesisText.trim()
      ? {
          id: `line-${Date.now()}`,
          sourceId: newId,
          text: manualSynthesisText.trim(),
          citation: coord
        }
      : null;

    onAddSource(newSource, newSynthesisLine);
    onClose();
  };

  const detectedVideoId = extractYouTubeId(ytUrl);
  const ytThumbnail = detectedVideoId ? getYouTubeThumbnail(detectedVideoId) : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="bg-[#10131B] border border-[#262C3D] rounded-2xl w-full max-w-2xl max-h-[92vh] overflow-hidden shadow-2xl flex flex-col custom-scrollbar relative">
        {/* Header */}
        <div className="p-5 border-b border-[#1E2332] flex items-center justify-between bg-[#12151F]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-500/30 text-cyan-400">
              <Plus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white">Add Multimodal Knowledge Source</h3>
              <p className="text-xs text-gray-400">
                Ground new evidence with deterministic coordinate anchoring
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-[#1E2332] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="px-6 py-2.5 border-b border-[#1A1F2C] bg-[#0C0E14] flex items-center gap-2 overflow-x-auto custom-scrollbar">
          <button
            type="button"
            onClick={() => setActiveTab('pdf_upload')}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              activeTab === 'pdf_upload'
                ? 'bg-cyan-600 text-white shadow-[0_0_10px_rgba(0,240,255,0.3)]'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <FileUp className="w-3.5 h-3.5" />
            Upload PDF / Document
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('youtube')}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              activeTab === 'youtube'
                ? 'bg-red-600 text-white shadow-[0_0_10px_rgba(239,68,68,0.3)]'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <YoutubeIcon className="w-3.5 h-3.5" />
            YouTube & Transcript
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('manual')}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              activeTab === 'manual'
                ? 'bg-purple-600 text-white shadow-[0_0_10px_rgba(168,85,247,0.3)]'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Raw Text / Web Notes
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('presets')}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              activeTab === 'presets'
                ? 'bg-amber-600 text-white shadow-[0_0_10px_rgba(245,158,11,0.3)]'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Domain Presets
          </button>
        </div>

        {/* Tab 1: PDF / Document Upload */}
        {activeTab === 'pdf_upload' && (
          <div className="p-6 space-y-4 flex-1 overflow-y-auto custom-scrollbar">
            {!uploadedDoc ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
                  isUploading
                    ? 'border-cyan-400 bg-cyan-950/20'
                    : 'border-[#262E3E] hover:border-cyan-500/60 bg-[#121622]/50 hover:bg-[#141926]'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.txt,.md,.json"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div className="p-3.5 rounded-2xl bg-cyan-950/60 border border-cyan-500/30 text-cyan-400 mb-3 shadow-[0_0_20px_rgba(0,240,255,0.15)]">
                  {isUploading ? <Loader2 className="w-8 h-8 animate-spin" /> : <UploadCloud className="w-8 h-8" />}
                </div>
                <h4 className="text-sm font-bold text-white">
                  {isUploading ? 'Extracting document text & coordinates...' : 'Drop your PDF, TXT, or Markdown document here'}
                </h4>
                <p className="text-xs text-gray-400 mt-1 max-w-sm">
                  Automatic in-browser text extraction, page coordinate anchoring, and citation indexing.
                </p>
                <button
                  type="button"
                  className="mt-4 px-4 py-1.5 rounded-xl text-xs font-semibold bg-[#181D2A] text-cyan-300 border border-cyan-500/40"
                >
                  Browse Local Files
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-[#141824] border border-cyan-500/30 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <FileText className="w-6 h-6 text-cyan-400" />
                    <div>
                      <div className="text-sm font-bold text-white">{uploadedDoc.fileName}</div>
                      <div className="text-xs text-gray-400 font-mono">
                        {uploadedDoc.numPages} Page(s) Extracted &bull; {uploadedDoc.fullText.length} Characters
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setUploadedDoc(null)}
                    className="text-xs text-gray-400 hover:text-red-400 underline"
                  >
                    Change File
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-300">Category</label>
                    <input
                      type="text"
                      value={docCategory}
                      onChange={(e) => setDocCategory(e.target.value)}
                      className="w-full bg-[#141822] border border-[#242B3B] focus:border-cyan-400 rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div className="space-y-1 flex flex-col justify-end">
                    <label className="flex items-center gap-2 text-xs text-gray-300 cursor-pointer p-2 rounded-xl bg-[#141822] border border-[#242B3B]">
                      <input
                        type="checkbox"
                        checked={chunkPerPage}
                        onChange={(e) => setChunkPerPage(e.target.checked)}
                        className="rounded text-cyan-500 focus:ring-cyan-500"
                      />
                      <span>Create separate source card for each page</span>
                    </label>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-300">Extracted Snippet Preview</label>
                  <div className="p-3 rounded-xl bg-[#090B10] border border-[#1E232E] text-xs text-gray-300 leading-relaxed font-sans max-h-36 overflow-y-auto custom-scrollbar">
                    {uploadedDoc.pages[0]?.text.slice(0, 400)}...
                  </div>
                </div>

                <div className="pt-3 border-t border-[#1C212E] flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setUploadedDoc(null)}
                    className="px-4 py-2 rounded-xl text-xs text-gray-400 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmDocUpload}
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider bg-gradient-to-r from-cyan-500 to-blue-600 text-black shadow-[0_0_15px_rgba(0,240,255,0.3)] hover:scale-105 transition-all"
                  >
                    <Check className="w-4 h-4 stroke-[3]" />
                    <span>Ground Document in Vault</span>
                  </button>
                </div>
              </div>
            )}

            {uploadError && (
              <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/40 text-red-300 text-xs">
                {uploadError}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: YouTube Ingestion & Transcript */}
        {activeTab === 'youtube' && (
          <form onSubmit={handleSubmitYouTube} className="p-6 space-y-4 flex-1 overflow-y-auto custom-scrollbar">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-300 flex items-center gap-1">
                <YoutubeIcon className="w-3.5 h-3.5 text-red-400" />
                YouTube Video URL
              </label>
              <input
                type="url"
                required
                value={ytUrl}
                onChange={(e) => handleYtUrlChange(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                className="w-full bg-[#141822] border border-[#242B3B] focus:border-red-400 rounded-xl px-3.5 py-2 text-xs text-white font-mono focus:outline-none focus:ring-2 focus:ring-red-500/20"
              />
            </div>

            {ytThumbnail && (
              <div className="flex items-center gap-3 p-3 rounded-xl bg-[#141822] border border-[#222838]">
                <img
                  src={ytThumbnail}
                  alt="Thumbnail"
                  className="w-20 h-12 object-cover rounded-lg border border-[#2B354C]"
                />
                <div className="text-xs text-gray-300">
                  <span className="text-emerald-400 font-semibold block">Valid Video Link Detected</span>
                  <span className="text-gray-400 font-mono text-[11px]">ID: {detectedVideoId}</span>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-300">Video Title / Topic</label>
                <input
                  type="text"
                  value={ytTitle}
                  onChange={(e) => setYtTitle(e.target.value)}
                  placeholder="e.g. Circadian Biology & Cortisol Pulse"
                  className="w-full bg-[#141822] border border-[#242B3B] focus:border-red-400 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-300">Timestamp Offset (MM:SS)</label>
                <input
                  type="text"
                  value={ytTimestamp}
                  onChange={(e) => setYtTimestamp(e.target.value)}
                  placeholder="04:12"
                  className="w-full bg-[#141822] border border-[#242B3B] focus:border-amber-400 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-300">
                Pasted Transcript or Timestamped Segments (Optional Auto-Segmentation)
              </label>
              <textarea
                rows={3}
                value={ytTranscript}
                onChange={(e) => setYtTranscript(e.target.value)}
                placeholder="Paste transcript with timestamps (e.g. '04:12 Cortisol peak triggers wakefulness...') to auto-segment into separate evidence cards."
                className="w-full bg-[#141822] border border-[#242B3B] focus:border-red-400 rounded-xl p-3 text-xs text-white font-mono focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-300">Primary Extracted Quote / Finding</label>
              <textarea
                rows={2}
                value={ytSnippet}
                onChange={(e) => setYtSnippet(e.target.value)}
                placeholder="Key takeaway from this timestamp segment..."
                className="w-full bg-[#141822] border border-[#242B3B] focus:border-red-400 rounded-xl p-3 text-xs text-white focus:outline-none"
              />
            </div>

            <div className="pt-3 border-t border-[#1C212E] flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs text-gray-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider bg-gradient-to-r from-red-500 to-amber-600 text-white shadow-[0_0_15px_rgba(239,68,68,0.3)] hover:scale-105 transition-all"
              >
                <Check className="w-4 h-4 stroke-[3]" />
                <span>Ground Video Source</span>
              </button>
            </div>
          </form>
        )}

        {/* Tab 3: Manual / Raw Text */}
        {activeTab === 'manual' && (
          <form onSubmit={handleSubmitManual} className="p-6 space-y-4 flex-1 overflow-y-auto custom-scrollbar">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-300">Document / Article Title</label>
              <input
                type="text"
                required
                value={manualTitle}
                onChange={(e) => setManualTitle(e.target.value)}
                placeholder="e.g. Cognitive Restoration via Deep Sleep Cycles"
                className="w-full bg-[#141822] border border-[#242B3B] focus:border-purple-400 rounded-xl px-3.5 py-2 text-xs text-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-300">Coordinate Label</label>
                <input
                  type="text"
                  value={manualCoordinate}
                  onChange={(e) => setManualCoordinate(e.target.value)}
                  placeholder="PDF p.14 or Section 3"
                  className="w-full bg-[#141822] border border-[#242B3B] focus:border-amber-400 rounded-xl px-3 py-2 text-xs text-white font-mono"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-300">Category</label>
                <input
                  type="text"
                  value={manualCategory}
                  onChange={(e) => setManualCategory(e.target.value)}
                  placeholder="Sleep & Neuroscience"
                  className="w-full bg-[#141822] border border-[#242B3B] focus:border-purple-400 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-300">Evidence Snippet</label>
              <textarea
                required
                rows={3}
                value={manualSnippet}
                onChange={(e) => setManualSnippet(e.target.value)}
                placeholder="Enter exact highlighted quote or transcript excerpt..."
                className="w-full bg-[#141822] border border-[#242B3B] focus:border-purple-400 rounded-xl p-3 text-xs text-white"
              />
            </div>

            <div className="pt-3 border-t border-[#1C212E] flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs text-gray-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider bg-gradient-to-r from-purple-500 to-cyan-500 text-white shadow-[0_0_15px_rgba(168,85,247,0.3)] hover:scale-105 transition-all"
              >
                <Check className="w-4 h-4 stroke-[3]" />
                <span>Ground Source</span>
              </button>
            </div>
          </form>
        )}

        {/* Tab 4: Domain Presets */}
        {activeTab === 'presets' && (
          <div className="p-6 space-y-4 flex-1 overflow-y-auto custom-scrollbar">
            <p className="text-xs text-gray-400 leading-relaxed">
              Load curated multimodal evidence packs with pre-anchored PDF research and YouTube lectures:
            </p>

            <div className="grid grid-cols-1 gap-3">
              {Object.values(DOMAIN_PRESETS).map((preset) => (
                <div
                  key={preset.id}
                  className="p-4 rounded-xl bg-[#141822] border border-[#232B3E] hover:border-amber-500/40 flex items-center justify-between gap-4 transition-all group"
                >
                  <div>
                    <h4 className="text-sm font-bold text-white group-hover:text-amber-300 transition-colors">
                      {preset.name}
                    </h4>
                    <p className="text-xs text-gray-400 mt-0.5">{preset.description}</p>
                    <div className="flex items-center gap-2 mt-2 text-[11px] font-mono text-cyan-400">
                      <span>{preset.sources.length} Evidence Sources</span>
                      <span>&bull;</span>
                      <span>{preset.synthesis.length} Anchored Syntheses</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (onLoadPreset) onLoadPreset(preset.id);
                      onClose();
                    }}
                    className="shrink-0 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider bg-[#1A1F2D] hover:bg-amber-500 hover:text-black text-amber-300 border border-amber-500/40 transition-all shadow-[0_0_10px_rgba(245,158,11,0.15)]"
                  >
                    Load Pack
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
