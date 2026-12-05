import type { WordTimestamp } from '../types/audio.types';

export async function getAudioDurationFromUrl(url: string): Promise<number> {
  return new Promise((resolve, reject) => {
    const audio = new Audio();
    audio.preload = 'metadata';

    audio.onloadedmetadata = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        resolve(Number(audio.duration.toFixed(2)));
      } else {
        resolve(4.0);
      }
    };

    audio.onerror = () => reject(new Error('Unable to read audio metadata.'));
    audio.src = url;
  });
}

export function buildEstimatedWordTimestamps(
  narration: string,
  totalDurationSeconds: number
): WordTimestamp[] {
  const words = narration
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) return [];

  const totalCharacters = words.reduce((sum, w) => sum + w.length, 0);
  let cursor = 0;

  return words.map((word) => {
    const weight = word.length / Math.max(1, totalCharacters);
    const wordDuration = totalDurationSeconds * weight;
    const entry: WordTimestamp = {
      word,
      startTime: Number(cursor.toFixed(3)),
      endTime: Number((cursor + wordDuration).toFixed(3)),
    };
    cursor += wordDuration;
    return entry;
  });
}

export function getActiveCaptionChunk(
  words: WordTimestamp[],
  currentTimeSeconds: number,
  wordsPerChunk = 6
): { chunkText: string; activeWordIndex: number } {
  if (words.length === 0) {
    return { chunkText: '', activeWordIndex: -1 };
  }

  let currentIndex = words.findIndex(
    (w) => currentTimeSeconds >= w.startTime && currentTimeSeconds <= w.endTime
  );

  if (currentIndex === -1) {
    currentIndex = currentTimeSeconds >= words[words.length - 1].endTime ? words.length - 1 : 0;
  }

  const chunkStart = Math.floor(currentIndex / wordsPerChunk) * wordsPerChunk;
  const chunkSlice = words.slice(chunkStart, chunkStart + wordsPerChunk);

  return {
    chunkText: chunkSlice.map((w) => w.word).join(' '),
    activeWordIndex: currentIndex - chunkStart,
  };
}
