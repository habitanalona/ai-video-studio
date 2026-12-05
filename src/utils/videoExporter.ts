import { Muxer, ArrayBufferTarget } from 'mp4-muxer';
import type { VideoProject } from '../types/project.types';
import type { ExportProgress } from '../types/video.types';
import { RESOLUTION_DIMENSIONS } from '../config/app.config';
import {
  createProceduralSceneBackdrop,
  drawCaptionOverlay,
  drawFrameWithKenBurns,
  loadImageElement,
} from './imageProcessor';
import {
  buildEstimatedWordTimestamps,
  getActiveCaptionChunk,
} from './audioProcessor';

const EXPORT_SAMPLE_RATE = 48000;

async function buildTimelinePcmAudio(
  scenes: VideoProject['scenes'],
  totalDurationSeconds: number,
  voiceVolume: number
): Promise<Float32Array<ArrayBuffer> | null> {
  const scenesWithAudio = scenes.filter((s) => Boolean(s.audioUrl));
  if (scenesWithAudio.length === 0 || voiceVolume <= 0) {
    return null;
  }

  const totalSamples = Math.max(1, Math.ceil(totalDurationSeconds * EXPORT_SAMPLE_RATE));
  const masterBuffer = new Float32Array(new ArrayBuffer(totalSamples * 4));
  const audioCtx = new AudioContext({ sampleRate: EXPORT_SAMPLE_RATE });

  try {
    let sceneStartSeconds = 0;

    for (const scene of scenes) {
      if (scene.audioUrl) {
        try {
          const response = await fetch(scene.audioUrl);
          const arrayBuffer = await response.arrayBuffer();
          const decoded = await audioCtx.decodeAudioData(arrayBuffer);

          // Mix down to mono channel at 48kHz
          const channelData = decoded.getChannelData(0);
          const startSample = Math.floor(sceneStartSeconds * EXPORT_SAMPLE_RATE);
          const maxSceneSamples = Math.floor(scene.durationSeconds * EXPORT_SAMPLE_RATE);
          const copyLength = Math.min(channelData.length, maxSceneSamples);

          for (let i = 0; i < copyLength; i++) {
            const targetIdx = startSample + i;
            if (targetIdx < masterBuffer.length) {
              masterBuffer[targetIdx] = Math.max(
                -1,
                Math.min(1, channelData[i] * voiceVolume)
              );
            }
          }
        } catch (err) {
          console.warn(`Skipping audio for scene ${scene.id}:`, err);
        }
      }

      sceneStartSeconds += scene.durationSeconds;
    }
  } finally {
    await audioCtx.close();
  }

  return masterBuffer;
}

