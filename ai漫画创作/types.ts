export type CreationMode = 'manga' | 'storybook' | 'cartoon' | 'fantasy';
export type AspectRatio = 'landscape' | 'portrait';
export type ImageModel = 'imagen-4.0-generate-001' | 'gemini-2.5-flash-image';

export interface MangaPanelType {
  id: string;
  prompt: string;
  imageUrl: string | null;
  storyText: string | null;
  isLoading: boolean;
  error: string | null;
  mode: CreationMode;
  aspectRatio: AspectRatio;
  imageModel: ImageModel;
}
