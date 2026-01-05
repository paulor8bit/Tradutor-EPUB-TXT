
import JSZip from 'jszip';
import { translateText, QuotaError } from './geminiService';

interface ProcessOptions {
  onProgress: (current: number, total: number) => void;
  onStatusChange: (status: 'processing' | 'paused') => void;
  waitResume: () => Promise<void>;
  onLog: (original: string, translated: string) => void;
}

const stripTags = (html: string) => {
  const tmp = document.createElement("DIV");
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || "";
};

// Divide uma string longa em pedaços menores baseados em tamanho, tentando não quebrar tags HTML
const splitByLimit = (text: string, limit: number): string[] => {
  const chunks: string[] = [];
  let current = 0;
  while (current < text.length) {
    let end = current + limit;
    if (end < text.length) {
      // Tenta encontrar um fechamento de tag ou ponto final próximo
      const nextClose = text.indexOf('>', end);
      if (nextClose !== -1 && nextClose - end < 500) {
        end = nextClose + 1;
      }
    }
    chunks.push(text.slice(current, end));
    current = end;
  }
  return chunks;
};

const safeTranslateChunk = async (
    chunk: string, 
    isHtml: boolean, 
    options: ProcessOptions
): Promise<string> => {
    while (true) {
        try {
            const translated = await translateText(chunk, isHtml);
            
            const cleanOriginal = isHtml ? stripTags(chunk) : chunk;
            const cleanTranslated = isHtml ? stripTags(translated) : translated;
            
            if (cleanOriginal.trim().length > 2) {
                options.onLog(
                    cleanOriginal.substring(0, 150).trim() + (cleanOriginal.length > 150 ? '...' : ''), 
                    cleanTranslated.substring(0, 150).trim() + (cleanTranslated.length > 150 ? '...' : '')
                );
            }
            
            return translated;
        } catch (error) {
            if (error instanceof QuotaError) {
                options.onStatusChange('paused');
                await options.waitResume();
                options.onStatusChange('processing');
            } else {
                throw error;
            }
        }
    }
};

export const processEpub = async (
  file: File, 
  options: ProcessOptions
): Promise<Blob> => {
  const zip = new JSZip();
  const loadedZip = await zip.loadAsync(file);
  const translatedZip = new JSZip();
  
  const files = Object.keys(loadedZip.files);
  const textFiles = files.filter(name => 
    (name.endsWith('.xhtml') || name.endsWith('.html') || name.endsWith('.htm')) &&
    !loadedZip.files[name].dir
  );

  options.onProgress(0, textFiles.length);

  // Copia arquivos não-texto primeiro
  for (const name of files) {
    if (!textFiles.includes(name) && !loadedZip.files[name].dir) {
      const content = await loadedZip.files[name].async('uint8array');
      translatedZip.file(name, content);
    }
  }

  // Traduz arquivos de texto um por um, mas com chunking interno
  let fileIndex = 0;
  for (const name of textFiles) {
    const fullContent = await loadedZip.files[name].async('string');
    
    // Chunking interno para arquivos grandes (xhtml costumam ser grandes)
    const internalChunks = splitByLimit(fullContent, 6000);
    const translatedChunks = [];
    
    for (const chunk of internalChunks) {
      translatedChunks.push(await safeTranslateChunk(chunk, true, options));
    }
    
    translatedZip.file(name, translatedChunks.join(''));
    fileIndex++;
    options.onProgress(fileIndex, textFiles.length);
  }

  return await translatedZip.generateAsync({ 
    type: 'blob', 
    mimeType: 'application/epub+zip'
  });
};

export const processTxt = async (
  file: File,
  options: ProcessOptions
): Promise<Blob> => {
  const text = await file.text();
  const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim().length > 0);
  
  options.onProgress(0, paragraphs.length);
  const translatedParagraphs = [];
  
  for (let i = 0; i < paragraphs.length; i++) {
    const translated = await safeTranslateChunk(paragraphs[i], false, options);
    translatedParagraphs.push(translated);
    options.onProgress(i + 1, paragraphs.length);
  }

  return new Blob([translatedParagraphs.join('\n\n')], { type: 'text/plain;charset=utf-8' });
};
