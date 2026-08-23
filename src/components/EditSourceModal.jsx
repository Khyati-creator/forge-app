import React, { useState, useEffect } from 'react';
import { X, Check, FileText, Link as LinkIcon, Tag, Sparkles } from 'lucide-react';
import { YoutubeIcon } from './Icons';

/**
 * EditSourceModal
 * Allows updating title, coordinate, category, snippet, and fullText of any evidence card.
 */
export default function EditSourceModal({ source, isOpen, onClose, onSave }) {
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [coordinate, setCoordinate] = useState('');
  const [category, setCategory] = useState('');
  const [snippet, setSnippet] = useState('');
  const [fullText, setFullText] = useState('');
  const [fileName, setFileName] = useState('');

  useEffect(() => {
    if (source) {
      setTitle(source.title || '');
      setUrl(source.url || '');
      setCoordinate(source.coordinate || '');
      setCategory(source.category || 'General Knowledge');
      setSnippet(source.snippet || '');
      setFullText(source.fullText || '');
      setFileName(source.fileName || '');
    }
  }, [source]);

  if (!isOpen || !source) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !snippet.trim()) return;

    const updated = {
      ...source,
      title: title.trim(),
      url: url.trim(),
      coordinate: coordinate.trim() || source.coordinate,
      badge: source.type === 'pdf'
        ? `PDF Document • ${coordinate.trim() || 'Page 1'}`
        : `YouTube Video • ${coordinate.trim() || '00:00'}`,
      category: category.trim() || 'General Knowledge',
      snippet: snippet.trim(),
      fullText: fullText.trim() || snippet.trim(),
      fileName: source.type === 'pdf' ? fileName.trim() : undefined
    };

    onSave(updated);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-[#10131B] border border-[#262C3D] rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col custom-scrollbar relative">
        {/* Header */}
        <div className="p-6 border-b border-[#1E2332] flex items-center justify-between sticky top-0 bg-[#10131B]/95 backdrop-blur-md z-10">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-cyan-950/60 border border-cyan-500/40 text-cyan-400">
              {source.type === 'pdf' ? <FileText className="w-5 h-5" /> : <YoutubeIcon className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Edit Evidence Source</h3>
              <p className="text-xs text-gray-400">
                Modify coordinate anchor, extraction quotes, and metadata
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-300">Document / Video Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-[#141822] border border-[#242B3B] focus:border-cyan-400 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-300 flex items-center gap-1">
                <LinkIcon className="w-3 h-3 text-cyan-400" />
                URL Reference
              </label>
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="w-full bg-[#141822] border border-[#242B3B] focus:border-cyan-400 rounded-xl px-3.5 py-2 text-xs text-white font-mono focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-300 flex items-center gap-1">
                <Tag className="w-3 h-3 text-amber-400" />
                Coordinate / Timestamp Label
              </label>
              <input
                type="text"
                required
                value={coordinate}
                onChange={(e) => setCoordinate(e.target.value)}
                className="w-full bg-[#141822] border border-[#242B3B] focus:border-amber-400 rounded-xl px-3.5 py-2 text-xs text-white font-mono focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-300">Category Tag</label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-[#141822] border border-[#242B3B] focus:border-purple-400 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none"
              />
            </div>

            {source.type === 'pdf' && (
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-300">File Name</label>
                <input
                  type="text"
                  value={fileName}
                  onChange={(e) => setFileName(e.target.value)}
                  className="w-full bg-[#141822] border border-[#242B3B] focus:border-cyan-400 rounded-xl px-3.5 py-2 text-xs text-white font-mono focus:outline-none"
                />
              </div>
            )}
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-300">Extracted Snippet (Primary Evidence)</label>
            <textarea
              required
              rows={3}
              value={snippet}
              onChange={(e) => setSnippet(e.target.value)}
              className="w-full bg-[#141822] border border-[#242B3B] focus:border-cyan-400 rounded-xl p-3 text-xs text-white leading-relaxed focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-300">Full Context / Transcript</label>
            <textarea
              rows={4}
              value={fullText}
              onChange={(e) => setFullText(e.target.value)}
              className="w-full bg-[#141822] border border-[#242B3B] focus:border-purple-400 rounded-xl p-3 text-xs text-gray-300 leading-relaxed font-mono focus:outline-none"
            />
          </div>

          {/* Submit Actions */}
          <div className="pt-3 border-t border-[#1C212E] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium text-gray-400 hover:text-white hover:bg-[#181C26] transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black shadow-[0_0_15px_rgba(0,240,255,0.3)] transition-all"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
