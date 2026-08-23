import React from 'react';
import {
  Search,
  X,
  Sparkles,
  Command,
  Layers,
  FileText,
  Plus,
  RefreshCw,
  Cpu
} from 'lucide-react';
import { GithubIcon } from './Icons';

/**
 * ForgeLogo
 * Glowing 3D-style isometric cube with a stylized gradient 'F'
 * and glowing file badges emerging from the top.
 */
export function ForgeLogo() {
  return (
    <div className="relative flex items-center justify-center w-11 h-11 group select-none">
      {/* Ambient glowing radial blur */}
      <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/40 via-purple-600/40 to-amber-500/30 rounded-2xl blur-lg group-hover:blur-xl transition-all duration-500 scale-110" />

      {/* SVG 3D Isometric Cube Logo */}
      <svg
        className="w-10 h-10 relative z-10 drop-shadow-[0_0_12px_rgba(0,240,255,0.6)] transform group-hover:scale-105 transition-transform duration-300"
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Gradients */}
          <linearGradient id="cubeTop" x1="50" y1="18" x2="50" y2="46" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00F0FF" />
            <stop offset="100%" stopColor="#3B82F6" />
          </linearGradient>
          <linearGradient id="cubeLeft" x1="18" y1="46" x2="50" y2="82" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1E2235" />
            <stop offset="100%" stopColor="#0D0F18" />
          </linearGradient>
          <linearGradient id="cubeRight" x1="82" y1="46" x2="50" y2="82" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#A855F7" />
            <stop offset="100%" stopColor="#6366F1" />
          </linearGradient>
          <linearGradient id="fGradient" x1="30" y1="35" x2="70" y2="75" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="50%" stopColor="#00F0FF" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
          <linearGradient id="badgePdf" x1="0" y1="0" x2="20" y2="20" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00F0FF" />
            <stop offset="100%" stopColor="#3B82F6" />
          </linearGradient>
          <linearGradient id="badgeYt" x1="0" y1="0" x2="20" y2="20" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#EF4444" />
          </linearGradient>
        </defs>

        {/* Emerging Floating Multimodal Badges from top */}
        <g className="animate-bounce" style={{ animationDuration: '3s' }}>
          {/* PDF file badge floating top-left */}
          <rect
            x="24"
            y="6"
            width="16"
            height="14"
            rx="3"
            fill="#090B10"
            stroke="url(#badgePdf)"
            strokeWidth="1.8"
            className="filter drop-shadow-[0_0_8px_rgba(0,240,255,0.7)]"
          />
          <line x1="28" y1="10" x2="36" y2="10" stroke="#00F0FF" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="28" y1="14" x2="33" y2="14" stroke="#00F0FF" strokeWidth="1.5" strokeLinecap="round" />

          {/* YouTube/Video badge floating top-right */}
          <rect
            x="58"
            y="4"
            width="17"
            height="14"
            rx="3"
            fill="#090B10"
            stroke="url(#badgeYt)"
            strokeWidth="1.8"
            className="filter drop-shadow-[0_0_8px_rgba(245,158,11,0.7)]"
          />
          <polygon points="64,8 64,14 70,11" fill="#F59E0B" />
        </g>

        {/* 3D Isometric Cube Base */}
        {/* Top Face */}
        <polygon
          points="50,22 82,38 50,54 18,38"
          fill="url(#cubeTop)"
          fillOpacity="0.85"
          stroke="#00F0FF"
          strokeWidth="1.5"
        />

        {/* Left Face */}
        <polygon
          points="18,38 50,54 50,86 18,70"
          fill="url(#cubeLeft)"
          stroke="#2A3144"
          strokeWidth="1.5"
        />

        {/* Right Face */}
        <polygon
          points="50,54 82,38 82,70 50,86"
          fill="url(#cubeRight)"
          fillOpacity="0.8"
          stroke="#A855F7"
          strokeWidth="1.5"
        />

        {/* Stylized Gradient 'F' across the central faces */}
        <path
          d="M44 42 L58 35 L58 41 L48 46 L48 53 L56 49 L56 55 L48 59 L48 74 L42 77 L42 43 Z"
          fill="url(#fGradient)"
          className="filter drop-shadow-[0_0_6px_rgba(255,255,255,0.8)]"
        />

        {/* Core light pulse center */}
        <circle cx="50" cy="54" r="2.5" fill="#FFFFFF" className="animate-ping" style={{ animationDuration: '2s' }} />
      </svg>
    </div>
  );
}

