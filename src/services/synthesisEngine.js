/**
 * synthesisEngine.js
 * Multi-Modal Knowledge Synthesis Engine
 * Provides both an autonomous built-in heuristic synthesizer and direct AI LLM
 * integration (Google Gemini API & OpenAI API) for 100% deterministically grounded briefs.
 */

/**
 * Main synthesis entry point
 * @param {Array<Object>} selectedSources - The list of active, checked source objects
 * @param {Object} options - { tone, focusPrompt, settings }
 * @returns {Promise<Array<{id: string, sourceId: string, text: string, citation: string}>>}
 */
export async function generateSynthesis(selectedSources, options = {}) {
  const { tone = 'executive', focusPrompt = '', settings = {} } = options;

  if (!selectedSources || selectedSources.length === 0) {
    return [];
  }

  // 1. Check if Gemini API is configured
  if (settings.provider === 'gemini' && settings.geminiApiKey) {
    try {
      const result = await generateGeminiSynthesis(selectedSources, tone, focusPrompt, settings);
      if (result && result.length > 0) return result;
    } catch (err) {
      console.warn('Gemini synthesis failed, falling back to built-in engine:', err);
    }
  }

  // 2. Check if OpenAI API is configured
  if (settings.provider === 'openai' && settings.openaiApiKey) {
    try {
      const result = await generateOpenAISynthesis(selectedSources, tone, focusPrompt, settings);
      if (result && result.length > 0) return result;
    } catch (err) {
      console.warn('OpenAI synthesis failed, falling back to built-in engine:', err);
    }
  }

  // 3. High-Fidelity Built-in Autonomous Synthesizer
  return generateBuiltinSynthesis(selectedSources, tone, focusPrompt);
}

/**
 * Built-in Autonomous Multi-Modal Synthesizer
 * Connects evidence from selected sources into a flowing, cohesive narrative.
 */
export function generateBuiltinSynthesis(selectedSources, tone = 'executive', focusPrompt = '') {
  const transitions = {
    executive: [
      'Empirical analysis confirms that',
      'In parallel, clinical findings demonstrate that',
      'From a systems perspective,',
      'Crucially, comparative data reveals that',
      'Synthesizing across active modalities,',
      'Furthermore, operational guidelines indicate that'
    ],
    academic: [
      'Primary literature substantiates that',
      'Corroborating observational studies,',
      'Mechanistic evaluation indicates that',
      'At the structural level,',
      'Cross-domain synthesis demonstrates that',
      'In direct alignment with foundational models,'
    ],
    strategic: [
      'Strategic prioritization requires noting that',
      'Direct operational leverage stems from the principle that',
      'To mitigate downstream systemic degradation,',
      'Architectural benchmarks establish that',
      'As an immediate actionable protocol,',
      'Finally, sustained optimization depends on ensuring that'
    ],
    concise: [
      'Evidence verifies that',
      'Concurrently,',
      'Mechanistically,',
      'In contrast,',
      'Synthesized output demonstrates that',
      'Key takeaway:'
    ]
  };

  const activeTransitions = transitions[tone] || transitions.executive;

  return selectedSources.map((source, index) => {
    const rawSnippet = (source.snippet || source.fullText || source.title || '').trim();
    const transition = activeTransitions[index % activeTransitions.length];
    
    // Clean up snippet to form a flowing sentence
    let cleanText = rawSnippet;
    // Remove leading bullet points or numbers
    cleanText = cleanText.replace(/^[\s•\-\d.)]+/, '');
    // Ensure lowercase start if following a transition
    if (transition.endsWith('that') && cleanText.length > 0) {
      cleanText = cleanText.charAt(0).toLowerCase() + cleanText.slice(1);
    }
    // Remove trailing period if present so we can control punctuation
    cleanText = cleanText.replace(/\.+$/, '');

    // Form synthesized statement
    let synthesizedStatement = `${transition} ${cleanText}.`;

    // Tone-specific tailoring
    if (tone === 'concise') {
      synthesizedStatement = `${cleanText}.`;
    }

    return {
      id: `syn-${source.id}-${Date.now()}-${index}`,
      sourceId: source.id,
      text: synthesizedStatement,
      citation: source.coordinate || (source.type === 'pdf' ? 'PDF Doc' : 'YouTube')
    };
  });
}

