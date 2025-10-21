import React, { useState } from 'react';
import { CreationMode, AspectRatio, ImageModel } from '../types';

interface AddPanelFormProps {
  onAddPanel: (prompt: string, mode: CreationMode, isMultiPanel: boolean, panelCount: number, aspectRatio: AspectRatio, imageModel: ImageModel) => void;
  isLoading: boolean;
}

const AddPanelForm: React.FC<AddPanelFormProps> = ({ onAddPanel, isLoading }) => {
  const [prompt, setPrompt] = useState('');
  const [mode, setMode] = useState<CreationMode>('storybook');
  const [isMultiPanel, setIsMultiPanel] = useState(false);
  const [panelCount, setPanelCount] = useState(4);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('landscape');
  const [imageModel, setImageModel] = useState<ImageModel>('gemini-2.5-flash-image');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isLoading) return;
    onAddPanel(prompt, mode, isMultiPanel, panelCount, aspectRatio, imageModel);
    if (!isMultiPanel) {
      setPrompt('');
    }
  };

  const modeOptions: { value: CreationMode; label: string }[] = [
    { value: 'storybook', label: '温馨绘本' },
    { value: 'cartoon', label: '卡通动画' },
    { value: 'fantasy', label: '奇幻冒险' },
    { value: 'manga', label: '经典漫画' },
  ];

  const imageModelOptions: { value: ImageModel; label: string }[] = [
      { value: 'gemini-2.5-flash-image', label: '标准 (推荐)' },
      { value: 'imagen-4.0-generate-001', label: '高质量 (较慢)' },
  ];
  
  const storyTemplatePlaceholder = `【故事生成模版】
使用这个模版来获得最佳效果！

- 主角：[描述你的主角，如：一个名叫莉莉的短发女孩，穿着黄色雨衣]
- 地点：[故事发生在哪里？如：在一个被巨大蘑菇覆盖的、下着雨的森林里]
- 情节：[发生了什么事？如：她发现了一个躲在蘑菇下瑟瑟发抖的、会发光的小精灵]
- 氛围：[希望故事感觉如何？如：温馨、治愈、充满惊奇]`;


  const AspectRatioButton: React.FC<{ value: AspectRatio; label: string; current: AspectRatio; setter: (value: AspectRatio) => void; }> = ({ value, label, current, setter }) => (
    <button
      type="button"
      onClick={() => setter(value)}
      disabled={isLoading}
      className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors disabled:opacity-50 ${
        current === value
          ? 'bg-blue-500 text-white shadow'
          : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="p-4 mb-8 bg-gray-800 rounded-lg shadow-lg">
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label htmlFor="prompt" className="block text-gray-300 text-sm font-bold mb-2">
            场景描述或故事主题
          </label>
          <textarea
            id="prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={storyTemplatePlaceholder}
            className="w-full p-3 bg-gray-700 text-white rounded-md border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            rows={8}
            disabled={isLoading}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-gray-300 text-sm font-bold mb-2">
              创作风格
            </label>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as CreationMode)}
              disabled={isLoading}
              className="w-full p-2 bg-gray-700 text-white rounded-md border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            >
              {modeOptions.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
           <div>
            <label className="block text-gray-300 text-sm font-bold mb-2">
              图片模型
            </label>
            <select
              value={imageModel}
              onChange={(e) => setImageModel(e.target.value as ImageModel)}
              disabled={isLoading}
              className="w-full p-2 bg-gray-700 text-white rounded-md border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            >
              {imageModelOptions.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-gray-300 text-sm font-bold mb-2">
              画面尺寸
            </label>
            <div className="flex space-x-2">
              <AspectRatioButton value="landscape" label="电脑尺寸 (16:9)" current={aspectRatio} setter={setAspectRatio} />
              <AspectRatioButton value="portrait" label="手机尺寸 (9:16)" current={aspectRatio} setter={setAspectRatio} />
            </div>
          </div>
        </div>
        <div className="flex items-center justify-center mb-4">
            <label className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={isMultiPanel}
                  onChange={(e) => setIsMultiPanel(e.target.checked)}
                  className="form-checkbox h-5 w-5 text-green-400 bg-gray-700 border-gray-600 rounded focus:ring-green-400"
                  disabled={isLoading}
                />
                <span className="ml-2 text-white whitespace-nowrap">生成故事</span>
            </label>
            {isMultiPanel && (
              <div className="flex items-center gap-2 ml-4">
                 <label htmlFor="panel-count" className="text-white text-sm">分镜数:</label>
                 <input
                  id="panel-count"
                  type="number"
                  value={panelCount}
                  onChange={(e) => setPanelCount(Math.max(1, Math.min(30, parseInt(e.target.value, 10) || 1)))}
                  min="1"
                  max="30"
                  className="w-20 p-2 bg-gray-700 text-white rounded-md border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={isLoading}
                 />
              </div>
            )}
        </div>
        <button
          type="submit"
          disabled={isLoading || !prompt.trim()}
          className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold py-3 px-4 rounded-md hover:from-blue-600 hover:to-purple-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              生成中...
            </>
          ) : (
            isMultiPanel ? `✨ 生成 ${panelCount} 个分镜的故事` : '✨ 生成单个分镜'
          )}
        </button>
      </form>
    </div>
  );
};

export default AddPanelForm;