
import React from 'react';
import { TranslationProgress as ProgressType } from '../types';

interface Props {
  progress: ProgressType;
  onResume: () => void;
}

const TranslationProgress: React.FC<Props> = ({ progress, onResume }) => {
  const percentage = progress.totalChunks > 0 
    ? Math.round((progress.currentChunk / progress.totalChunks) * 100) 
    : 0;

  const isPaused = progress.status === 'paused';
  const isCompleted = progress.status === 'completed';

  return (
    <div className={`
      w-full rounded-3xl p-8 shadow-sm border transition-all duration-500
      ${isPaused ? 'bg-amber-50 border-amber-200 shadow-amber-100' : 'bg-white border-gray-100'}
      ${isCompleted ? 'border-emerald-200 bg-emerald-50/30' : ''}
    `}>
      <div className="flex justify-between items-start mb-8">
        <div className="flex-1 mr-4">
          <div className="flex items-center gap-2 mb-1">
             <span className={`w-2 h-2 rounded-full ${isPaused ? 'bg-amber-500 animate-pulse' : (isCompleted ? 'bg-emerald-500' : 'bg-blue-600 animate-pulse')}`}></span>
             <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">
               {isPaused ? 'Sistema Pausado' : (isCompleted ? 'Tarefa Concluída' : 'Processamento Ativo')}
             </span>
          </div>
          <h4 className="text-xl font-extrabold text-gray-900 truncate tracking-tight">
            {progress.fileName}
          </h4>
          <p className={`text-sm mt-1 font-medium ${isPaused ? 'text-amber-700' : (isCompleted ? 'text-emerald-600' : 'text-gray-500')}`}>
            {isPaused 
              ? 'Aguardando liberação de cota...' 
              : (isCompleted ? 'Todos os blocos foram traduzidos.' : `Traduzindo bloco ${progress.currentChunk} de ${progress.totalChunks}...`)}
          </p>
        </div>

        <div className="text-right flex flex-col items-end">
          <div className={`text-3xl font-black leading-none flex items-baseline gap-1 ${isPaused ? 'text-amber-600' : (isCompleted ? 'text-emerald-600' : 'text-blue-600')}`}>
            {progress.currentChunk}
            <span className="text-gray-300 font-light text-xl">/</span>
            <span className="text-gray-400 font-bold text-lg">{progress.totalChunks}</span>
          </div>
          <div className="text-[10px] text-gray-400 font-black uppercase tracking-widest mt-1">Blocos</div>
          <div className={`mt-2 px-2 py-0.5 rounded text-[10px] font-bold ${isPaused ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-600'}`}>
            {percentage}% Concluído
          </div>
        </div>
      </div>

      <div className="relative h-4 w-full bg-gray-100 rounded-full overflow-hidden mb-3 group">
        {/* Camada de brilho/animação de fundo */}
        <div 
          className={`absolute top-0 left-0 h-full transition-all duration-1000 ease-out rounded-full ${isPaused ? 'bg-amber-400' : (isCompleted ? 'bg-emerald-500' : 'bg-blue-600 shadow-[0_0_15px_rgba(37,99,235,0.4)]')}`}
          style={{ width: `${percentage}%` }}
        >
          {!isPaused && !isCompleted && (
            <div className="absolute inset-0 w-full h-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent" />
          )}
        </div>
      </div>

      <div className="flex justify-between text-[10px] font-black text-gray-400 uppercase tracking-tighter">
        <div className="flex items-center gap-1">
          <span className="w-1 h-1 rounded-full bg-gray-300"></span>
          Início do arquivo
        </div>
        <div className="flex items-center gap-1">
          Finalizado
          <span className="w-1 h-1 rounded-full bg-gray-300"></span>
        </div>
      </div>

      {isPaused && (
        <div className="mt-8 flex flex-col gap-4 animate-in fade-in slide-in-from-top-2 duration-500">
          <div className="p-5 bg-white rounded-2xl border border-amber-200 shadow-sm flex items-start gap-4">
            <div className="p-2 bg-amber-100 rounded-lg text-amber-600">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <p className="font-bold text-amber-900 text-sm">Cota Excedida Temporariamente</p>
              <p className="text-amber-800/70 text-xs mt-1 leading-relaxed">
                A API do Gemini atingiu o limite de requisições por minuto. Aguarde cerca de 30-60 segundos antes de continuar para garantir o sucesso.
              </p>
            </div>
          </div>
          <button
            onClick={onResume}
            className="w-full py-4 bg-amber-600 hover:bg-amber-700 text-white font-black rounded-2xl shadow-xl shadow-amber-200 transition-all active:scale-[0.98] flex items-center justify-center gap-3 group"
          >
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center group-hover:scale-110 transition-transform">
              <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                <path d="M4.516 7.548c0-.443.37-.803.82-.803.455 0 .823.36.823.803v4.904c0 .443-.368.803-.823.803-.45 0-.82-.36-.82-.803V7.548zM10.45 10.027l-5.61-4.008a.823.823 0 00-1.3.664v8.016a.823.823 0 001.3.664l5.61-4.008a.823.823 0 000-1.328z" />
              </svg>
            </div>
            RETOMAR TRADUÇÃO
          </button>
        </div>
      )}

      {progress.message && !isPaused && (
        <div className="mt-6 p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl text-xs font-bold flex items-center gap-3">
          <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
          {progress.message}
        </div>
      )}

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}} />
    </div>
  );
};

export default TranslationProgress;
