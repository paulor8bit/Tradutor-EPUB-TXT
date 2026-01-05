
import React, { useRef, useState } from 'react';
import { FileType } from '../types';

interface FileUploaderProps {
  onFileSelect: (file: File) => void;
  disabled: boolean;
}

const FileUploader: React.FC<FileUploaderProps> = ({ onFileSelect, disabled }) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;

    const file = e.dataTransfer.files[0];
    validateAndProcess(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) validateAndProcess(file);
  };

  const validateAndProcess = (file: File) => {
    const validTypes = [FileType.EPUB, FileType.TXT];
    const isTxtExtension = file.name.toLowerCase().endsWith('.txt');
    const isEpubExtension = file.name.toLowerCase().endsWith('.epub');

    if (validTypes.includes(file.type as FileType) || isTxtExtension || isEpubExtension) {
      onFileSelect(file);
    } else {
      alert('Por favor, envie apenas arquivos EPUB ou TXT.');
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => !disabled && fileInputRef.current?.click()}
      className={`
        relative group cursor-pointer border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300
        ${isDragging ? 'border-blue-500 bg-blue-50 scale-[1.02]' : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'}
        ${disabled ? 'opacity-50 cursor-not-allowed border-gray-200' : ''}
      `}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept=".epub,.txt"
        disabled={disabled}
      />
      
      <div className="flex flex-col items-center">
        <div className={`
          w-16 h-16 mb-4 rounded-full flex items-center justify-center transition-colors
          ${isDragging ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-400 group-hover:bg-blue-100 group-hover:text-blue-500'}
        `}>
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
        </div>
        
        <h3 className="text-xl font-semibold text-gray-800 mb-2">
          {disabled ? 'Processando...' : 'Solte seu livro aqui'}
        </h3>
        <p className="text-gray-500 max-w-xs">
          Suporta arquivos <span className="font-medium text-gray-700">EPUB</span> e <span className="font-medium text-gray-700">TXT</span>.
        </p>
        
        {!disabled && (
          <button className="mt-6 px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors">
            Selecionar Arquivo
          </button>
        )}
      </div>
    </div>
  );
};

export default FileUploader;
