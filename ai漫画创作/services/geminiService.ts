import { GoogleGenAI, Modality, Type } from "@google/genai";
import { CreationMode, AspectRatio, ImageModel } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY 环境变量未设置");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export interface MangaPanelContent {
  imageUrl: string;
  storyText: string;
  prompt: string;
  error?: string;
}

/**
 * 根据所选模型生成单个图像。
 * 封装了对不同模型（gemini-2.5-flash-image 和 imagen-4.0-generate-001）的API调用逻辑。
 * @param prompt - 用于生成图像的提示词。
 * @param model - 要使用的图像模型。
 * @param aspectRatio - 图像的宽高比。
 * @returns 返回一个包含imageUrl或错误信息的对象。
 */
async function generateImage(prompt: string, model: ImageModel, aspectRatio: '9:16' | '16:9'): Promise<{ imageUrl: string; error?: string }> {
    try {
        let imageUrl = '';
        if (model === 'imagen-4.0-generate-001') {
            const response = await ai.models.generateImages({
                model: 'imagen-4.0-generate-001',
                prompt: prompt,
                config: {
                    numberOfImages: 1,
                    outputMimeType: 'image/png',
                    aspectRatio: aspectRatio,
                },
            });
            const base64ImageBytes = response.generatedImages?.[0]?.image?.imageBytes;
            if (base64ImageBytes) {
                imageUrl = `data:image/png;base64,${base64ImageBytes}`;
            }
        } else { // 'gemini-2.5-flash-image'
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash-image',
                contents: { parts: [{ text: prompt }] },
                config: {
                    responseModalities: [Modality.IMAGE],
                    aspectRatio: aspectRatio
                },
            });
            const firstCandidate = response.candidates?.[0];

            if (response.promptFeedback?.blockReason) {
                return { imageUrl: '', error: `图片生成被阻止: ${response.promptFeedback.blockReason}` };
            }
            if (firstCandidate?.finishReason === 'NO_IMAGE') {
                return { imageUrl: '', error: "AI因内容策略拒绝生成图像。" };
            }
            const imagePart = firstCandidate?.content?.parts?.[0];
            if (imagePart && imagePart.inlineData) {
                imageUrl = `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`;
            }
        }

        if (!imageUrl) {
            return { imageUrl: '', error: "图片生成失败(未知原因)。" };
        }
        return { imageUrl };
    } catch (e) {
        console.error(`生成图片时捕获到错误 for prompt "${prompt}":`, e);
        const errorMessage = e instanceof Error ? e.message : "生成图片时发生未知错误。";
        return { imageUrl: '', error: errorMessage };
    }
}


