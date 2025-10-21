import React from 'react';
import { MangaPanelType } from '../types';
import Loader from './Loader';

interface MangaPanelProps {
  panel: MangaPanelType;
  onDelete: (id: string) => void;
  onRetry: (id: string, prompt: string) => void;
  onImageClick: (imageUrl: string) => void;
}

const MangaPanel: React.FC<MangaPanelProps> = ({ panel, onDelete, onRetry, onImageClick }) => {
  const getPanelStyles = () => {
    switch (panel.mode) {
      case 'storybook':
        return {
          panelStyle: 'bg-blue-100 border-blue-200',
          textStyle: 'text-gray-700',
          fontStyle: 'font-storybook',
        };
      case 'cartoon':
        return {
          panelStyle: 'bg-yellow-100 border-orange-300 border-2',
          textStyle: 'text-orange-800 font-sans font-semibold',
          fontStyle: '',
        };
      case 'fantasy':
         return {
          panelStyle: 'bg-indigo-900 border-purple-500 border-2 shadow-lg shadow-purple-500/30',
          textStyle: 'text-purple-200 font-serif',
          fontStyle: '',
        };
      case 'manga':
      default:
        return {
          panelStyle: 'bg-gray-800 border-gray-700',
          textStyle: 'text-white',
          fontStyle: '',
        };
    }
  };

  const { panelStyle, textStyle, fontStyle } = getPanelStyles();

  const aspectRatioClass = panel.aspectRatio === 'portrait' ? 'aspect-[9/16]' : 'aspect-video';

  return (
    <div className={`relative border ${panelStyle} rounded-lg shadow-lg p-4 flex flex-col items-center gap-4 transition-all duration-300 animate-fade-in`}>
      <button
        onClick={() => onDelete(panel.id)}
        className="absolute top-2 right-2 text-gray-500 hover:text-red-500 transition-colors z-10"
        aria-label="Delete panel"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>

      <div className={`w-full ${aspectRatioClass} bg-gray-200 dark:bg-gray-700 rounded-md flex justify-center items-center overflow-hidden`}>
        {panel.isLoading ? (
          <Loader />
        ) : panel.error ? (
          <div className="text-center text-red-500 p-4">
            <p className="font-semibold">生成失败</p>
            <p className="text-sm">{panel.error}</p>
            <button
              onClick={() => onRetry(panel.id, panel.prompt)}
              className="mt-2 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
            >
              重试
            </button>
          </div>
        ) : panel.imageUrl ? (
          <img
            src={panel.imageUrl}
            alt={panel.prompt}
            className="w-full h-full object-cover cursor-pointer hover:scale-105 transition-transform duration-300"
            onClick={() => onImageClick(panel.imageUrl!)}
          />
        ) : (
           <div className="text-gray-500">图片不可用</div>
        )}
      </div>
      
      {panel.storyText && !panel.isLoading && !panel.error && (
        <p className={`w-full text-center text-sm italic ${textStyle} ${fontStyle}`}>
          "{panel.storyText}"
        </p>
      )}
    </div>
  );
};

export default MangaPanel;
