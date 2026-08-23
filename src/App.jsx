import React, { useState, useRef, useEffect } from 'react';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import SourceVault from './components/SourceVault';
import BriefBuilder from './components/BriefBuilder';
import NewSourceModal from './components/NewSourceModal';
import EditSourceModal from './components/EditSourceModal';
import MediaPreviewModal from './components/MediaPreviewModal';
import ExportModal from './components/ExportModal';
import GraphView from './components/GraphView';
import AnalyticsView from './components/AnalyticsView';
import SettingsView from './components/SettingsView';

import {
  loadSources,
  saveSources,
  loadSynthesis,
  saveSynthesis,
  loadSettings,
  saveSettings,
  loadActivePreset,
  saveActivePreset,
  DOMAIN_PRESETS
} from './services/storageService';
import { generateSynthesis } from './services/synthesisEngine';

export default function App() {
  // Multimodal Knowledge Pool & Settings State with LocalStorage Persistence
  const [sources, setSources] = useState(() => loadSources());
  const [synthesisLines, setSynthesisLines] = useState(() => loadSynthesis());
  const [settings, setSettings] = useState(() => loadSettings());
  const [activePreset, setActivePreset] = useState(() => loadActivePreset());

  // Search & Filtering State
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all'); // 'all' | 'pdf' | 'youtube'
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [selectedOnly, setSelectedOnly] = useState(false);

  // Navigation & Highlighting State
  const [highlightedSourceId, setHighlightedSourceId] = useState(null);
  const [activeTab, setActiveTab] = useState('studio'); // 'studio' | 'vault' | 'graph' | 'analytics' | 'settings'

  // Modals State
  const [isNewSourceModalOpen, setIsNewSourceModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [editingSource, setEditingSource] = useState(null);
  const [previewingSource, setPreviewingSource] = useState(null);

  // Generation Loading State
  const [isRegenerating, setIsRegenerating] = useState(false);

  // Card Refs for smooth scrolling & highlights
  const cardRefs = useRef({});

  // Auto-save sources to localStorage
  useEffect(() => {
    saveSources(sources);
  }, [sources]);

  // Auto-save synthesis lines to localStorage
  useEffect(() => {
    saveSynthesis(synthesisLines);
  }, [synthesisLines]);

  // Auto-save settings to localStorage
  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  // Auto-save active preset
  useEffect(() => {
    saveActivePreset(activePreset);
  }, [activePreset]);

  // IDs of currently checked/selected sources
  const selectedSourceIds = sources.filter((s) => s.selected).map((s) => s.id);

  // Toggle individual source selection
  const handleToggleSelect = (sourceId) => {
    setSources((prev) =>
      prev.map((src) => (src.id === sourceId ? { ...src, selected: !src.selected } : src))
    );
  };

  // Bulk selection actions
  const handleSelectAll = () => {
    setSources((prev) => prev.map((src) => ({ ...src, selected: true })));
  };

  const handleDeselectAll = () => {
    setSources((prev) => prev.map((src) => ({ ...src, selected: false })));
  };

  const handleInvertSelection = () => {
    setSources((prev) => prev.map((src) => ({ ...src, selected: !src.selected })));
  };

  const handleDeleteSelected = () => {
    const remaining = sources.filter((s) => !s.selected);
    setSources(remaining);
    setSynthesisLines((prev) => prev.filter((l) => remaining.some((s) => s.id === l.sourceId)));
  };

  const handleDeleteSource = (sourceId) => {
    setSources((prev) => prev.filter((s) => s.id !== sourceId));
    setSynthesisLines((prev) => prev.filter((l) => l.sourceId !== sourceId));
  };

  // Citation Chip Click Handler: Smoothly scroll to card and trigger amber glow
  const handleCitationClick = (sourceId) => {
    setHighlightedSourceId(sourceId);

    // If active tab is not studio or vault, switch back so card is visible
    if (activeTab !== 'studio' && activeTab !== 'vault') {
      setActiveTab('studio');
    }

    // Scroll to target card
    setTimeout(() => {
      const cardElement = cardRefs.current[sourceId];
      if (cardElement) {
        cardElement.scrollIntoView({
          behavior: 'smooth',
          block: 'center'
        });
      }
    }, 50);

    // Flash highlight
    const duration = settings.highlightDurationMs || 3500;
    setTimeout(() => {
      setHighlightedSourceId((curr) => (curr === sourceId ? null : curr));
    }, duration);
  };

  // Add new multimodal source & optional synthesis line
  const handleAddSource = (newSource, newSynthesisLine) => {
    setSources((prev) => [newSource, ...prev]);
    if (newSynthesisLine) {
      setSynthesisLines((prev) => [...prev, newSynthesisLine]);
    } else {
      // Auto-generate a synthesis line for the new source
      const autoLine = {
        id: `line-${newSource.id}-${Date.now()}`,
        sourceId: newSource.id,
        text: newSource.snippet,
        citation: newSource.coordinate
      };
      setSynthesisLines((prev) => [...prev, autoLine]);
    }
  };

  // Add multiple sources (from PDF chunking or YouTube transcript segmenter)
  const handleAddMultipleSources = (newSources) => {
    setSources((prev) => [...newSources, ...prev]);
    const newLines = newSources.map((s, idx) => ({
      id: `line-${s.id}-${Date.now()}-${idx}`,
      sourceId: s.id,
      text: s.snippet,
      citation: s.coordinate
    }));
    setSynthesisLines((prev) => [...prev, ...newLines]);
  };

  // Save edited source
  const handleSaveEditedSource = (updatedSource) => {
    setSources((prev) => prev.map((s) => (s.id === updatedSource.id ? updatedSource : s)));
    // Update citation references in synthesis lines if coordinate changed
    setSynthesisLines((prev) =>
      prev.map((l) =>
        l.sourceId === updatedSource.id ? { ...l, citation: updatedSource.coordinate } : l
      )
    );
  };

  // Dynamic Re-Synthesis Trigger
  const handleRegenerateSynthesis = async (options = {}) => {
    const activeSources = sources.filter((s) => s.selected);
    if (activeSources.length === 0) return;

    setIsRegenerating(true);
    try {
      const generated = await generateSynthesis(activeSources, {
        tone: options.tone || settings.synthesisTone,
        focusPrompt: options.focusPrompt || '',
        settings
      });

      if (generated && generated.length > 0) {
        setSynthesisLines(generated);
      }
    } catch (err) {
      console.error('Synthesis generation error:', err);
    } finally {
      setIsRegenerating(false);
    }
  };

  // Load Domain Preset Pack
  const handleLoadPreset = (presetId) => {
    const preset = DOMAIN_PRESETS[presetId];
    if (preset) {
      setSources(preset.sources);
      setSynthesisLines(preset.synthesis);
      setActivePreset(presetId);
    }
  };

  // Reset Workspace to Sample
  const handleResetWorkspace = () => {
    const defaultPreset = DOMAIN_PRESETS.sleep_neuroscience;
    setSources(defaultPreset.sources);
    setSynthesisLines(defaultPreset.synthesis);
    setActivePreset('sleep_neuroscience');
  };

  // Clear All Sources
  const handleClearAllSources = () => {
    setSources([]);
    setSynthesisLines([]);
  };

  // Restore Workspace from JSON file
  const handleRestoreWorkspace = (importedSources, importedSynthesis) => {
    setSources(importedSources);
    setSynthesisLines(importedSynthesis);
  };

  // Update Settings
  const handleUpdateSettings = (newSettings) => {
    setSettings(newSettings);
  };

  return (
    <div className="min-h-screen bg-[#08090C] text-gray-100 flex flex-col font-sans selection:bg-cyan-500/30 selection:text-cyan-200 relative overflow-hidden">
      {/* Background Ambient Radial Glows */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute -top-40 -left-40 w-[600px] h-[600px] bg-cyan-600/10 rounded-full blur-[140px]" />
        <div className="absolute top-1/3 -right-40 w-[650px] h-[650px] bg-purple-700/10 rounded-full blur-[160px]" />
        <div className="absolute -bottom-40 left-1/3 w-[600px] h-[600px] bg-amber-600/8 rounded-full blur-[150px]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#13182415_1px,transparent_1px),linear-gradient(to_bottom,#13182415_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
      </div>

      {/* Top Navigation Bar */}
      <Navbar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onOpenNewSourceModal={() => setIsNewSourceModalOpen(true)}
        sourcesCount={sources.length}
        activeCount={selectedSourceIds.length}
      />

      {/* Main Workspace Layout */}
      <div className="flex-1 flex overflow-hidden relative z-10">
        {/* Sleek Sidebar */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onOpenNewSourceModal={() => setIsNewSourceModalOpen(true)}
          sourcesCount={sources.length}
          selectedCount={selectedSourceIds.length}
          activePreset={activePreset}
          onLoadPreset={handleLoadPreset}
        />

        {/* Dynamic Center Canvas */}
        <main className="flex-1 p-3 sm:p-4 lg:p-6 overflow-hidden flex flex-col">
          {activeTab === 'studio' ? (
            /* 65% / 35% Split Synthesis Studio */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 h-full overflow-hidden">
              {/* Left 65% Canvas: Source Vault */}
              <div className="lg:col-span-7 xl:col-span-8 h-full overflow-hidden flex flex-col">
                <SourceVault
                  sources={sources}
                  searchQuery={searchQuery}
                  typeFilter={typeFilter}
                  setTypeFilter={setTypeFilter}
                  categoryFilter={categoryFilter}
                  setCategoryFilter={setCategoryFilter}
                  selectedOnly={selectedOnly}
                  setSelectedOnly={setSelectedOnly}
                  highlightedSourceId={highlightedSourceId}
                  onToggleSelect={handleToggleSelect}
                  onSelectAll={handleSelectAll}
                  onDeselectAll={handleDeselectAll}
                  onInvertSelection={handleInvertSelection}
                  onDeleteSelected={handleDeleteSelected}
                  onOpenPreview={(src) => setPreviewingSource(src)}
                  onEditSource={(src) => setEditingSource(src)}
                  onDeleteSource={handleDeleteSource}
                  cardRefs={cardRefs}
                  onOpenNewSourceModal={() => setIsNewSourceModalOpen(true)}
                  activePreset={activePreset}
                  onLoadPreset={handleLoadPreset}
                />
              </div>

              {/* Right 35% Drawer: Continuous Flowing Brief Builder */}
              <div className="lg:col-span-5 xl:col-span-4 h-full overflow-hidden flex flex-col">
                <BriefBuilder
                  synthesisLines={synthesisLines}
                  sources={sources}
                  selectedSourceIds={selectedSourceIds}
                  highlightedSourceId={highlightedSourceId}
                  onCitationClick={handleCitationClick}
                  onRegenerateSynthesis={handleRegenerateSynthesis}
                  isRegenerating={isRegenerating}
                  settings={settings}
                  onOpenExportModal={() => setIsExportModalOpen(true)}
                />
              </div>
            </div>
          ) : activeTab === 'vault' ? (
            /* Dedicated Full-Width Evidence Vault */
            <div className="h-full overflow-hidden flex flex-col">
              <SourceVault
                sources={sources}
                searchQuery={searchQuery}
                typeFilter={typeFilter}
                setTypeFilter={setTypeFilter}
                categoryFilter={categoryFilter}
                setCategoryFilter={setCategoryFilter}
                selectedOnly={selectedOnly}
                setSelectedOnly={setSelectedOnly}
                highlightedSourceId={highlightedSourceId}
                onToggleSelect={handleToggleSelect}
                onSelectAll={handleSelectAll}
                onDeselectAll={handleDeselectAll}
                onInvertSelection={handleInvertSelection}
                onDeleteSelected={handleDeleteSelected}
                onOpenPreview={(src) => setPreviewingSource(src)}
                onEditSource={(src) => setEditingSource(src)}
                onDeleteSource={handleDeleteSource}
                cardRefs={cardRefs}
                onOpenNewSourceModal={() => setIsNewSourceModalOpen(true)}
                activePreset={activePreset}
                onLoadPreset={handleLoadPreset}
              />
            </div>
          ) : activeTab === 'graph' ? (
            /* Interactive Coordinate Knowledge Graph */
            <GraphView
              sources={sources}
              synthesisLines={synthesisLines}
              selectedSourceIds={selectedSourceIds}
              onJumpToSource={(srcId) => {
                setActiveTab('studio');
                handleCitationClick(srcId);
              }}
            />
          ) : activeTab === 'analytics' ? (
            /* Cross-Modal Synthesis Telemetry Dashboard */
            <AnalyticsView
              sources={sources}
              synthesisLines={synthesisLines}
              selectedSourceIds={selectedSourceIds}
              onReturnToStudio={() => setActiveTab('studio')}
            />
          ) : (
            /* Engine Settings & AI Configuration */
            <SettingsView
              settings={settings}
              onUpdateSettings={handleUpdateSettings}
              sources={sources}
              synthesisLines={synthesisLines}
              onRestoreWorkspace={handleRestoreWorkspace}
              onResetWorkspace={handleResetWorkspace}
              onClearAllSources={handleClearAllSources}
            />
          )}
        </main>
      </div>

      {/* Modal Dialog: Ingestion of new multimodal sources */}
      <NewSourceModal
        isOpen={isNewSourceModalOpen}
        onClose={() => setIsNewSourceModalOpen(false)}
        onAddSource={handleAddSource}
        onAddMultipleSources={handleAddMultipleSources}
        onLoadPreset={handleLoadPreset}
      />

      {/* Modal Dialog: Edit existing source */}
      <EditSourceModal
        source={editingSource}
        isOpen={!!editingSource}
        onClose={() => setEditingSource(null)}
        onSave={handleSaveEditedSource}
      />

      {/* Modal Dialog: In-app media preview / YouTube player / Document reader */}
      <MediaPreviewModal
        source={previewingSource}
        isOpen={!!previewingSource}
        onClose={() => setPreviewingSource(null)}
      />

      {/* Modal Dialog: Executive Export Hub */}
      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        synthesisLines={synthesisLines}
        sources={sources}
        selectedSourceIds={selectedSourceIds}
      />
    </div>
  );
}