// Generates a single panel
export const generateMangaPanel = async (prompt: string, mode: CreationMode, aspectRatio: AspectRatio, imageModel: ImageModel): Promise<MangaPanelContent> => {
  try {
    let imagePrompt: string;
    let storyPrompt: string;

    switch (mode) {
      case 'storybook':
        imagePrompt = `一幅顶级水准的儿童绘本插画，用于睡前故事。画风要求：温暖、梦幻、治愈。技术细节：1. 采用柔和的水彩笔触与发光效果结合，画面边缘有轻微羽化。2. 色彩基调为马卡龙色系（主色调：淡紫色、天空蓝、柠檬黄），光线柔和，仿佛笼罩在月光下。3. 角色设计：主角是叫Chloe的小女孩，她有微卷的头发，穿着淡紫色睡裙，总是赤着脚，紧紧抱着她的蓝色鲨鱼玩偶“小鳍”。他们的形象必须非常可爱、圆润。4. 画面中要点缀一些梦幻元素，如发光的星尘、半透明的泡泡或小巧的花朵。场景是：${prompt}。`;
        storyPrompt = `你是一位屡获殊荣的儿童睡前故事作家。请为以下场景创作一段文字，语言必须非常温柔、平静，且富有诗意，旨在让孩子感到安心和舒适。故事主角是小女孩Chloe和她最好的朋友——鲨鱼玩偶“小鳍”。内容要充满想象力，并且积极向上。请使用简单易懂的词语，创作一个简短的段落，营造一个甜美的梦境氛围。场景：“${prompt}”。`;
        break;
      case 'cartoon':
        imagePrompt = `一幅充满活力、色彩鲜艳、表现力强的现代3D卡通风格数字插画，让人联想到当代动画电影。角色应具有夸张的特征和动态的姿势。光线明亮欢快，环境细节丰富且充满奇思妙想。场景是：${prompt}。`;
        storyPrompt = `你是一位热门儿童动画节目的编剧。为以下场景写一段简短、有趣且引人入胜的对话或旁白。语调应轻松幽默，语言简单，适合幼儿。场景：“${prompt}”。`;
        break;
      case 'fantasy':
        imagePrompt = `一幅具有电影感的、令人叹为观止的奇幻数字绘画。风格应史诗般宏大且富有冒险精神，具有戏剧性的光照和丰富、细腻的纹理。想象一下来自一部奇幻大片的场景或奇幻小说的封面。环境应充满魔力、令人敬畏，包含发光符文、雄伟生物或古代遗迹等元素。场景是：${prompt}。`;
        storyPrompt = `你是一位正在编织宏大冒险故事的奇幻作家。为以下场景写一段简短但史诗般的旁白。语言应充满英雄气概和描述性，营造出奇迹和兴奋感。使用有力的词语来描述这个世界的魔法和神秘。场景：“${prompt}”。`;
        break;
      case 'manga':
      default:
        imagePrompt = `专业级的黑白漫画分镜，日式风格。要求：1. 构图充满动感和张力。2. 拥有清晰、锐利的线条艺术。3. 角色表情生动，富有戏剧性。4. 使用经典的网点纸（screentones）处理阴影和纹理，营造深度感。5. 如果有动作场面，必须加入夸张的速度线和效果线来增强冲击力。绝对不要出现任何颜色。场景是：${prompt}。`;
        storyPrompt = `你是一位经验丰富的漫画编剧。为以下场景写一段简短但极具冲击力的文字，可以是角色的内心独白、关键对话，或是精炼的旁白。文字需要与画面紧密结合，增强故事的悬念或情感深度。语言风格要凝练、有力。场景：“${prompt}”。`;
        break;
    }
    
    const apiAspectRatio = aspectRatio === 'portrait' ? '9:16' : '16:9';
    
    // Launch both requests in parallel
    const imagePromise = generateImage(imagePrompt, imageModel, apiAspectRatio);
    const storyResponsePromise = ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: storyPrompt,
    });
    
    const [imageResult, storyResponse] = await Promise.all([imagePromise, storyResponsePromise]);

    if (imageResult.error) {
        throw new Error(imageResult.error);
    }
    if (!imageResult.imageUrl) {
        console.error("图片生成失败，API响应未包含图片数据");
        throw new Error("图片生成失败或未返回数据。");
    }
    
    const storyText = storyResponse.text.trim();

    return { imageUrl: imageResult.imageUrl, storyText, prompt };

  } catch (error) {
    console.error("生成漫画分镜时出错:", error);
    if (error instanceof Error) {
        throw new Error(`生成分镜失败： ${error.message}`);
    }
    throw new Error("分镜生成过程中发生未知错误。");
  }
};

// Generates a multi-panel story
export const generateMultiPanelStory = async (storyIdea: string, mode: CreationMode, panelCount: number, aspectRatio: AspectRatio, imageModel: ImageModel): Promise<MangaPanelContent[]> => {
  try {
      const modeDescription = {
        manga: '经典黑白漫画',
        storybook: '温馨儿童绘本',
        cartoon: '卡通动画',
        fantasy: '史诗奇幻'
    }[mode];

    const storyBreakdownPrompt = `你是一个才华横溢的故事板创作者。我有一个故事想法，请你将其分解成${panelCount}个连续的、循序渐进的场景。为每个场景提供一个用于生成图片的“场景描述”，以及一段配合该场景的“故事文本”。请严格按照JSON格式返回一个包含${panelCount}个元素的数组。故事想法是：“${storyIdea}”。模式是“${modeDescription}”。`;

    const storyBreakdownResponse = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: storyBreakdownPrompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        scene_description: {
                            type: Type.STRING,
                            description: '用于AI绘画的详细场景描述。'
                        },
                        story_text: {
                            type: Type.STRING,
                            description: '配合该场景的故事文本或对话。'
                        }
                    },
                    required: ["scene_description", "story_text"]
                }
            }
        }
    });

    const scenes = JSON.parse(storyBreakdownResponse.text);
    if (!Array.isArray(scenes) || scenes.length === 0) {
      throw new Error('未能将故事分解为场景。');
    }

    const apiAspectRatio = aspectRatio === 'portrait' ? '9:16' : '16:9';
    const results: MangaPanelContent[] = [];
    const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

    for (const scene of scenes as { scene_description: string; story_text: string }[]) {
      // 将延迟增加到6.5秒，以严格遵守所有可用模型的最低API速率限制（高质量模型为10 RPM），从根本上解决429错误。
      await delay(6500);
      
      const imagePrompt = `风格：${modeDescription}。场景：${scene.scene_description}`;
      const imageResult = await generateImage(imagePrompt, imageModel, apiAspectRatio);
        
      results.push({ 
          imageUrl: imageResult.imageUrl, 
          storyText: scene.story_text, 
          prompt: scene.scene_description, 
          error: imageResult.error 
      });
    }

    return results;

  } catch (error) {
    console.error("生成多分镜故事时出错:", error);
    if (error instanceof Error) {
      throw new Error(`生成故事失败： ${error.message}`);
    }
    throw new Error("故事生成过程中发生未知错误。");
  }
};