export async function exportProjectToMp4(
  project: VideoProject,
  onProgress?: (progress: ExportProgress) => void
): Promise<Blob> {
  if (!('VideoEncoder' in window) || !('VideoFrame' in window)) {
    throw new Error(
      'Your browser does not support WebCodecs hardware MP4 export. Please use Chrome, Edge, or Brave.'
    );
  }

  const { aspectRatio, resolution, fps, bitrate, includeCaptions, includeAudio } =
    project.exportSettings;
  const { width, height } = RESOLUTION_DIMENSIONS[aspectRatio][resolution];

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize 2D rendering context.');
  }

  onProgress?.({
    stage: 'preparing',
    currentFrame: 0,
    totalFrames: 1,
    percentage: 2,
  });

  // Preload visual assets and caption timings for every scene
  const preparedScenes = await Promise.all(
    project.scenes.map(async (scene, idx) => {
      let visualSource: CanvasImageSource;
      let sourceWidth = width;
      let sourceHeight = height;

      if (scene.imageUrl) {
        try {
          const img = await loadImageElement(scene.imageUrl);
          visualSource = img;
          sourceWidth = img.naturalWidth || width;
          sourceHeight = img.naturalHeight || height;
        } catch {
          visualSource = createProceduralSceneBackdrop(width, height, scene.prompt, idx);
        }
      } else {
        visualSource = createProceduralSceneBackdrop(width, height, scene.prompt, idx);
      }

      const wordTimestamps = buildEstimatedWordTimestamps(
        scene.narration,
        scene.durationSeconds
      );

      return {
        scene,
        visualSource,
        sourceWidth,
        sourceHeight,
        wordTimestamps,
      };
    })
  );

  const totalDuration = preparedScenes.reduce(
    (sum, item) => sum + item.scene.durationSeconds,
    0
  );
  const totalFrames = Math.max(1, Math.round(totalDuration * fps));
  const frameDurationMicroseconds = Math.round(1_000_000 / fps);

  // Decode and align voiceover PCM samples if audio export is enabled
  const canEncodeAudio =
    includeAudio && 'AudioEncoder' in window && 'AudioData' in window;
  const timelinePcm = canEncodeAudio
    ? await buildTimelinePcmAudio(
        project.scenes,
        totalDuration,
        project.audioMix.voiceVolume
      )
    : null;

  const hasAudioTrack = Boolean(timelinePcm);

  const muxer = new Muxer({
    target: new ArrayBufferTarget(),
    video: {
      codec: 'avc',
      width,
      height,
    },
    audio: hasAudioTrack
      ? {
          codec: 'aac',
          numberOfChannels: 1,
          sampleRate: EXPORT_SAMPLE_RATE,
        }
      : undefined,
    firstTimestampBehavior: 'offset',
    fastStart: 'in-memory',
  });

  const videoEncoder = new VideoEncoder({
    output: (chunk, meta) =>
      muxer.addVideoChunk(
        chunk,
        meta,
        chunk.timestamp,
        chunk.duration ?? frameDurationMicroseconds
      ),
    error: (err) => {
      throw err;
    },
  });

  videoEncoder.configure({
    codec: 'avc1.4d002a', // H.264 Main Profile
    width,
    height,
    bitrate,
    framerate: fps,
  });

  let audioEncoder: AudioEncoder | null = null;
  if (hasAudioTrack) {
    audioEncoder = new AudioEncoder({
      output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
      error: (err) => {
        throw err;
      },
    });

    audioEncoder.configure({
      codec: 'mp4a.40.2', // AAC-LC
      numberOfChannels: 1,
      sampleRate: EXPORT_SAMPLE_RATE,
      bitrate: 128_000,
    });
  }

  // 1. Encode Video Frames
  let globalFrameIndex = 0;

  for (const item of preparedScenes) {
    const sceneFrames = Math.max(1, Math.round(item.scene.durationSeconds * fps));

    for (let f = 0; f < sceneFrames; f++) {
      const sceneProgress = f / sceneFrames;
      const sceneTimeSeconds = f / fps;

    const frameSource = item.scene.imageUrl
      ? item.visualSource
      : createProceduralSceneBackdrop(
          width,
          height,
          item.scene.prompt,
          item.scene.order,
          sceneProgress
        );

    drawFrameWithKenBurns(
      ctx,
      frameSource,
      item.sourceWidth,
      item.sourceHeight,
      sceneProgress,
      item.scene.kenBurns
    );


      if (includeCaptions && project.captionStyle.enabled && item.scene.narration) {
        const { chunkText } = getActiveCaptionChunk(
          item.wordTimestamps,
          sceneTimeSeconds
        );
        drawCaptionOverlay(ctx, chunkText, project.captionStyle);
      }

      const timestampMicroseconds = globalFrameIndex * frameDurationMicroseconds;
      const bitmap = await createImageBitmap(canvas);
      const frame = new VideoFrame(bitmap, {
        timestamp: timestampMicroseconds,
        duration: frameDurationMicroseconds,
      });
      bitmap.close();

      videoEncoder.encode(frame, { keyFrame: globalFrameIndex % fps === 0 });
      frame.close();

      globalFrameIndex++;

      if (globalFrameIndex % 10 === 0 || globalFrameIndex === totalFrames) {
        onProgress?.({
          stage: 'rendering-frames',
          currentFrame: globalFrameIndex,
          totalFrames,
          percentage: Math.min(90, Math.round((globalFrameIndex / totalFrames) * 90)),
        });
      }

      if (globalFrameIndex % 30 === 0) {
        await new Promise((r) => setTimeout(r, 0));
      }
    }
  }

  // 2. Encode AAC Audio Track if voiceover exists
  if (audioEncoder && timelinePcm) {
    onProgress?.({
      stage: 'muxing-audio',
      currentFrame: totalFrames,
      totalFrames,
      percentage: 94,
    });

    const chunkSize = 1024;
    for (let offset = 0; offset < timelinePcm.length; offset += chunkSize) {
      const length = Math.min(chunkSize, timelinePcm.length - offset);
      const chunkBuffer = new Float32Array(new ArrayBuffer(length * 4));
      chunkBuffer.set(timelinePcm.subarray(offset, offset + length));

      const audioData = new AudioData({
        format: 'f32-planar',
        sampleRate: EXPORT_SAMPLE_RATE,
        numberOfFrames: length,
        numberOfChannels: 1,
        timestamp: Math.round((offset / EXPORT_SAMPLE_RATE) * 1_000_000),
        data: chunkBuffer,
      });

      audioEncoder.encode(audioData);
      audioData.close();
    }

    await audioEncoder.flush();
  }

  await videoEncoder.flush();
  muxer.finalize();

  const mp4Blob = new Blob([muxer.target.buffer], { type: 'video/mp4' });
  const outputUrl = URL.createObjectURL(mp4Blob);

  onProgress?.({
    stage: 'complete',
    currentFrame: totalFrames,
    totalFrames,
    percentage: 100,
    outputBlob: mp4Blob,
    outputUrl,
  });

  return mp4Blob;
}
