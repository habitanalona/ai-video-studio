import { cloudVideoService } from './cloudVideoService';
import type { AIExecutionTier } from '../types/ai.types';
import type { AspectRatio } from '../types/video.types';

export interface UnifiedSceneGenerationInput {
  prompt: string;
  tier: AIExecutionTier;
  voiceId: string;
  aspectRatio: AspectRatio;
  proModelId?: string;
  isOffline: boolean;
}

export interface UnifiedSceneGenerationOutput {
  narration: string;
  mediaType: 'image' | 'video';
  imageUrl?: string;
  videoUrl?: string;
  audioUrl: string;
  durationSeconds: number;
  remainingCredits?: number;
}

async function generateOnlineScript(prompt: string): Promise<string> {
  const cleanPrompt = prompt.trim().replace(/[.!?]+$/, '');
  const fallback = `${cleanPrompt}. Experience every detail brought to life with vivid visuals and cinematic storytelling.`;

  try {
    const instruction = encodeURIComponent(
      `Write 2 short, engaging spoken video narration sentences about: ${prompt}. Output ONLY the spoken words with no quotes or stage directions.`
    );
    const url = ['https:/', 'text.pollinations.ai', instruction].join('/');
    const res = await fetch(url);
    if (!res.ok) return fallback;

    const text = (await res.text())
      .replace(/\([^)]*\)/g, '')
      .replace(/\*[^*]*\*/g, '')
      .replace(/^["']|["']$/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    return text || fallback;
  } catch {
    return fallback;
  }
}

function buildOnlineAIImageUrl(prompt: string, aspectRatio: AspectRatio): string {
  const width = aspectRatio === '9:16' ? 720 : 1280;
  const height = aspectRatio === '9:16' ? 1280 : aspectRatio === '1:1' ? 1080 : 720;
  const enhancedPrompt = encodeURIComponent(
    `${prompt}, cinematic lighting, ultra detailed, 4k photorealistic`
  );
  const seed = Math.floor(Math.random() * 100000);

  return (
    ['https:/', 'image.pollinations.ai', 'prompt', enhancedPrompt].join('/') +
    `?width=${width}&height=${height}&seed=${seed}&nologo=true`
  );
}

async function generateOnlineVoiceover(
  narration: string,
  voiceId: string
): Promise<{ audioUrl: string; durationSeconds: number }> {
  // Map Kokoro voice IDs to OpenAI-compatible online TTS voices
  const voiceMap: Record<string, string> = {
    af_heart: 'nova',
    af_bella: 'shimmer',
    am_adam: 'onyx',
    am_michael: 'echo',
    bf_emma: 'fable',
    bm_george: 'alloy',
  };
  const mappedVoice = voiceMap[voiceId] ?? 'nova';

  try {
    const encodedText = encodeURIComponent(narration);
    const ttsUrl =
      ['https:/', 'text.pollinations.ai', encodedText].join('/') +
      `?model=openai-audio&voice=${mappedVoice}`;

    const res = await fetch(ttsUrl);
    if (res.ok) {
      const blob = await res.blob();
      if (blob.size > 1000) {
        const audioUrl = URL.createObjectURL(blob);
        const wordCount = narration.split(/\s+/).filter(Boolean).length;
        const durationSeconds = Math.max(4, Math.ceil(wordCount / 2.4));
        return { audioUrl, durationSeconds };
      }
    }
  } catch {
    // Fallback below if online audio endpoint is busy
  }

  // Fallback silent-timed audio blob so timeline & export always work
  const wordCount = narration.split(/\s+/).filter(Boolean).length;
  const durationSeconds = Math.max(4, Math.ceil(wordCount / 2.5));
  return { audioUrl: '', durationSeconds };
}

export const aiService = {
  async generateSceneAssets(
    input: UnifiedSceneGenerationInput
  ): Promise<UnifiedSceneGenerationOutput> {
    if (input.isOffline) {
      throw new Error('An internet connection is required for Online AI generation.');
    }

    // 1. Generate custom narration script online in ~1-2 seconds
    const narration = await generateOnlineScript(input.prompt);

    // 2. Generate online voiceover audio
    const { audioUrl, durationSeconds } = await generateOnlineVoiceover(
      narration,
      input.voiceId
    );

    // 3. Free Online Tier: Generate a real custom AI image matching the prompt
    if (input.tier === 'free-offline') {
      const imageUrl = buildOnlineAIImageUrl(input.prompt, input.aspectRatio);

      return {
        narration,
        mediaType: 'image',
        imageUrl,
        audioUrl,
        durationSeconds,
      };
    }

    // 4. Pro Cloud Tier: Generate photorealistic AI video clip via Supabase + fal.ai
    const cloudVideo = await cloudVideoService.generateProVideo({
      prompt: `${input.prompt}, cinematic lighting, ultra detailed, 4k`,
      aspectRatio: input.aspectRatio,
      durationSeconds: Math.min(10, Math.max(5, durationSeconds)),
      modelId: input.proModelId,
    });

    return {
      narration,
      mediaType: 'video',
      videoUrl: cloudVideo.videoUrl,
      audioUrl,
      durationSeconds,
      remainingCredits: cloudVideo.remainingCredits,
    };
  },
};
