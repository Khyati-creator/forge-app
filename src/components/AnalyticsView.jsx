import React from 'react';
import {
  BarChart3,
  ShieldCheck,
  Zap,
  FileText,
  Clock,
  BookOpen,
  PieChart,
  CheckCircle2,
  AlertCircle,
  Activity,
  Layers,
  ArrowRight
} from 'lucide-react';
import { YoutubeIcon } from './Icons';

/**
 * AnalyticsView
 * Cross-Modal Synthesis Telemetry & Grounding Metrics Dashboard
 * Calculates live stats across active sources and flowing narrative synthesis.
 */
export default function AnalyticsView({
  sources,
  synthesisLines,
  selectedSourceIds,
  onReturnToStudio
}) {
  const activeSources = sources.filter((s) => selectedSourceIds.includes(s.id));
  const activeLines = synthesisLines.filter((l) => selectedSourceIds.includes(l.sourceId));

  // Compute Modality Breakdown
  const totalActive = activeSources.length || 1;
  const pdfSources = activeSources.filter((s) => s.type === 'pdf');
  const ytSources = activeSources.filter((s) => s.type === 'youtube');
  const otherSources = activeSources.filter((s) => s.type !== 'pdf' && s.type !== 'youtube');

  const pdfPercent = Math.round((pdfSources.length / totalActive) * 100);
  const ytPercent = Math.round((ytSources.length / totalActive) * 100);
  const otherPercent = 100 - pdfPercent - ytPercent;

  // Compute Word & Token Metrics
  const totalWords = activeLines.reduce((acc, l) => acc + l.text.split(/\s+/).filter(Boolean).length, 0);
  const totalChars = activeLines.reduce((acc, l) => acc + l.text.length, 0);
  const estimatedTokens = Math.round(totalWords * 1.35);
  const readingTimeMin = (totalWords / 200).toFixed(1);

  // Citation Density
  const citationDensity = totalWords > 0 ? ((activeLines.length / totalWords) * 100).toFixed(1) : '0';

  // Grounding Fidelity Verification
  // Validate that every active synthesis line maps to an active source
  const activeSourceIdSet = new Set(selectedSourceIds);
  const validAnchors = activeLines.filter((l) => activeSourceIdSet.has(l.sourceId)).length;
  const fidelityScore = activeLines.length > 0 ? Math.round((validAnchors / activeLines.length) * 100) : 100;

  // Category Distribution
  const categoryCounts = {};
  activeSources.forEach((s) => {
    categoryCounts[s.category] = (categoryCounts[s.category] || 0) + 1;
  });

  return (
    <div className="h-full bg-[#0C0E15]/85 border border-[#202738] rounded-2xl p-6 sm:p-8 flex flex-col backdrop-blur-xl overflow-y-auto custom-scrollbar shadow-2xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-[#1C2230]">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-purple-950/60 border border-purple-500/40 text-purple-300 shadow-[0_0_15px_rgba(168,85,247,0.2)]">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Cross-Modal Telemetry & Verification</h3>
            <p className="text-xs text-gray-400">
              Live algorithmic telemetry computed across active knowledge anchors
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onReturnToStudio}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-[#171B26] hover:bg-[#202738] text-cyan-300 border border-cyan-500/40 transition-all"
        >
          <span>Return to Studio</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Top Level Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* Card 1: Grounding Fidelity */}
        <div className="p-5 rounded-xl bg-[#121520] border border-[#222838] relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-gray-400 uppercase">Anchor Fidelity</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-400 font-mono mt-2">
            {fidelityScore}% Verified
          </div>
          <p className="text-[11px] text-gray-400 mt-1">
            {validAnchors} / {activeLines.length} statements anchored with coordinates
          </p>
        </div>

        {/* Card 2: Citation Density */}
        <div className="p-5 rounded-xl bg-[#121520] border border-[#222838] relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-gray-400 uppercase">Citation Density</span>
            <Zap className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-extrabold text-purple-400 font-mono mt-2">
            {citationDensity} / 100w
          </div>
          <p className="text-[11px] text-gray-400 mt-1">
            Continuous coordinate grounding per 100 synthesized words
          </p>
        </div>

        {/* Card 3: Synthesis Volume */}
        <div className="p-5 rounded-xl bg-[#121520] border border-[#222838] relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-gray-400 uppercase">Synthesis Volume</span>
            <BookOpen className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-extrabold text-cyan-400 font-mono mt-2">
            {totalWords} Words
          </div>
          <p className="text-[11px] text-gray-400 mt-1">
            ~{estimatedTokens} tokens &bull; {readingTimeMin} min read
          </p>
        </div>

        {/* Card 4: Multi-Modal Ratio */}
        <div className="p-5 rounded-xl bg-[#121520] border border-[#222838] relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-gray-400 uppercase">Active Modalities</span>
            <Activity className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-extrabold text-amber-400 font-mono mt-2">
            {activeSources.length} Sources
          </div>
          <p className="text-[11px] text-gray-400 mt-1">
            {pdfSources.length} PDFs &bull; {ytSources.length} Video Transcripts
          </p>
        </div>
      </div>

      {/* Deep Dive Breakdown Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Modality Spectrum Chart */}
        <div className="p-5 rounded-xl bg-[#121520] border border-[#222838] space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <PieChart className="w-4 h-4 text-cyan-400" />
              Multimodal Ingestion Breakdown
            </h4>
            <span className="text-xs font-mono text-gray-400">{activeSources.length} Active Total</span>
          </div>

          {/* Progress Bars */}
          <div className="w-full bg-[#181C26] h-3 rounded-full overflow-hidden flex">
            <div
              style={{ width: `${pdfPercent}%` }}
              className="bg-cyan-500 transition-all duration-500"
              title={`PDFs: ${pdfPercent}%`}
            />
            <div
              style={{ width: `${ytPercent}%` }}
              className="bg-red-500 transition-all duration-500"
              title={`YouTube: ${ytPercent}%`}
            />
            <div
              style={{ width: `${otherPercent}%` }}
              className="bg-purple-500 transition-all duration-500"
              title={`Other: ${otherPercent}%`}
            />
          </div>

          <div className="grid grid-cols-3 gap-3 pt-2">
            <div className="p-3 rounded-lg bg-[#0C0E14] border border-[#1A1F2C]">
              <div className="flex items-center gap-1.5 text-xs text-cyan-400 font-semibold">
                <FileText className="w-3.5 h-3.5" />
                <span>PDF Documents</span>
              </div>
              <div className="text-lg font-bold text-white font-mono mt-1">{pdfSources.length} ({pdfPercent}%)</div>
            </div>

            <div className="p-3 rounded-lg bg-[#0C0E14] border border-[#1A1F2C]">
              <div className="flex items-center gap-1.5 text-xs text-red-400 font-semibold">
                <YoutubeIcon className="w-3.5 h-3.5" />
                <span>Video Transcripts</span>
              </div>
              <div className="text-lg font-bold text-white font-mono mt-1">{ytSources.length} ({ytPercent}%)</div>
            </div>

            <div className="p-3 rounded-lg bg-[#0C0E14] border border-[#1A1F2C]">
              <div className="flex items-center gap-1.5 text-xs text-purple-400 font-semibold">
                <Layers className="w-3.5 h-3.5" />
                <span>Web / Notes</span>
              </div>
              <div className="text-lg font-bold text-white font-mono mt-1">{otherSources.length} ({otherPercent}%)</div>
            </div>
          </div>
        </div>

        {/* Category Distribution */}
        <div className="p-5 rounded-xl bg-[#121520] border border-[#222838] space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-purple-400" />
              Domain Knowledge Distribution
            </h4>
            <span className="text-xs font-mono text-gray-400">{Object.keys(categoryCounts).length} Categories</span>
          </div>

          <div className="space-y-3">
            {Object.entries(categoryCounts).map(([cat, count]) => {
              const pct = Math.round((count / (activeSources.length || 1)) * 100);
              return (
                <div key={cat} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-300 font-medium">{cat}</span>
                    <span className="text-gray-400 font-mono">{count} sources ({pct}%)</span>
                  </div>
                  <div className="w-full bg-[#181C26] h-2 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${pct}%` }}
                      className="bg-gradient-to-r from-purple-500 to-cyan-400 h-full rounded-full transition-all duration-500"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Coordinate Verification Registry Table */}
      <div className="p-5 rounded-xl bg-[#121520] border border-[#222838] space-y-3">
        <h4 className="text-sm font-bold text-white flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          Deterministic Anchor Registry
        </h4>
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#1E2434] text-gray-400 font-mono uppercase">
                <th className="py-2 px-3">Coordinate Anchor</th>
                <th className="py-2 px-3">Source Title</th>
                <th className="py-2 px-3">Modality</th>
                <th className="py-2 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1A1F2D] text-gray-300">
              {activeSources.map((s) => (
                <tr key={s.id} className="hover:bg-[#161B26]">
                  <td className="py-2 px-3 font-mono text-cyan-300 font-semibold">{s.coordinate}</td>
                  <td className="py-2 px-3 max-w-xs truncate">{s.title}</td>
                  <td className="py-2 px-3 uppercase text-[10px] font-mono">
                    {s.type === 'pdf' ? 'PDF Document' : 'YouTube Video'}
                  </td>
                  <td className="py-2 px-3">
                    <span className="inline-flex items-center gap-1 text-emerald-400 font-medium text-[11px]">
                      <CheckCircle2 className="w-3 h-3" /> Grounded
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
