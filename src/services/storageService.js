/**
 * storageService.js
 * Manages persistent storage in localStorage with presets, backup export/import,
 * and workspace state management.
 */

import { initialSources, lineByLineSynthesis } from '../data/mockSources';

export const DOMAIN_PRESETS = {
  sleep_neuroscience: {
    id: 'sleep_neuroscience',
    name: 'Sleep & Neuroscience',
    description: 'Circadian biology, cognitive consolidation, and slow-wave sleep mechanisms.',
    sources: initialSources,
    synthesis: lineByLineSynthesis
  },
  ai_frontier: {
    id: 'ai_frontier',
    name: 'Frontier AI & LLM Systems',
    description: 'Mixture of Experts, multimodal reasoning, context caching, and test-time compute.',
    sources: [
      {
        id: 'pdf-attention-paper',
        type: 'pdf',
        title: 'Attention Is All You Need (Transformer Architecture Review)',
        fileName: 'Attention_Is_All_You_Need_1706.03762.pdf',
        url: 'https://arxiv.org/abs/1706.03762',
        badge: 'PDF Document • Page 3',
        coordinate: 'Attention p.3',
        snippet: 'The Transformer model relies entirely on self-attention mechanisms to compute representations of its input and output without using sequence-aligned RNNs or convolution.',
        fullText: 'Multi-Head Attention allows the model to jointly attend to information from different representation subspaces at different positions. Scaled dot-product attention computes compatibility scores divided by sqrt(d_k) before softmax normalization.',
        selected: true,
        category: 'AI & Machine Learning'
      },
      {
        id: 'pdf-scaling-laws',
        type: 'pdf',
        title: 'Empirical Scaling Laws for Neural Language Models',
        fileName: 'Scaling_Laws_OpenAI_2020.pdf',
        url: 'https://arxiv.org/abs/2001.08361',
        badge: 'PDF Document • Page 5',
        coordinate: 'Scaling p.5',
        snippet: 'Language model performance follows power-law relationships spanning more than seven orders of magnitude with respect to parameter count, dataset size, and compute budget.',
        fullText: 'Loss scales as a power law with compute, dataset size, and model size. Larger models are significantly more sample efficient: a larger model trained on fewer steps outperforms a smaller model on equivalent compute.',
        selected: true,
        category: 'AI & Machine Learning'
      },
      {
        id: 'yt-ilya-seminar',
        type: 'youtube',
        title: 'Building AGI & What Lies Ahead — Ilya Sutskever',
        url: 'https://www.youtube.com/watch?v=13CZPWmke6A&t=420s',
        badge: 'YouTube Video • 07:00',
        coordinate: 'YouTube 07:00',
        snippet: 'Next token prediction when pushed to extreme scale forces the neural network to develop an internal world model of the physical, psychological, and logical reality generating those tokens.',
        fullText: 'Predicting the next token is not mere statistical regurgitation. To predict what comes next in literature, physics, or conversation with extreme accuracy, the model must understand the underlying generative mechanics of reality.',
        selected: true,
        category: 'AI & Machine Learning'
      },
      {
        id: 'yt-karpathy-intro',
        type: 'youtube',
        title: 'Intro to Large Language Models & AI Systems — Andrej Karpathy',
        url: 'https://www.youtube.com/watch?v=zjkBMFhNj_g&t=845s',
        badge: 'YouTube Video • 14:05',
        coordinate: 'YouTube 14:05',
        snippet: 'Modern LLMs operate as the CPU of a new operating system, where context windows serve as RAM and external tools and vector databases serve as the disk subsystem.',
        fullText: 'The LLM OS architecture: The transformer core coordinates memory (context window), filesystem access (retrieval augmented generation), network access (APIs and browsers), and execution environments.',
        selected: true,
        category: 'AI Architecture'
      }
    ],
    synthesis: [
      {
        id: 'line-ai-1',
        sourceId: 'pdf-attention-paper',
        text: 'The foundational Transformer architecture discards recurrence in favor of multi-head self-attention mechanisms that dynamically compute global sequence dependencies in parallel.',
        citation: 'Attention p.3'
      },
      {
        id: 'line-ai-2',
        sourceId: 'pdf-scaling-laws',
        text: 'Across compute regimes spanning over seven orders of magnitude, model performance scales as predictable power laws where larger parameter models demonstrate superior sample efficiency.',
        citation: 'Scaling p.5'
      },
      {
        id: 'line-ai-3',
        sourceId: 'yt-ilya-seminar',
        text: 'At extreme capacity, next-token prediction transitions from surface statistical modeling into the formation of coherent internal world models representing reality.',
        citation: 'YouTube 07:00'
      },
      {
        id: 'line-ai-4',
        sourceId: 'yt-karpathy-intro',
        text: 'In practical production deployments, the transformer acts as an intelligent operating system kernel coordinating context window RAM with external retrieval memory subsystems.',
        citation: 'YouTube 14:05'
      }
    ]
  },
  climate_energy: {
    id: 'climate_energy',
    name: 'Clean Tech & Grid Physics',
    description: 'Long-duration grid storage, photovoltaic efficiency limits, and fusion thermodynamics.',
    sources: [
      {
        id: 'pdf-nrel-pv',
        type: 'pdf',
        title: 'NREL Photovoltaic Energy Efficiency & Tandem Perovskites',
        fileName: 'NREL_PV_Efficiency_Limits_2025.pdf',
        url: 'https://www.nrel.gov/pv/cell-efficiency.html',
        badge: 'PDF Document • Page 11',
        coordinate: 'NREL p.11',
        snippet: 'Silicon-perovskite tandem cells break past the Shockley-Queisser single-junction theoretical limit of 33.7%, achieving lab test efficiencies surpassing 34.6%.',
        fullText: 'Tandem architectures stack a wide-bandgap perovskite top cell absorbing blue photons over a narrow-bandgap silicon bottom cell absorbing infrared spectrum, drastically reducing thermalization losses.',
        selected: true,
        category: 'Clean Energy & Grid'
      },
      {
        id: 'yt-grid-battery',
        type: 'youtube',
        title: 'How Iron-Air Batteries Solve Multi-Day Renewable Grid Storage',
        url: 'https://www.youtube.com/watch?v=s_2_Vp4eS40&t=180s',
        badge: 'YouTube Video • 03:00',
        coordinate: 'YouTube 03:00',
        snippet: 'Iron-air battery chemistry utilizes reversible rust oxidation to provide 100+ hours of continuous discharge storage at one-tenth the capital expenditure of lithium-ion systems.',
        fullText: 'During discharge, the battery inhales oxygen from air and converts metallic iron into rust, releasing electrons. During charging, electricity reverses the reaction, converting rust back to iron and exhaling oxygen.',
        selected: true,
        category: 'Clean Energy & Grid'
      }
    ],
    synthesis: [
      {
        id: 'line-cl-1',
        sourceId: 'pdf-nrel-pv',
        text: 'Silicon-perovskite tandem architectures surpass single-junction thermodynamic limits by layering complementary bandgaps to capture distinct photon wavelengths.',
        citation: 'NREL p.11'
      },
      {
        id: 'line-cl-2',
        sourceId: 'yt-grid-battery',
        text: 'For seasonal and multi-day grid resilience, reversible iron-air oxidation chemistries deliver over 100 hours of continuous storage at a fraction of lithium infrastructure costs.',
        citation: 'YouTube 03:00'
      }
    ]
  }
};