/**
 * Navbar Component
 */
export default function Navbar({
  searchQuery,
  setSearchQuery,
  onOpenNewSourceModal,
  sourcesCount,
  activeCount
}) {
  const searchInputRef = React.useRef(null);

  // Global Ctrl+K / Cmd+K search shortcut listener
  React.useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <header className="h-16 px-6 bg-[#0B0D13]/85 backdrop-blur-xl border-b border-[#1E2330] flex items-center justify-between gap-4 sticky top-0 z-50">
      {/* Brand & Logo */}
      <div className="flex items-center gap-3.5 shrink-0">
        <ForgeLogo />
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-extrabold tracking-wider bg-gradient-to-r from-white via-cyan-200 to-cyan-400 bg-clip-text text-transparent">
              FORGE
            </h1>
            <span className="px-2 py-0.5 text-[10px] font-mono uppercase font-bold tracking-wider rounded-full bg-gradient-to-r from-purple-900/60 to-cyan-900/60 border border-purple-500/40 text-purple-200 shadow-[0_0_10px_rgba(168,85,247,0.25)]">
              v2.0 Synthesis Engine
            </span>
          </div>
          <p className="text-[11px] text-gray-400 font-sans tracking-normal hidden sm:block">
            Multimodal Knowledge Synthesis & Coordinate Verification
          </p>
        </div>
      </div>

      {/* Deep Fuzzy Search Bar */}
      <div className="flex-1 max-w-xl relative">
        <div className="relative flex items-center">
          <div className="absolute left-3.5 text-gray-400 pointer-events-none">
            <Search className="w-4 h-4 text-cyan-400/80" />
          </div>
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Deep fuzzy search in filenames, snippets, titles, or concepts (e.g. cortisol, adenosine, CDC)..."
            className="w-full bg-[#12151E] hover:bg-[#161A26] focus:bg-[#151924] border border-[#242B3B] focus:border-cyan-400/80 rounded-xl pl-10 pr-24 py-2 text-sm text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 transition-all duration-200 shadow-inner"
          />

          {/* Quick Clear or Keyboard Shortcut Hint */}
          <div className="absolute right-3 flex items-center gap-1.5">
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="p-1 rounded-md text-gray-400 hover:text-white hover:bg-[#202638] transition-colors"
                title="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : (
              <kbd className="hidden md:inline-flex items-center gap-0.5 px-2 py-0.5 text-[10px] font-mono text-gray-400 bg-[#1A1F2D] border border-[#2B3346] rounded">
                <Command className="w-2.5 h-2.5" /> K
              </kbd>
            )}
          </div>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3 shrink-0">
        {/* Multimodal Status Badge */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#121620] border border-[#22293A]">
          <Cpu className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
          <span className="text-xs font-mono text-gray-300">
            Engine: <strong className="text-cyan-300 font-semibold">{activeCount}/{sourcesCount} Synced</strong>
          </span>
        </div>

        {/* "+ New Synthesis" Primary Action */}
        <button
          type="button"
          onClick={onOpenNewSourceModal}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider bg-gradient-to-r from-cyan-500 via-blue-600 to-purple-600 hover:from-cyan-400 hover:via-blue-500 hover:to-purple-500 text-white shadow-[0_0_20px_rgba(0,240,255,0.3)] hover:shadow-[0_0_25px_rgba(168,85,247,0.4)] transition-all transform hover:scale-[1.02] active:scale-[0.98]"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>New Source</span>
        </button>

        {/* GitHub / Repo Info Button */}
        <a
          href="https://github.com"
          target="_blank"
          rel="noopener noreferrer"
          title="Ready to export & push to GitHub"
          className="p-2 rounded-xl bg-[#141824] hover:bg-[#1E2436] text-gray-400 hover:text-white border border-[#252C3D] transition-all"
        >
          <GithubIcon className="w-4 h-4 text-gray-400 hover:text-white" />
        </a>
      </div>
    </header>
  );
}
