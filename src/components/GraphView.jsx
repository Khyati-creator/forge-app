import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Network,
  ZoomIn,
  ZoomOut,
  Maximize2,
  RefreshCw,
  Search,
  FileText,
  Sparkles,
  ExternalLink,
  Layers
} from 'lucide-react';
import { YoutubeIcon } from './Icons';

/**
 * GraphView
 * Interactive Multimodal Coordinate Knowledge Graph
 * Visualizes deterministic links between evidence sources, categories, and synthesis anchors.
 */
export default function GraphView({
  sources,
  synthesisLines,
  selectedSourceIds,
  onJumpToSource
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNode, setSelectedNode] = useState(null);
  const [filterType, setFilterType] = useState('all'); // 'all' | 'pdf' | 'youtube' | 'anchor'
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const containerRef = useRef(null);

  // Compute Graph Nodes & Edges dynamically
  const { nodes, edges } = useMemo(() => {
    const calculatedNodes = [];
    const calculatedEdges = [];
    const width = 800;
    const height = 550;
    const centerX = width / 2;
    const centerY = height / 2;

    // 1. Categories as central cluster anchors
    const categories = [...new Set(sources.map((s) => s.category))];
    const catRadius = 140;

    categories.forEach((cat, idx) => {
      const angle = (idx / (categories.length || 1)) * 2 * Math.PI - Math.PI / 2;
      const x = centerX + Math.cos(angle) * catRadius;
      const y = centerY + Math.sin(angle) * catRadius;

      calculatedNodes.push({
        id: `cat-${cat}`,
        type: 'category',
        label: cat,
        x,
        y,
        radius: 24,
        color: '#A855F7'
      });
    });

    // 2. Source Nodes placed around their category
    const sourceRadius = 240;
    sources.forEach((src, idx) => {
      const isSelected = selectedSourceIds.includes(src.id);
      const angle = (idx / (sources.length || 1)) * 2 * Math.PI;
      const x = centerX + Math.cos(angle) * sourceRadius;
      const y = centerY + Math.sin(angle) * sourceRadius;

      const isYoutube = src.type === 'youtube';
      calculatedNodes.push({
        id: src.id,
        type: src.type,
        label: src.title,
        coordinate: src.coordinate,
        badge: src.badge,
        category: src.category,
        snippet: src.snippet,
        url: src.url,
        selected: isSelected,
        x,
        y,
        radius: isSelected ? 20 : 16,
        color: isYoutube ? '#EF4444' : '#00F0FF'
      });

      // Edge from category to source
      calculatedEdges.push({
        from: `cat-${src.category}`,
        to: src.id,
        color: '#2E384D',
        dashed: true
      });
    });

    // 3. Synthesis Anchor Nodes
    synthesisLines.forEach((syn, idx) => {
      if (!selectedSourceIds.includes(syn.sourceId)) return;
      const srcNode = calculatedNodes.find((n) => n.id === syn.sourceId);
      if (!srcNode) return;

      const anchorAngle = idx * 1.2;
      const anchorDistance = 60;
      const x = srcNode.x + Math.cos(anchorAngle) * anchorDistance;
      const y = srcNode.y + Math.sin(anchorAngle) * anchorDistance;

      const anchorId = `anchor-${syn.id}`;
      calculatedNodes.push({
        id: anchorId,
        type: 'anchor',
        label: syn.citation,
        text: syn.text,
        sourceId: syn.sourceId,
        x,
        y,
        radius: 12,
        color: '#F59E0B'
      });

      // Edge from source to anchor
      calculatedEdges.push({
        from: syn.sourceId,
        to: anchorId,
        color: '#F59E0B',
        dashed: false
      });
    });

    return { nodes: calculatedNodes, edges: calculatedEdges };
  }, [sources, synthesisLines, selectedSourceIds]);

  // Filter nodes based on search & media filter
  const filteredNodes = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    return nodes.filter((node) => {
      if (filterType !== 'all') {
        if (filterType === 'pdf' && node.type !== 'pdf') return false;
        if (filterType === 'youtube' && node.type !== 'youtube') return false;
        if (filterType === 'anchor' && node.type !== 'anchor') return false;
      }
      if (query) {
        const matchLabel = node.label?.toLowerCase().includes(query);
        const matchCoord = node.coordinate?.toLowerCase().includes(query);
        const matchSnippet = node.snippet?.toLowerCase().includes(query);
        const matchText = node.text?.toLowerCase().includes(query);
        return matchLabel || matchCoord || matchSnippet || matchText;
      }
      return true;
    });
  }, [nodes, searchQuery, filterType]);

  const filteredNodeIds = new Set(filteredNodes.map((n) => n.id));

  // Mouse pan handlers
  const handleMouseDown = (e) => {
    if (e.target.tagName === 'svg' || e.target.tagName === 'g') {
      setIsDragging(true);
      setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    }
  };

  const handleMouseMove = (e) => {
    if (isDragging) {
      setPan({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleResetZoom = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setSelectedNode(null);
  };

  return (
    <div className="h-full bg-[#0C0E15]/85 border border-[#202738] rounded-2xl flex flex-col backdrop-blur-xl overflow-hidden relative shadow-2xl">
      {/* Graph Toolbar */}
      <div className="p-4 border-b border-[#1E2434] bg-[#10131C]/90 flex flex-wrap items-center justify-between gap-3 z-10">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-cyan-950/60 border border-cyan-500/40 text-cyan-400">
            <Network className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              Multimodal Coordinate Knowledge Graph
              <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-[#161B26] text-cyan-300 border border-cyan-500/30">
                {nodes.length} Nodes &bull; {edges.length} Links
              </span>
            </h3>
            <p className="text-xs text-gray-400">Interactive topology mapping deterministic citation vectors</p>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search graph nodes..."
              className="bg-[#141824] border border-[#262E40] focus:border-cyan-400 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-gray-400 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1 bg-[#0E1119] p-1 rounded-xl border border-[#1E2434]">
            <button
              type="button"
              onClick={() => setFilterType('all')}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                filterType === 'all' ? 'bg-cyan-600 text-white font-semibold' : 'text-gray-400'
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setFilterType('pdf')}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                filterType === 'pdf' ? 'bg-cyan-600 text-white font-semibold' : 'text-gray-400'
              }`}
            >
              PDFs
            </button>
            <button
              type="button"
              onClick={() => setFilterType('youtube')}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                filterType === 'youtube' ? 'bg-red-600 text-white font-semibold' : 'text-gray-400'
              }`}
            >
              YouTube
            </button>
            <button
              type="button"
              onClick={() => setFilterType('anchor')}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                filterType === 'anchor' ? 'bg-amber-600 text-white font-semibold' : 'text-gray-400'
              }`}
            >
              Anchors
            </button>
          </div>

          {/* Zoom Controls */}
          <div className="flex items-center gap-1 bg-[#0E1119] p-1 rounded-xl border border-[#1E2434]">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.5, z + 0.2))}
              className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-[#1A202E]"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.5, z - 0.2))}
              className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-[#1A202E]"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleResetZoom}
              className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-[#1A202E]"
              title="Reset View"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* SVG Canvas Area */}
      <div
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        className="flex-1 relative cursor-grab active:cursor-grabbing overflow-hidden bg-[#07090E]"
      >
        <svg
          viewBox="0 0 800 550"
          className="w-full h-full select-none"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: 'center center',
            transition: isDragging ? 'none' : 'transform 0.15s ease-out'
          }}
        >
          <defs>
            <radialGradient id="graphGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#00F0FF" stopOpacity="0.15" />
              <stop offset="100%" stopColor="transparent" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Ambient Glow */}
          <circle cx="400" cy="275" r="280" fill="url(#graphGlow)" />

          {/* Edges */}
          <g>
            {edges.map((edge, idx) => {
              const fromNode = nodes.find((n) => n.id === edge.from);
              const toNode = nodes.find((n) => n.id === edge.to);
              if (!fromNode || !toNode) return null;
              if (!filteredNodeIds.has(fromNode.id) && !filteredNodeIds.has(toNode.id)) return null;

              const isHighlighted =
                selectedNode && (selectedNode.id === fromNode.id || selectedNode.id === toNode.id);

              return (
                <line
                  key={`edge-${idx}`}
                  x1={fromNode.x}
                  y1={fromNode.y}
                  x2={toNode.x}
                  y2={toNode.y}
                  stroke={isHighlighted ? '#F59E0B' : edge.color}
                  strokeWidth={isHighlighted ? 2.5 : edge.dashed ? 1 : 1.5}
                  strokeDasharray={edge.dashed ? '4,4' : undefined}
                  opacity={isHighlighted ? 1 : 0.6}
                />
              );
            })}
          </g>

          {/* Nodes */}
          <g>
            {nodes.map((node) => {
              const isFilteredOut = !filteredNodeIds.has(node.id);
              const isSelected = selectedNode?.id === node.id;
              const isCategory = node.type === 'category';
              const isAnchor = node.type === 'anchor';
              const isYoutube = node.type === 'youtube';
              const isPdf = node.type === 'pdf';

              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedNode(node);
                  }}
                  className="cursor-pointer group"
                  opacity={isFilteredOut ? 0.2 : 1}
                >
                  {/* Outer Pulsing Ring if Selected */}
                  {isSelected && (
                    <circle
                      r={node.radius + 8}
                      fill="none"
                      stroke={node.color}
                      strokeWidth="2"
                      className="animate-ping"
                    />
                  )}

                  {/* Node Circle */}
                  <circle
                    r={node.radius}
                    fill={isSelected ? node.color : '#10131B'}
                    stroke={node.color}
                    strokeWidth={isSelected ? 3 : 2}
                    className="transition-all duration-200 group-hover:scale-110"
                  />

                  {/* Icon or Inner Dot */}
                  {isCategory ? (
                    <circle r="4" fill="#A855F7" />
                  ) : isAnchor ? (
                    <circle r="3.5" fill="#F59E0B" />
                  ) : isYoutube ? (
                    <polygon points="-3,-4 -3,4 4,0" fill="#EF4444" />
                  ) : (
                    <rect x="-4" y="-4" width="8" height="8" rx="2" fill="#00F0FF" />
                  )}

                  {/* Node Label */}
                  <text
                    y={node.radius + 14}
                    textAnchor="middle"
                    fill={isSelected ? '#FFFFFF' : '#9CA3AF'}
                    fontSize={isCategory ? '11px' : '9px'}
                    fontWeight={isCategory || isSelected ? 'bold' : 'normal'}
                    className="select-none pointer-events-none drop-shadow"
                  >
                    {isAnchor ? `[${node.label}]` : node.label.length > 22 ? node.label.slice(0, 20) + '...' : node.label}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>

        {/* Selected Node Details Drawer */}
        {selectedNode && (
          <div className="absolute bottom-4 left-4 right-4 max-w-lg mx-auto bg-[#121520]/95 border border-cyan-500/40 rounded-2xl p-4 shadow-2xl backdrop-blur-xl animate-fadeIn z-20 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: selectedNode.color }}
                />
                <span className="text-xs font-mono font-bold uppercase text-white">
                  {selectedNode.type} Node
                </span>
                {selectedNode.coordinate && (
                  <span className="text-[11px] font-mono text-cyan-300 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-500/30">
                    {selectedNode.coordinate}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelectedNode(null)}
                className="text-xs text-gray-400 hover:text-white"
              >
                Close &times;
              </button>
            </div>

            <h4 className="text-sm font-semibold text-white">{selectedNode.label}</h4>

            {selectedNode.snippet && (
              <p className="text-xs text-gray-300 line-clamp-2 leading-relaxed">
                {selectedNode.snippet}
              </p>
            )}

            {selectedNode.text && (
              <p className="text-xs text-amber-200 line-clamp-2 leading-relaxed italic">
                "{selectedNode.text}"
              </p>
            )}

            {/* Jump to Studio Evidence Card Button */}
            {(selectedNode.type === 'pdf' || selectedNode.type === 'youtube' || selectedNode.sourceId) && (
              <div className="pt-2 border-t border-[#202738] flex items-center justify-between">
                <span className="text-[11px] text-gray-400 font-mono">
                  Linked 1-to-1 with Evidence Vault
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const targetId = selectedNode.sourceId || selectedNode.id;
                    onJumpToSource(targetId);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-gradient-to-r from-cyan-500 to-blue-600 text-black shadow-[0_0_10px_rgba(0,240,255,0.3)] hover:scale-105 transition-transform"
                >
                  <span>Jump to Studio Card</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