const STORAGE_KEYS = {
  SOURCES: 'forge_sources_v2',
  SYNTHESIS: 'forge_synthesis_v2',
  SETTINGS: 'forge_settings_v2',
  ACTIVE_PRESET: 'forge_active_preset_v2',
  HISTORY: 'forge_history_v2'
};

export const DEFAULT_SETTINGS = {
  provider: 'builtin', // 'builtin' | 'gemini' | 'openai' | 'ollama'
  geminiApiKey: '',
  geminiModel: 'gemini-2.5-flash',
  openaiApiKey: '',
  openaiModel: 'gpt-4o',
  ollamaEndpoint: 'http://localhost:11434',
  synthesisTone: 'executive', // 'executive' | 'academic' | 'strategic' | 'concise'
  autoScroll: true,
  highlightDurationMs: 3500,
  citationStyle: 'standard' // 'standard' | 'formal' | 'compact'
};

export function loadSources() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SOURCES);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Failed to load sources from storage:', e);
  }
  return initialSources;
}

export function saveSources(sources) {
  try {
    localStorage.setItem(STORAGE_KEYS.SOURCES, JSON.stringify(sources));
  } catch (e) {
    console.error('Failed to save sources:', e);
  }
}

export function loadSynthesis() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SYNTHESIS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Failed to load synthesis from storage:', e);
  }
  return lineByLineSynthesis;
}

export function saveSynthesis(synthesis) {
  try {
    localStorage.setItem(STORAGE_KEYS.SYNTHESIS, JSON.stringify(synthesis));
  } catch (e) {
    console.error('Failed to save synthesis:', e);
  }
}

export function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (raw) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    }
  } catch (e) {
    console.error('Failed to load settings:', e);
  }
  return DEFAULT_SETTINGS;
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save settings:', e);
  }
}

export function loadActivePreset() {
  try {
    return localStorage.getItem(STORAGE_KEYS.ACTIVE_PRESET) || 'sleep_neuroscience';
  } catch {
    return 'sleep_neuroscience';
  }
}

export function saveActivePreset(presetKey) {
  try {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_PRESET, presetKey);
  } catch (e) {
    console.error('Failed to save active preset:', e);
  }
}

export function exportWorkspaceJSON(sources, synthesisLines, settings) {
  const payload = {
    app: 'Forge Multimodal Knowledge Synthesis Engine',
    version: '2.0.0',
    exportedAt: new Date().toISOString(),
    settings: {
      provider: settings.provider,
      synthesisTone: settings.synthesisTone,
      citationStyle: settings.citationStyle
    },
    sources,
    synthesisLines
  };
  return JSON.stringify(payload, null, 2);
}

export function importWorkspaceJSON(jsonString) {
  try {
    const parsed = JSON.parse(jsonString);
    if (!parsed || !Array.isArray(parsed.sources)) {
      throw new Error('Invalid Forge workspace file structure.');
    }
    return {
      sources: parsed.sources,
      synthesisLines: Array.isArray(parsed.synthesisLines) ? parsed.synthesisLines : []
    };
  } catch (e) {
    throw new Error('Malformed JSON workspace file: ' + e.message);
  }
}