/**
 * Google Gemini API Synthesizer
 */
async function generateGeminiSynthesis(selectedSources, tone, focusPrompt, settings) {
  const apiKey = settings.geminiApiKey;
  const model = settings.geminiModel || 'gemini-2.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const prompt = buildLlmPrompt(selectedSources, tone, focusPrompt);

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.3,
        responseMimeType: 'application/json'
      }
    })
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API Error (${response.status}): ${errText}`);
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Empty response from Gemini API');

  return parseLlmSynthesisResponse(text, selectedSources);
}

/**
 * OpenAI API Synthesizer
 */
async function generateOpenAISynthesis(selectedSources, tone, focusPrompt, settings) {
  const apiKey = settings.openaiApiKey;
  const model = settings.openaiModel || 'gpt-4o';
  const url = 'https://api.openai.com/v1/chat/completions';

  const prompt = buildLlmPrompt(selectedSources, tone, focusPrompt);

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      temperature: 0.3,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: 'You are the Forge Multimodal Knowledge Synthesis Engine. You synthesize evidence sources into flowing, unified executive narrative prose with 100% deterministic coordinate grounding.'
        },
        { role: 'user', content: prompt }
      ]
    })
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`OpenAI API Error (${response.status}): ${errText}`);
  }

  const data = await response.json();
  const text = data.choices?.[0]?.message?.content;
  if (!text) throw new Error('Empty response from OpenAI API');

  return parseLlmSynthesisResponse(text, selectedSources);
}

/**
 * Prompt Builder for LLM Synthesis
 */
function buildLlmPrompt(selectedSources, tone, focusPrompt) {
  const sourcesPayload = selectedSources.map((s, idx) => ({
    sourceId: s.id,
    type: s.type,
    title: s.title,
    coordinate: s.coordinate,
    snippet: s.snippet,
    fullText: s.fullText
  }));

  return `
You are the Forge Knowledge Synthesis Engine. Your goal is to synthesize the provided multimodal evidence sources into a single, continuous, flowing narrative brief in the "${tone}" tone.

${focusPrompt ? `Special Focus / Guidance: "${focusPrompt}"` : ''}

Strict Rules:
1. Generate an array of synthesis lines. Each line MUST map to exactly ONE of the provided sourceIds.
2. The lines, when read sequentially, must form a smooth, professional, cohesive narrative prose (NOT a list of disjointed bullet points).
3. Do NOT include citation brackets in the "text" property; return the exact citation string in the "citation" property matching the source's coordinate.
4. Output MUST be valid JSON conforming to this schema:
{
  "lines": [
    {
      "sourceId": "string matching sourceId",
      "text": "Synthesized flowing prose sentence.",
      "citation": "Exact coordinate e.g. YouTube 10:16 or PDF p.7"
    }
  ]
}

Sources:
${JSON.stringify(sourcesPayload, null, 2)}
`;
}

/**
 * Parses and verifies LLM synthesis response against source IDs
 */
function parseLlmSynthesisResponse(rawJson, selectedSources) {
  const sourceMap = {};
  selectedSources.forEach((s) => {
    sourceMap[s.id] = s;
  });

  const parsed = JSON.parse(rawJson);
  const lines = Array.isArray(parsed) ? parsed : parsed.lines || [];

  return lines
    .filter((l) => l && l.sourceId && sourceMap[l.sourceId] && l.text)
    .map((l, index) => ({
      id: `llm-syn-${l.sourceId}-${index}-${Date.now()}`,
      sourceId: l.sourceId,
      text: l.text.trim(),
      citation: l.citation || sourceMap[l.sourceId]?.coordinate || 'Source'
    }));
}
