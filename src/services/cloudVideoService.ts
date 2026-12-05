import { getSupabaseClient } from './supabaseClient';
import { SUPABASE_CONFIG } from '../config/supabase.config';
import { AI_DEFAULTS } from '../config/ai.config';
import type { AspectRatio } from '../types/video.types';

export interface CloudVideoResponse {
  videoUrl: string;
  remainingCredits: number;
  modelUsed: string;
}

export interface CloudImageResponse {
  imageUrl: string;
  remainingCredits: number;
}

export const cloudVideoService = {
  async generateProVideo(params: {
    prompt: string;
    aspectRatio: AspectRatio;
    durationSeconds?: number;
    modelId?: string;
    imageUrl?: string;
  }): Promise<CloudVideoResponse> {
    const supabase = getSupabaseClient();
    if (!supabase) {
      throw new Error('Supabase is not configured. Please check your environment keys.');
    }

    const { data, error } = await supabase.functions.invoke<CloudVideoResponse>(
      SUPABASE_CONFIG.edgeFunctions.generateVideo,
      {
        body: {
          prompt: params.prompt,
          aspectRatio: params.aspectRatio,
          durationSeconds: params.durationSeconds ?? 5,
          modelId: params.modelId ?? AI_DEFAULTS.defaultProVideoModelId,
          imageUrl: params.imageUrl,
        },
      }
    );

    if (error) {
      throw new Error(error.message || 'Pro video generation failed on server.');
    }

    if (!data?.videoUrl) {
      throw new Error('Server returned an empty video URL.');
    }

    return data;
  },

  async generateProImage(params: {
    prompt: string;
    aspectRatio: AspectRatio;
    modelId?: string;
  }): Promise<CloudImageResponse> {
    const supabase = getSupabaseClient();
    if (!supabase) {
      throw new Error('Supabase is not configured. Please check your environment keys.');
    }

    const { data, error } = await supabase.functions.invoke<CloudImageResponse>(
      SUPABASE_CONFIG.edgeFunctions.generateImage,
      {
        body: {
          prompt: params.prompt,
          aspectRatio: params.aspectRatio,
          modelId: params.modelId ?? AI_DEFAULTS.defaultProImageModelId,
        },
      }
    );

    if (error) {
      throw new Error(error.message || 'Pro image generation failed on server.');
    }

    if (!data?.imageUrl) {
      throw new Error('Server returned an empty image URL.');
    }

    return data;
  },
};
