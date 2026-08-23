/**
 * pdfService.js
 * In-browser document parser supporting real PDF documents, markdown, and text files.
 * Extracts pages, coordinates, headings, and generates chunked citeable evidence sources.
 */

import * as pdfjsLib from 'pdfjs-dist';

// Set up PDF.js worker using unpkg / cdnjs fallback to ensure zero-config Vite bundling
if (typeof window !== 'undefined' && pdfjsLib.GlobalWorkerOptions) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version || '4.0.379'}/build/pdf.worker.min.mjs`;
}

/**
 * Extracts text from an uploaded File (PDF, TXT, MD)
 * @param {File} file - The file object from <input type="file">
 * @returns {Promise<{title: string, fileName: string, pages: Array<{pageNumber: number, text: string}>, fullText: string}>}
 */
export async function parseDocumentFile(file) {
  const fileName = file.name;
  const isPdf = fileName.toLowerCase().endsWith('.pdf');
  const isTextOrMd = fileName.toLowerCase().endsWith('.txt') || fileName.toLowerCase().endsWith('.md') || fileName.toLowerCase().endsWith('.json');

  if (isPdf) {
    return await extractPdfData(file);
  } else if (isTextOrMd) {
    return await extractTextFileData(file);
  } else {
    throw new Error('Unsupported file format. Please upload a .pdf, .txt, or .md document.');
  }
}

/**
 * Parse PDF using pdfjs-dist
 */
async function extractPdfData(file) {
  const arrayBuffer = await file.arrayBuffer();
  
  // Load document
  const loadingTask = pdfjsLib.getDocument({
    data: new Uint8Array(arrayBuffer),
    useSystemFonts: true
  });

  const pdf = await loadingTask.promise;
  const numPages = pdf.numPages;
  const pages = [];
  let fullText = '';

  for (let pageNum = 1; pageNum <= numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const textContent = await page.getTextContent();
    
    // Combine text items with proper spacing
    const pageText = textContent.items
      .map((item) => item.str)
      .filter(Boolean)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (pageText.length > 0) {
      pages.push({
        pageNumber: pageNum,
        text: pageText
      });
      fullText += `\n\n--- Page ${pageNum} ---\n` + pageText;
    }
  }

  // Derive a clean document title
  let title = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' ');
  if (pages[0] && pages[0].text) {
    // Try to find the first substantial sentence or title line from page 1
    const firstLine = pages[0].text.split(/[.\n]/)[0].trim();
    if (firstLine.length > 8 && firstLine.length < 120) {
      title = firstLine;
    }
  }

  return {
    title,
    fileName: file.name,
    numPages,
    pages,
    fullText: fullText.trim()
  };
}

/**
 * Parse plain text or markdown file
 */
async function extractTextFileData(file) {
  const text = await file.text();
  const cleaned = text.replace(/\r\n/g, '\n').trim();

  // Split into pseudo-pages or sections by double line breaks or headers
  const sections = cleaned.split(/\n(?=#+\s|\n---|\n\n\n)/).filter((s) => s.trim().length > 0);
  
  const pages = sections.map((sec, idx) => ({
    pageNumber: idx + 1,
    text: sec.replace(/\s+/g, ' ').trim()
  }));

  const title = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' ');

  return {
    title,
    fileName: file.name,
    numPages: pages.length || 1,
    pages: pages.length ? pages : [{ pageNumber: 1, text: cleaned }],
    fullText: cleaned
  };
}

/**
 * Converts extracted pages into one or more Forge evidence sources
 * @param {Object} docData - Extracted document data from parseDocumentFile
 * @param {string} category - Category tag
 * @param {boolean} chunkPerPage - Whether to create a separate source card per page
 * @returns {Array<Object>} Array of Forge source card objects
 */
export function generateSourcesFromDoc(docData, category = 'General Knowledge', chunkPerPage = false) {
  const { title, fileName, pages, fullText } = docData;

  if (chunkPerPage && pages.length > 1) {
    return pages.map((page, idx) => {
      const snippet = extractTopSnippet(page.text);
      return {
        id: `pdf-${Date.now()}-p${page.pageNumber}-${idx}`,
        type: 'pdf',
        title: `${title} (Page ${page.pageNumber})`,
        fileName,
        url: '', // Local upload
        badge: `PDF Document • Page ${page.pageNumber}`,
        coordinate: `PDF p.${page.pageNumber}`,
        snippet,
        fullText: page.text,
        selected: true,
        category: category.trim() || 'General Knowledge'
      };
    });
  }

  // Single consolidated source with page 1 coordinate
  const firstPage = pages[0] || { pageNumber: 1, text: fullText };
  const snippet = extractTopSnippet(firstPage.text || fullText);

  return [
    {
      id: `pdf-${Date.now()}`,
      type: 'pdf',
      title,
      fileName,
      url: '',
      badge: `PDF Document • ${pages.length} Pages`,
      coordinate: `PDF p.1`,
      snippet,
      fullText,
      selected: true,
      category: category.trim() || 'General Knowledge'
    }
  ];
}

/**
 * Extracts a high-signal snippet from text
 */
function extractTopSnippet(text, maxChars = 220) {
  if (!text) return '';
  const sentences = text.split(/(?<=[.?!])\s+/).filter((s) => s.trim().length > 20);
  if (sentences.length > 0) {
    let result = sentences[0];
    if (result.length < 120 && sentences[1]) {
      result += ' ' + sentences[1];
    }
    return result.length > maxChars ? result.slice(0, maxChars) + '...' : result;
  }
  return text.length > maxChars ? text.slice(0, maxChars) + '...' : text;
}
