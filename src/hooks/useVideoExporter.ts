import { useCallback, useState } from 'react';
import { useStudioStore } from '../stores/studioStore';
import { useAppStore } from '../stores/appStore';
import { exportProjectToMp4 } from '../utils/videoExporter';
import { downloadBlob, sanitizeFilename } from '../utils/fileManager';

export function useVideoExporter() {
  const [isExporting, setIsExporting] = useState(false);

  const currentProject = useStudioStore((s) => s.currentProject);
  const exportProgress = useStudioStore((s) => s.exportProgress);
  const setExportProgress = useStudioStore((s) => s.setExportProgress);
  const addNotification = useAppStore((s) => s.addNotification);

  const startExport = useCallback(
    async (autoDownload = true) => {
      if (isExporting) return null;

      setIsExporting(true);
      setExportProgress({
        stage: 'preparing',
        currentFrame: 0,
        totalFrames: 1,
        percentage: 0,
      });

      try {
        const mp4Blob = await exportProjectToMp4(currentProject, (progress) => {
          setExportProgress(progress);
        });

        if (autoDownload) {
          const filename = sanitizeFilename(currentProject.title, 'mp4');
          downloadBlob(mp4Blob, filename);
        }

        addNotification({
          type: 'success',
          title: 'MP4 Export Complete',
          message: `"${currentProject.title}" was compiled locally in your browser.`,
        });

        return mp4Blob;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Local MP4 video export failed.';
        setExportProgress({
          stage: 'error',
          currentFrame: 0,
          totalFrames: 1,
          percentage: 0,
          errorMessage: message,
        });
        addNotification({
          type: 'error',
          title: 'Export Error',
          message,
        });
        return null;
      } finally {
        setIsExporting(false);
      }
    },
    [addNotification, currentProject, isExporting, setExportProgress]
  );

  const resetExport = useCallback(() => {
    setExportProgress(null);
  }, [setExportProgress]);

  return {
    isExporting,
    exportProgress,
    startExport,
    resetExport,
  };
}
