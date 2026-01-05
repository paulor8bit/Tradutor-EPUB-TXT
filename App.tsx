
import React, { useState, useRef } from 'react';
import { TranslationProgress as ProgressType, TranslatedFile, FileType, LogEntry } from './types';
import FileUploader from './components/FileUploader';
import TranslationProgress from './components/TranslationProgress';
import TranslationLog from './components/TranslationLog';
import { processEpub, processTxt } from './services/epubService';

const App: React.FC = () => {
  const [progress, setProgress] = useState<ProgressType>({
    currentChunk: 0,
    totalChunks: 0,
    fileName: '',
    status: 'idle',
  });
  const [translatedFile, setTranslatedFile] = useState<TranslatedFile | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  
  const pauseResolverRef = useRef<(() => void) | null>(null);

  const handleResume = () => {
    if (pauseResolverRef.current) {
      pauseResolverRef.current();
      pauseResolverRef.current = null;
    }
  };

  const handleFileSelect = async (file: File) => {
    console.log("Arquivo selecionado:", file.name, "Tamanho:", file.size);
    
    setProgress({
      currentChunk: 0,
      totalChunks: 0,
      fileName: file.name,
      status: 'processing',
    });
    setTranslatedFile(null);
    setLogs([]);
    pauseResolverRef.current = null;

    try {
      let resultBlob: Blob;

      const processOptions = {
        onProgress: (current: number, total: number) => {
          setProgress(prev => ({
            ...prev,
            currentChunk: current,
            totalChunks: total
          }));
        },
        onStatusChange: (status: 'processing' | 'paused') => {
            setProgress(prev => ({ ...prev, status }));
        },
        waitResume: async () => {
            return new Promise<void>((resolve) => {
                pauseResolverRef.current = resolve;
            });
        },
        onLog: (original: string, translated: string) => {
            setLogs(prev => [
                ...prev, 
                { 
                    id: Math.random().toString(36).substr(2, 9), 
                    original, 
                    translated, 
                    timestamp: new Date().toLocaleTimeString('pt-BR', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }) 
                }
            ].slice(-50)); // Mantém apenas os últimos 50 para performance
        }
      };

      if (file.name.toLowerCase().endsWith('.epub')) {
        resultBlob = await processEpub(file, processOptions);
      } else {
        resultBlob = await processTxt(file, processOptions);
      }

      const translatedName = `Traduzido_PTBR_${file.name}`;
      setTranslatedFile({
        name: translatedName,
        blob: resultBlob,
        type: file.name.endsWith('.epub') ? FileType.EPUB : FileType.TXT
      });
      setProgress(prev => ({ ...prev, status: 'completed' }));
    } catch (error: any) {
      console.error("Erro fatal no App:", error);
      setProgress(prev => ({
        ...prev,
        status: 'error',
        message: error.message || 'Falha ao processar o arquivo. Certifique-se que o arquivo não está corrompido.'
      }));
    }
  };

  const handleDownload = () => {
    if (!translatedFile) return;
    const url = URL.createObjectURL(translatedFile.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = translatedFile.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const reset = () => {
    setProgress({
      currentChunk: 0,
      totalChunks: 0,
      fileName: '',
      status: 'idle',
    });
    setTranslatedFile(null);
    setLogs([]);
    pauseResolverRef.current = null;
  };

  return (
    <div className="min-h-screen bg-[#f9fafb] text-slate-900 pb-20 selection:bg-blue-100 selection:text-blue-900">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-20 backdrop-blur-md bg-white/80">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-2 rounded-xl shadow-lg shadow-blue-200">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5a18.022 18.022 0 01-3.827-5.802M10.803 5a18.089 18.089 0 01-3.802 5.802m0 0C5.116 8.356 3.96 6.55 3.393 4.5m10.222 14.053A18.001 18.001 0 0113.633 13m1.867 1.447l1.048-1.447L15.5 10.5M21 21l-5.5-5.5M17 11.5l1-1h1.5l1.5 1.5M16 17l-1 1" />
              </svg>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-gray-900">Tradutor Pro <span className="text-blue-600 font-normal">v2.1</span></h1>
          </div>
          <div className="flex items-center gap-4">
             <div className="hidden sm:block text-xs font-semibold text-gray-500 bg-gray-100 border border-gray-200 px-3 py-1.5 rounded-full uppercase tracking-wider">
               Gemini AI Engine
             </div>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 mt-12">
        <div className="text-center mb-12 animate-in fade-in slide-in-from-top-4 duration-1000">
          <h2 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4 tracking-tight leading-tight">
            Tradução literária <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">inteligente.</span>
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed font-medium">
            Converta seus livros e documentos para o Português Brasileiro com alta fidelidade. 
            Suporte total a arquivos EPUB e TXT com visualização em tempo real.
          </p>
        </div>

        <div className="grid gap-8 max-w-4xl mx-auto">
          {progress.status === 'idle' && (
            <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
              <FileUploader onFileSelect={handleFileSelect} disabled={false} />
            </div>
          )}

          {(progress.status !== 'idle') && (
            <div className="animate-in fade-in zoom-in-95 duration-500 space-y-8">
              <TranslationProgress progress={progress} onResume={handleResume} />
              
              <TranslationLog logs={logs} />
              
              {progress.status === 'completed' && translatedFile && (
                <div className="flex flex-col sm:flex-row gap-4 items-center justify-center p-8 bg-emerald-50 rounded-2xl border border-emerald-100 shadow-xl shadow-emerald-50/50">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                       <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                       <h3 className="text-emerald-900 font-bold text-xl">
                         Processamento concluído!
                       </h3>
                    </div>
                    <p className="text-emerald-700 font-medium">
                      O arquivo <span className="underline decoration-emerald-300 font-bold">{translatedFile.name}</span> está pronto.
                    </p>
                  </div>
                  <div className="flex gap-3 w-full sm:w-auto">
                    <button 
                      onClick={reset}
                      className="flex-1 sm:flex-none px-6 py-3 bg-white text-gray-700 font-bold rounded-xl border-2 border-emerald-100 hover:bg-emerald-50 hover:border-emerald-200 transition-all active:scale-95"
                    >
                      Traduzir Outro
                    </button>
                    <button 
                      onClick={handleDownload}
                      className="flex-1 sm:flex-none px-8 py-3 bg-emerald-600 text-white font-bold rounded-xl shadow-lg shadow-emerald-200 hover:bg-emerald-700 hover:scale-105 transition-all active:scale-95 flex items-center justify-center gap-2"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                      Baixar Agora
                    </button>
                  </div>
                </div>
              )}

              {progress.status === 'error' && (
                <div className="p-6 bg-red-50 border border-red-100 rounded-2xl">
                  <p className="text-red-700 font-bold mb-4 flex items-center gap-2">
                     <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>
                     Oops! Algo deu errado.
                  </p>
                  <button 
                    onClick={reset}
                    className="w-full py-4 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 transition-all shadow-lg shadow-red-200"
                  >
                    Recomeçar Processo
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <section className="mt-24 grid md:grid-cols-3 gap-8">
          <div className="p-8 bg-white rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-6">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <h4 className="font-bold text-gray-900 mb-3 text-lg">Preservação de Layout</h4>
            <p className="text-gray-500 leading-relaxed text-sm">
              Nossa tecnologia reconstrói o arquivo EPUB original, mantendo capítulos, estilos CSS e imagens intactos após a tradução.
            </p>
          </div>
          <div className="p-8 bg-white rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mb-6">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h4 className="font-bold text-gray-900 mb-3 text-lg">IA de Última Geração</h4>
            <p className="text-gray-500 leading-relaxed text-sm">
              Utilizamos o Gemini 3 Flash da Google para garantir que expressões idiomáticas e gírias sejam traduzidas com naturalidade.
            </p>
          </div>
          <div className="p-8 bg-white rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mb-6">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04currA12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <h4 className="font-bold text-gray-900 mb-3 text-lg">Privacidade Blindada</h4>
            <p className="text-gray-500 leading-relaxed text-sm">
              Todo o processamento é feito via HTTPS criptografado. Seus livros não são salvos em nosso banco de dados.
            </p>
          </div>
        </section>
      </main>

      <footer className="mt-32 py-12 border-t border-gray-200">
        <div className="max-w-5xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-6 text-gray-400 text-sm font-medium">
          <p>© 2024 Tradutor Pro - Literatura sem fronteiras.</p>
          <div className="flex gap-8">
             <a href="#" className="hover:text-gray-600 transition-colors">Termos</a>
             <a href="#" className="hover:text-gray-600 transition-colors">Privacidade</a>
             <a href="https://ai.google.dev" target="_blank" className="hover:text-gray-600 transition-colors">Google Gemini API</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
