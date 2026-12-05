import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { useStudioStore } from '../../stores/studioStore';
import { RESOLUTION_DIMENSIONS } from '../../config/app.config';
import {
  createProceduralSceneBackdrop,
  drawCaptionOverlay,
  drawFrameWithKenBurns,
  loadImageElement,
} from '../../utils/imageProcessor';
import {
  buildEstimatedWordTimestamps,
  getActiveCaptionChunk,
} from '../../utils/audioProcessor';

export const PreviewPlayer: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const loadedImgRef = useRef<HTMLImageElement | null>(null);
  const [imageReadyTick, setImageReadyTick] = useState(0);

  const currentProject = useStudioStore((s) => s.currentProject);
  const selectedSceneId = useStudioStore((s) => s.selectedSceneId);
  const isPlaying = useStudioStore((s) => s.isPlaying);
  const setIsPlaying = useStudioStore((s) => s.setIsPlaying);
  const currentTimeSeconds = useStudioStore((s) => s.currentTimeSeconds);
  const setCurrentTimeSeconds = useStudioStore((s) => s.setCurrentTimeSeconds);

  const activeScene =
    currentProject.scenes.find((s) => s.id === selectedSceneId) ?? currentProject.scenes[0];

  const sceneIndex = Math.max(
    0,
    currentProject.scenes.findIndex((s) => s.id === activeScene?.id)
  );

  const { width, height } = RESOLUTION_DIMENSIONS[currentProject.aspectRatio]['720p'];

  // 1. Load & cache the scene image ONLY when imageUrl changes
  useEffect(() => {
    let cancelled = false;
    loadedImgRef.current = null;

    if (!activeScene?.imageUrl) {
      setImageReadyTick((t) => t + 1);
      return;
    }

    loadImageElement(activeScene.imageUrl)
      .then((img) => {
        if (cancelled) return;
        loadedImgRef.current = img;
        setImageReadyTick((t) => t + 1);
      })
      .catch((err) => {
        console.warn('Scene image failed to load:', err);
        if (!cancelled) {
          loadedImgRef.current = null;
          setImageReadyTick((t) => t + 1);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeScene?.imageUrl]);

  // 2. Playback timer loop
  useEffect(() => {
    if (!isPlaying || !activeScene) return;

    const startTimestamp = performance.now() - currentTimeSeconds * 1000;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = (now - startTimestamp) / 1000;
      if (elapsed >= activeScene.durationSeconds) {
        setCurrentTimeSeconds(0);
        setIsPlaying(false);
        return;
      }
      setCurrentTimeSeconds(elapsed);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [activeScene, currentTimeSeconds, isPlaying, setCurrentTimeSeconds, setIsPlaying]);

  // 3. Draw current frame synchronously using cached image or animated backdrop
  useEffect(() => {
    if (!activeScene || activeScene.mediaType === 'video') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const progress = Math.min(
      1,
      Math.max(0, currentTimeSeconds / Math.max(0.1, activeScene.durationSeconds))
    );

    const cachedImg = loadedImgRef.current;
    if (cachedImg) {
      drawFrameWithKenBurns(
        ctx,
        cachedImg,
        cachedImg.naturalWidth || width,
        cachedImg.naturalHeight || height,
        progress,
        activeScene.kenBurns
      );
    } else {
      const fallbackBackdrop = createProceduralSceneBackdrop(
        width,
        height,
        activeScene.prompt || `Scene ${sceneIndex + 1}`,
        sceneIndex,
        progress
      );
      drawFrameWithKenBurns(ctx, fallbackBackdrop, width, height, progress, activeScene.kenBurns);
    }

    if (currentProject.captionStyle.enabled && activeScene.narration) {
      const words = buildEstimatedWordTimestamps(
        activeScene.narration,
        activeScene.durationSeconds
      );
      const { chunkText } = getActiveCaptionChunk(words, currentTimeSeconds);
      drawCaptionOverlay(ctx, chunkText, currentProject.captionStyle);
    }
  }, [
    activeScene,
    currentProject.captionStyle,
    currentTimeSeconds,
    height,
    imageReadyTick,
    sceneIndex,
    width,
  ]);

  if (!activeScene) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', width: '100%' }}>
      <div className="player-wrapper">
        {activeScene.mediaType === 'video' && activeScene.videoUrl ? (
          <>
            <video
              src={activeScene.videoUrl}
              className="player-video"
              controls
              playsInline
              loop
            />
            {currentProject.captionStyle.enabled && activeScene.narration && (
              <div className="player-caption-overlay">{activeScene.narration}</div>
            )}
          </>
        ) : (
          <canvas
            ref={canvasRef}
            width={width}
            height={height}
            className="player-canvas"
          />
        )}
      </div>

      <div className="player-transport-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <button
            type="button"
            className="primary-button"
            onClick={() => setIsPlaying(!isPlaying)}
          >
            {isPlaying ? <Pause size={15} /> : <Play size={15} />}
            <span>{isPlaying ? 'Pause' : 'Preview Scene'}</span>
          </button>

          <button
            type="button"
            className="secondary-button"
            aria-label="Restart scene preview"
            onClick={() => {
              setIsPlaying(false);
              setCurrentTimeSeconds(0);
            }}
          >
            <RotateCcw size={15} />
          </button>
        </div>

        <span className="timecode-display">
          {currentTimeSeconds.toFixed(1)}s / {activeScene.durationSeconds.toFixed(1)}s
        </span>
      </div>
    </div>
  );
};
