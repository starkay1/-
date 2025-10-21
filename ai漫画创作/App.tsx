import React, { useState, useCallback, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import Header from './components/Header';
import AddPanelForm from './components/AddPanelForm';
import MangaPanel from './components/MangaPanel';
import Modal from './components/Modal';
import { MangaPanelType, CreationMode, AspectRatio, ImageModel } from './types';
import { generateMangaPanel, generateMultiPanelStory } from './services/geminiService';

const STORAGE_KEY = 'aiMangaCreatorPanels';

const App: React.FC = () => {
  const [panels, setPanels] = useState<MangaPanelType[]>(() => {
    try {
      const savedPanels = window.localStorage.getItem(STORAGE_KEY);
      return savedPanels ? JSON.parse(savedPanels) : [];
    } catch (error) {
      console.error("无法从localStorage加载分镜:", error);
      return [];
    }
  });
  const [isLoading, setIsLoading] = useState(false);
  const [modalImageUrl, setModalImageUrl] = useState<string | null>(null);

  useEffect(() => {
    const savePanelsWithQuotaManagement = (panelsToSave: MangaPanelType[]) => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(panelsToSave));
      } catch (error) {
        if (error instanceof DOMException && (error.name === 'QuotaExceededError' || error.code === 22) && panelsToSave.length > 0) {
          console.warn(`LocalStorage配额超出。正在删除最旧的分镜以腾出空间。`);
          // 删除最旧的分镜（假设它位于数组末尾）并重试。
          const updatedPanels = panelsToSave.slice(0, panelsToSave.length - 1);
          savePanelsWithQuotaManagement(updatedPanels);
        } else {
          console.error("无法将分镜保存到localStorage:", error);
        }
      }
    };

    savePanelsWithQuotaManagement(panels);
  }, [panels]);

  const addPanel = useCallback(async (prompt: string, mode: CreationMode, isMultiPanel: boolean, panelCount: number, aspectRatio: AspectRatio, imageModel: ImageModel) => {
    setIsLoading(true);

    if (isMultiPanel) {
      const placeholderIds = Array.from({ length: panelCount }, () => uuidv4());
      const placeholderPanels: MangaPanelType[] = placeholderIds.map(id => ({
        id, prompt: `故事部分 - ${prompt}`, imageUrl: null, storyText: null, isLoading: true, error: null, mode, aspectRatio, imageModel,
      }));
      
      setPanels(prev => [...placeholderPanels, ...prev]);

      try {
        const results = await generateMultiPanelStory(prompt, mode, panelCount, aspectRatio, imageModel);
        setPanels(prev => {
          const otherPanels = prev.filter(p => !placeholderIds.includes(p.id));
          const newPanels = results.map((result, index) => ({
            id: placeholderIds[index],
            prompt: result.prompt,
            imageUrl: result.imageUrl,
            storyText: result.storyText,
            isLoading: false,
            error: result.error || null,
            mode,
            aspectRatio,
            imageModel,
          }));
          return [...newPanels, ...otherPanels];
        });
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : '未知错误';
        setPanels(prev => prev.map(p => placeholderIds.includes(p.id) ? { ...p, isLoading: false, error: errorMessage } : p));
      }

    } else {
      const newPanelId = uuidv4();
      const newPanel: MangaPanelType = {
        id: newPanelId, prompt, imageUrl: null, storyText: null, isLoading: true, error: null, mode, aspectRatio, imageModel,
      };
      setPanels(prev => [newPanel, ...prev]);

      try {
        const { imageUrl, storyText } = await generateMangaPanel(prompt, mode, aspectRatio, imageModel);
        setPanels(prev => prev.map(p => p.id === newPanelId ? { ...p, imageUrl, storyText, isLoading: false } : p));
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : '未知错误';
        setPanels(prev => prev.map(p => p.id === newPanelId ? { ...p, error: errorMessage, isLoading: false } : p));
      }
    }

    setIsLoading(false);
  }, []);
  
  const deletePanel = useCallback((id: string) => {
    setPanels(prev => prev.filter(p => p.id !== id));
  }, []);
  
  const retryPanel = useCallback(async (id: string, prompt: string) => {
    const panelToRetry = panels.find(p => p.id === id);
    if (!panelToRetry) return;

    setPanels(prev => prev.map(p => p.id === id ? {...p, isLoading: true, error: null} : p));
    setIsLoading(true);

    try {
      // 使用分镜自身存储的imageModel进行重试
      const { imageUrl, storyText } = await generateMangaPanel(prompt, panelToRetry.mode, panelToRetry.aspectRatio, panelToRetry.imageModel);
      setPanels(prev => prev.map(p => p.id === id ? { ...p, imageUrl, storyText, isLoading: false, error: null } : p));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '未知错误';
      setPanels(prev => prev.map(p => p.id === id ? { ...p, error: errorMessage, isLoading: false } : p));
    } finally {
      setIsLoading(false);
    }
  }, [panels]);

  const handleImageClick = (imageUrl: string) => {
    setModalImageUrl(imageUrl);
  };

  const closeModal = () => {
    setModalImageUrl(null);
  };

  return (
    <div className="bg-gray-900 min-h-screen font-sans">
      <div className="container mx-auto px-4 py-8">
        <Header />
        <AddPanelForm onAddPanel={addPanel} isLoading={isLoading} />
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {panels.map(panel => (
            <MangaPanel
              key={panel.id}
              panel={panel}
              onDelete={deletePanel}
              onRetry={retryPanel}
              onImageClick={handleImageClick}
            />
          ))}
        </div>

        {panels.length === 0 && !isLoading && (
          <div className="text-center text-gray-500 mt-12">
            <p className="text-2xl mb-2">🎨</p>
            <p>还没有任何分镜。</p>
            <p>在上方输入框描述一个场景来开始创作吧！</p>
          </div>
        )}
      </div>

      <Modal isOpen={!!modalImageUrl} onClose={closeModal}>
        {modalImageUrl && <img src={modalImageUrl} alt="Enlarged manga panel" className="max-w-full max-h-full rounded-md" />}
      </Modal>
    </div>
  );
};

export default App;