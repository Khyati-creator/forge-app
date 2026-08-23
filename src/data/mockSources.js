/**
 * Forge - Multimodal Knowledge Synthesis Engine
 * Complete Pre-loaded Data with Direct Links and Line-by-Line Synthesis
 */

export const initialSources = [
  {
    id: "pdf-sleep-nih",
    type: "pdf",
    title: "Sleep Deprivation: Impact on Cognitive Performance (NIH Review)",
    fileName: "Sleep vs Cognitive Performance.pdf",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC2656292/",
    badge: "PDF Document • Page 7",
    coordinate: "PDF p.7",
    snippet: "Acute and chronic sleep restriction directly impairs working memory, sustained attention, and executive prefrontal cortex processing, causing measurable cognitive lapses and slowed reaction times.",
    fullText: "Prolonged wakefulness impairs attention, vigilance, and working memory. The prefrontal vulnerability hypothesis suggests sleep debt degrades executive prefrontal cortex processing, sustained attention, reaction speed, and divergent thinking while increasing risky decision-making.",
    selected: true,
    category: "Sleep & Neuroscience"
  },
  {
    id: "pdf-cdc-hygiene",
    type: "pdf",
    title: "Clinical Sleep Hygiene & Environmental Guidelines (CDC)",
    fileName: "cdc_216077_DS1.pdf",
    url: "https://stacks.cdc.gov/view/cdc/216077/cdc_216077_DS1.pdf",
    badge: "PDF Document • Page 2",
    coordinate: "CDC Guide p.2",
    snippet: "Maintaining a dark sleeping environment, a cool bedroom temperature between 60–67°F, and eliminating screen-based blue light 30 minutes before sleep prevents melatonin suppression and promotes sustained deep sleep cycles.",
    fullText: "How to improve your sleep: keep a consistent sleep schedule even on weekends. Evaluate your room: CDC recommends bedroom temperature between 60 and 67 degrees. Avoid caffeine, alcohol, and blue light from electronic devices before bedtime to prevent melatonin suppression.",
    selected: true,
    category: "Sleep & Neuroscience"
  },
  {
    id: "pdf-ai-edu",
    type: "pdf",
    title: "AI in Modern Education Systems (Comprehensive Knowledge Brief)",
    fileName: "AI_in_Education_Guide.pdf",
    url: "https://stacks.cdc.gov/view/cdc/216077/cdc_216077_DS1.pdf",
    badge: "PDF Document • Pillar 1 & 2",
    coordinate: "AI Guide p.2-3",
    snippet: "AI learning assistants enable slow learners to achieve up to 54% higher test scores through adaptive difficulty, while generative ideation tools increase unique creative concepts by 40%.",
    fullText: "Assisting slow learners: individual learning pace and adaptive difficulty engines help struggling students achieve up to 54% higher test scores. Creative explosion: generative AI removes technical barriers, enabling students to brainstorm 40% more unique and creative concepts and prototype in minutes.",
    selected: false,
    category: "AI & Education"
  },
  {
    id: "yt-matt-walker",
    type: "youtube",
    title: "Why Sleep Matters Now More Than Ever — Dr. Matt Walker (TED)",
    url: "https://www.youtube.com/watch?v=GFpciGYBELo&t=252s",
    badge: "YouTube Video • 04:12",
    coordinate: "YouTube 04:12",
    snippet: "Sleep is not an optional lifestyle luxury. Deep NREM slow-wave sleep acts as a memory consolidation engine, moving information from short-term vulnerable storage to long-term structural brain memory.",
    fullText: "Sleep health and immune health: less than 7 hours sleep increases infection risk. NREM slow-wave sleep acts as a memory consolidation file transfer mechanism. Sleep also enhances creativity, emotional first aid, appetite regulation (leptin and ghrelin), and prevents cognitive fatigue.",
    selected: true,
    category: "Sleep & Neuroscience"
  },
  {
    id: "yt-huberman-lab",
    type: "youtube",
    title: "Master Your Sleep & Be More Alert When Awake — Huberman Lab",
    url: "https://www.youtube.com/watch?v=nm1TxQj9IsQ&t=616s",
    badge: "YouTube Video • 10:16",
    coordinate: "YouTube 10:16",
    snippet: "Viewing natural sunlight within 30 to 60 minutes of waking triggers an optimal morning cortisol spike, anchoring your circadian clock and directly improving cognitive alertness.",
    fullText: "Sleep and wakefulness are governed by adenosine sleep drive and circadian timing. Viewing low solar angle sunlight within 30-60 minutes of waking sets the cortisol pulse and triggers the 12-14 hour melatonin timer. Avoid bright overhead blue light between 11 PM and 4 AM to protect dopamine levels.",
    selected: true,
    category: "Sleep & Neuroscience"
  }
];

// Continuous Line-to-Line Narrative Synthesis (No isolated snippets or card boxes)
export const lineByLineSynthesis = [
  {
    id: "line-1",
    sourceId: "yt-huberman-lab",
    text: "Viewing natural low solar angle sunlight within 30 to 60 minutes of waking sets the body's internal 24-hour clock by generating an immediate cortisol pulse that drives daytime mental focus.",
    citation: "YouTube 10:16"
  },
  {
    id: "line-2",
    sourceId: "pdf-cdc-hygiene",
    text: "At the end of the daily cycle, maintaining an ambient bedroom temperature between 60 and 67 degrees while eliminating electronic blue light 30 minutes before sleep prevents melatonin suppression and supports uninterrupted sleep cycles.",
    citation: "CDC Guide p.2"
  },
  {
    id: "line-3",
    sourceId: "yt-matt-walker",
    text: "During deep Stage 3 NREM slow-wave sleep, the brain acts as an active consolidation engine, moving fragile short-term information into stable, permanent neural storage.",
    citation: "YouTube 04:12"
  },
  {
    id: "line-4",
    sourceId: "pdf-sleep-nih",
    text: "When rest is restricted, cumulative sleep debt directly degrades the prefrontal cortex, causing marked lapses in working memory, sustained attention, and processing reaction speed.",
    citation: "PDF p.7"
  },
  {
    id: "line-5",
    sourceId: "pdf-ai-edu",
    text: "In structured academic workflows, adaptive difficulty engines allow individuals to study at personalized speeds to achieve up to 54% higher test scores while expanding creative ideation by 40%.",
    citation: "AI Guide p.2-3"
  }
];
