import { useState, useCallback } from 'react';
import { CharacterEmotion } from '../types';

export function useCharacterState() {
  const [emotion, setEmotion] = useState<CharacterEmotion>('idle');
  const [speechBubble, setSpeechBubble] = useState<string>('');

  const updateEmotion = useCallback((newEmotion: CharacterEmotion, text?: string) => {
    setEmotion(newEmotion);
    if (text) {
      setSpeechBubble(text);
      // Auto clear after delay
      setTimeout(() => setSpeechBubble(''), 4000);
    }
  }, []);

  const clearSpeech = useCallback(() => {
    setSpeechBubble('');
  }, []);

  return { emotion, speechBubble, updateEmotion, clearSpeech };
}

export default useCharacterState;
