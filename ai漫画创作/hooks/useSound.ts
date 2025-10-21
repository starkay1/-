import { useCallback, useMemo } from 'react';

/**
 * 一个用于播放音效的自定义Hook。
 * @param soundUrl - 音效文件的URL。
 * @returns 返回一个播放音效的函数。
 */
export const useSound = (soundUrl: string) => {
  // 使用 useMemo 来确保 Audio 对象只被创建一次
  const audio = useMemo(() => {
    if (typeof Audio !== 'undefined') {
      return new Audio(soundUrl);
    }
    return null;
  }, [soundUrl]);

  // 使用 useCallback 来记忆播放函数
  const play = useCallback(() => {
    if (audio) {
      audio.currentTime = 0; // 允许快速重复播放
      audio.play().catch(e => console.error("播放音效失败:", e));
    }
  }, [audio]);

  return play;
};
