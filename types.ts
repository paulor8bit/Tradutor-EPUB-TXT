
export enum FileType {
  EPUB = 'application/epub+zip',
  TXT = 'text/plain'
}

export interface LogEntry {
  id: string;
  original: string;
  translated: string;
  timestamp: string;
}

export interface TranslationProgress {
  currentChunk: number;
  totalChunks: number;
  fileName: string;
  status: 'idle' | 'processing' | 'paused' | 'completed' | 'error';
  message?: string;
}

export interface TranslatedFile {
  name: string;
  blob: Blob;
  type: FileType;
}
