import React from 'react';
import { Image, Mic, Sparkles } from 'lucide-react';
import { useAppStore } from '../../stores/appStore';
import { PromptEditor } from './PromptEditor';
import { ImageGenerator } from './ImageGenerator';
import { VoiceGenerator } from './VoiceGenerator';
import { AudioControls } from './AudioControls';
import { PreviewPlayer } from './PreviewPlayer';
import { VideoTimeline } from './VideoTimeline';
import { ExportPanel } from './ExportPanel';

export const VideoStudio: React.FC = () => {
  const activeStudioTab = useAppStore((s) => s.activeStudioTab);
  const setActiveStudioTab = useAppStore((s) => s.setActiveStudioTab);

  return (
    <div className="studio-workspace">
      {/* Left Pane: AI Prompt, Visuals, Voice & Export Controls */}
      <div className="studio-controls-pane">
        <div className="studio-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeStudioTab === 'prompt'}
            className={`studio-tab ${activeStudioTab === 'prompt' ? 'active' : ''}`}
            onClick={() => setActiveStudioTab('prompt')}
          >
            <Sparkles size={14} /> AI Prompt
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeStudioTab === 'visuals'}
            className={`studio-tab ${activeStudioTab === 'visuals' ? 'active' : ''}`}
            onClick={() => setActiveStudioTab('visuals')}
          >
            <Image size={14} /> Visuals
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeStudioTab === 'voice'}
            className={`studio-tab ${activeStudioTab === 'voice' ? 'active' : ''}`}
            onClick={() => setActiveStudioTab('voice')}
          >
            <Mic size={14} /> Voice
          </button>
        </div>

        {activeStudioTab === 'prompt' && <PromptEditor />}
        {activeStudioTab === 'visuals' && <ImageGenerator />}
        {activeStudioTab === 'voice' && <VoiceGenerator />}

        <ExportPanel />
      </div>

      {/* Center/Right Pane: Live Video/Canvas Preview & Audio Mixer */}
      <div className="studio-stage-pane">
        <PreviewPlayer />
        <AudioControls />
      </div>

      {/* Bottom Pane: Multi-Scene Timeline */}
      <div className="studio-timeline-pane">
        <VideoTimeline />
      </div>
    </div>
  );
};
