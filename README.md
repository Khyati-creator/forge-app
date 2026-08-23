# Forge — Multimodal Knowledge Synthesis Engine

<div align="center">
  <h3>Continuous Multimodal Knowledge Synthesis with Deterministic Coordinate Grounding</h3>
  <p>Production-Grade In-Browser PDF Parsing, YouTube Ingestion, Dynamic AI & Built-in Synthesis, Interactive Coordinate Knowledge Graph, and Cross-Modal Telemetry.</p>
</div>

---

## ⚡ Overview

**Forge** is a fully functional, production-ready web application built in **React (Vite)** with **Tailwind CSS** and **Lucide Icons**. It solves the core problem of AI summarization by combining YouTube video transcripts and PDF document extractions into a seamless, flowing prose synthesis where every single statement is deterministically anchored with interactive coordinates (e.g., `[YouTube 10:16]`, `[CDC Guide p.2]`, `[PDF p.7]`).

---

## 🎨 Theme & Visual Identity

- **Canvas Background:** Dark Obsidian (`#08090C`) with subtle cyan & purple ambient radial glows.
- **Card Containers:** Dark Obsidian-Slate glassmorphism (`#12141A` / `#1A1D24`) with borders (`#252A34`).
- **Accent Palettes & Gradients:**
  - **Electric Cyan / Blue:** `#00F0FF` / `#3B82F6`
  - **Vivid Violet / Purple:** `#A855F7` / `#8B5CF6`
  - **Warm Amber / Electric Orange:** `#F59E0B` / `#F97316`
- **Navbar Logo:** Glowing 3D-style isometric cube with a stylized gradient 'F' and glowing file badges emerging from the top.

---

## 🏗️ Architecture & File Structure

```
forge-app/
├── src/
│   ├── services/
│   │   ├── storageService.js    # Persistent LocalStorage, presets (Sleep, AI, Climate), JSON backup/restore
│   │   ├── pdfService.js        # Real in-browser PDF/Doc parser (pdfjs-dist), page chunking & coordinate generation
│   │   ├── youtubeService.js    # URL parser, timestamp math, thumbnail extraction & transcript segmenter
│   │   └── synthesisEngine.js   # Multi-modal synthesis engine (Built-in + Google Gemini & OpenAI API support)
│   ├── data/
│   │   └── mockSources.js       # Initial seed dataset with line-by-line synthesis
│   ├── components/
│   │   ├── Navbar.jsx           # 3D isometric cube logo, search bar with fuzzy search, filters, engine status
│   │   ├── Sidebar.jsx          # Workspace navigation, telemetry, domain pack switcher, "+ New Source" button
│   │   ├── SourceCard.jsx       # Glassmorphic evidence card with YouTube thumbnails, in-app preview, edit & delete
│   │   ├── SourceVault.jsx      # Left canvas managing multimodal evidence cards with bulk actions & filters
│   │   ├── BriefBuilder.jsx     # Right drawer rendering continuous narrative with synthesis controls & tone selector
│   │   ├── CitationChip.jsx     # Interactive coordinate pill linking to left cards
│   │   ├── NewSourceModal.jsx   # Multi-tab ingestion: PDF upload, YouTube parser, raw text, domain presets
│   │   ├── EditSourceModal.jsx  # Source editor for coordinates, quotes, and metadata
│   │   ├── MediaPreviewModal.jsx# In-app timestamped YouTube player and document reader
│   │   ├── ExportModal.jsx      # Export hub for Markdown, clean HTML, Print/PDF, and JSON data
│   │   ├── GraphView.jsx        # Interactive SVG/Canvas Coordinate Knowledge Graph
│   │   ├── AnalyticsView.jsx    # Cross-modal synthesis telemetry & anchor verification dashboard
│   │   ├── SettingsView.jsx     # AI provider setup (Gemini / OpenAI API keys), synthesis defaults & backups
│   │   └── Icons.jsx            # Custom YouTube & Brand SVGs
│   ├── App.jsx                  # Main application controller with reactive state & persistence
│   ├── main.jsx                 # React root entry point
│   └── index.css                # Glassmorphism classes, animations, scrollbar styling
├── index.html                   # HTML template with favicon & typography
├── package.json                 # Dependencies & scripts
├── tailwind.config.js           # Obsidian color palette & glowing drop shadows
├── postcss.config.js
├── vite.config.js
├── build.bat                    # Windows production build script
├── dev.bat                      # Windows dev server launcher
└── README.md
```

---

## 🚀 Fully Functional Features

1. **65% / 35% Dual-Pane Synthesis Studio:**
   - **65% Left Canvas (SourceVault):** Displays multimodal evidence cards with selection checkboxes, document badges, expandable extracted context, direct link buttons, and in-app media previews.
   - **35% Right Drawer (BriefBuilder):** Renders continuous flowing narrative prose with embedded coordinate badges, tone selector, and prompt focus options.

2. **Real Client-Side PDF Document Ingestion:**
   - Drag-and-drop or upload actual `.pdf`, `.txt`, or `.md` files directly in your browser.
   - Powered by `pdfjs-dist` to extract pages, calculate page coordinates (`PDF p.1`, `PDF p.2`), generate snippets, and auto-chunk into citeable evidence cards.

3. **YouTube Video & Timestamped Transcript Parsing:**
   - Ingest YouTube links with automated thumbnail generation, timestamp parameter extraction (`t=120s`, `t=2m30s`), and embedded in-app player with autoplay starting at exact timestamp coordinates.
   - Paste video transcripts to auto-segment into multiple coordinate-anchored evidence entries.

4. **Dynamic AI & Built-in Synthesis Engine:**
   - **Built-in Synthesizer:** Zero-setup offline neural synthesis pipeline that weaves evidence into coherent narrative prose across multiple tones (Executive Brief, Academic Literature, Strategic Action Plan, Concise).
   - **Google Gemini & OpenAI Integration:** Add your Gemini API Key (`gemini-2.5-flash`, `gemini-1.5-pro`) or OpenAI Key (`gpt-4o`) in Settings to generate LLM-powered multimodal briefs with strict deterministic grounding.

5. **Interactive Coordinate Knowledge Graph:**
   - Visualizes deterministic links between evidence sources, categories, and synthesis anchors.
   - Supports pan, zoom, node search, filtering by modality, and click-to-jump to evidence cards in the Studio.

6. **Cross-Modal Telemetry & Verification Analytics:**
   - Real-time calculations: Modality ratio (PDFs vs YouTube vs Notes), word/token count, reading time, citation density, domain distribution, and 100% deterministic anchor verification registry.

7. **Persistent Storage & Workspace Backup:**
   - Auto-saves all sources, synthesis statements, and settings to browser `localStorage`.
   - Export full workspace as JSON backup or restore from JSON files.
   - Switch between curated Domain Knowledge Packs (Sleep Science, Frontier AI & LLMs, Clean Tech & Energy).

8. **Executive Export Hub:**
   - Copy brief or download as formatted Markdown (`.md`), clean self-contained HTML, Printable PDF view, or structured JSON data.

---

## 🛠️ Quick Start & Local Development

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 3. Build for Production
```bash
npm run build
```
The optimized static build will be generated in `dist/`.

---

## 📦 Windows Quick Launchers
- **`dev.bat`** &mdash; Starts the Vite development server.
- **`build.bat`** &mdash; Builds the production bundle.
- **`install.bat`** &mdash; Installs all dependencies.
