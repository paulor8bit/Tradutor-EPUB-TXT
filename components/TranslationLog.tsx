
import React, { useEffect, useRef } from 'react';
import { LogEntry } from '../types';

interface Props {
  logs: LogEntry[];
}

// Fix: Completed the component implementation and added default export to resolve "no default export" error in App.tsx
const TranslationLog: React.FC<Props> = ({ logs }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to the bottom when new logs are added
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="w-full mt-8 rounded-xl overflow-hidden shadow-2xl border border-gray-800 bg-[#0d1117] font-mono text-[13px] leading-relaxed">
      <div className="flex items-center justify-between px-4 py-2 bg-[#161b22] border-b border-gray-800">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5 mr-2">
            <div className="w-3 h-3 rounded-full bg-[#ff5f56]"></div>
            <div className="w-3 h-3 rounded-full bg-[#ffbd2e]"></div>
            <div className="w-3 h-3 rounded-full bg-[#27c93f]"></div>
          </div>
          <span className="text-gray-400 text-xs font-semibold">gemini_translator_engine.log</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
          <span className="text-[10px] text-green-500 uppercase font-bold tracking-widest">Live</span>
        </div>
      </div>
      
      <div className="grid grid-cols-2 border-b border-gray-800 bg-[#0d1117] text-gray-500 font-bold text-[10px] uppercase tracking-wider">
        <div className="p-3 border-r border-gray-800 flex items-center gap-2">
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5h12M9 3v2m1.048 9.5a18.022 18.022 0 01-3.827-5.802M10.803 5a18.089 18.089 0 01-3.802 5.802m0 0C5.116 8.356 3.96 6.55 3.393 4.5m10.222 14.053A18.001 18.001 0 0113.633 13m1.867 1.447l1.048-1.447L15.5 10.5" /></svg>
          Fonte Original
        </div>
        <div className="p-3 flex items-center gap-2">
          <svg className="w-3 h-3 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
          Tradução Gemini (PT-BR)
        </div>
      </div>
      
      <div ref={scrollRef} className="max-h-[300px] overflow-y-auto overflow-x-hidden scroll-smooth scrollbar-thin scrollbar-thumb-gray-800">
        {logs.length === 0 ? (
          <div className="p-10 text-center text-gray-600 italic font-sans">
            Aguardando processamento do arquivo para exibir os logs de tradução...
          </div>
        ) : (
          logs.map((log) => (
            <div key={log.id} className="grid grid-cols-2 border-b border-gray-900 group hover:bg-[#161b22] transition-colors">
              <div className="p-3 border-r border-gray-900 text-gray-400 break-words">
                <span className="text-[9px] text-gray-600 mr-2 opacity-50">[{log.timestamp}]</span>
                {log.original}
              </div>
              <div className="p-3 text-blue-300/90 break-words">
                {log.translated}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default TranslationLog;
