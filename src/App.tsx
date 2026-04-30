import { useState, useRef, useCallback } from "react";
import { Header } from "./components/Header";
import { DropZone } from "./components/DropZone";
import { VideoPreview } from "./components/VideoPreview";
import { Timeline } from "./components/Timeline";
import { FilterPanel } from "./components/FilterPanel";
import { ExportModal } from "./components/ExportModal";
import {
  FilterSettings,
  ActiveFilters,
  defaultFilters,
  defaultActiveFilters,
} from "./types";
import "./App.css";

export const App = () => {
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(0);
  const [duration, setDuration] = useState(0);
  const [filters, setFilters] = useState<FilterSettings>(defaultFilters);
  const [activeFilters, setActiveFilters] =
    useState<ActiveFilters>(defaultActiveFilters);
  const [showExportModal, setShowExportModal] = useState(false);
  const [thumbnails, setThumbnails] = useState<string[]>([]);

  const videoRef = useRef<HTMLVideoElement>(null);

  const handleFile = useCallback((file: File | undefined) => {
    if (!file) return;
    const validTypes = [
      "video/mp4",
      "video/webm",
      "video/quicktime",
      "video/x-msvideo",
    ];
    if (
      !validTypes.includes(file.type) &&
      !file.name.match(/\.(mp4|webm|mov|avi)$/i)
    ) {
      alert("Invalid file type. Please upload MP4, WebM, MOV, or AVI.");
      return;
    }
    if (file.size > 100 * 1024 * 1024) {
      alert("File too large. Maximum size is 100MB.");
      return;
    }
    setVideoFile(file);
    const url = URL.createObjectURL(file);
    setVideoUrl(url);
    setTrimStart(0);
    setTrimEnd(0);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      const file = e.dataTransfer.files[0];
      handleFile(file);
    },
    [handleFile],
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      handleFile(file);
    },
    [handleFile],
  );

  const togglePlay = useCallback(() => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play();
    }
    setIsPlaying(!isPlaying);
  }, [isPlaying]);

  const handleTimeUpdate = useCallback(() => {
    if (!videoRef.current || !trimEnd) return;
    const currentTime = videoRef.current.currentTime;
    if (currentTime >= trimEnd) {
      videoRef.current.currentTime = trimStart;
    }
  }, [trimStart, trimEnd]);

  const handleLoadedMetadata = useCallback(() => {
    if (!videoRef.current) return;
    const dur = videoRef.current.duration;
    setDuration(dur);
    setTrimEnd(dur);
    generateThumbnails(videoRef.current, dur);
  }, []);

  const handleSeek = useCallback((time: number) => {
    if (!videoRef.current) return;
    videoRef.current.currentTime = time;
  }, []);

  const generateThumbnails = async (video: HTMLVideoElement, dur: number) => {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const thumbWidth = 160;
    const thumbHeight = 90;
    canvas.width = thumbWidth;
    canvas.height = thumbHeight;

    const thumbs: string[] = [];
    const interval = Math.max(0.5, dur / 20);

    for (let i = 0; i < 20; i++) {
      const time = i * interval;
      if (time > dur) break;

      await new Promise<void>((resolve) => {
        const handleSeek = () => {
          ctx.drawImage(video, 0, 0, thumbWidth, thumbHeight);
          thumbs.push(canvas.toDataURL("image/jpeg", 0.5));
          video.removeEventListener("seeked", handleSeek);
          resolve();
        };
        video.addEventListener("seeked", handleSeek);
        video.currentTime = time;
      });
    }

    setThumbnails(thumbs);
  };

  const handleFilterChange = (filter: keyof FilterSettings, value: number) => {
    setFilters((prev) => ({ ...prev, [filter]: value }));
  };

  const handleFilterToggle = (filter: keyof ActiveFilters) => {
    setActiveFilters((prev) => ({ ...prev, [filter]: !prev[filter] }));
  };

  const getCssFilters = (): string => {
    const parts: string[] = [];
    if (activeFilters.brightness && filters.brightness !== 0) {
      parts.push(`brightness(${100 + filters.brightness}%)`);
    }
    if (activeFilters.contrast && filters.contrast !== 0) {
      parts.push(`contrast(${100 + filters.contrast}%)`);
    }
    if (activeFilters.saturation && filters.saturation !== 0) {
      parts.push(`saturate(${100 + filters.saturation}%)`);
    }
    if (activeFilters.grayscale && filters.grayscale > 0) {
      parts.push(`grayscale(${filters.grayscale}%)`);
    }
    if (activeFilters.sepia && filters.sepia > 0) {
      parts.push(`sepia(${filters.sepia}%)`);
    }
    if (activeFilters.blur && filters.blur > 0) {
      parts.push(`blur(${filters.blur}px)`);
    }
    return parts.length > 0 ? parts.join(" ") : "none";
  };

  return (
    <div className="app">
      <Header onExport={() => setShowExportModal(true)} disabled={!videoFile} />

      <main className="main">
        {!videoFile ? (
          <DropZone
            onFile={handleFile}
            onDrop={handleDrop}
            onFileInput={handleFileInput}
          />
        ) : (
          <div className="editor">
            <VideoPreview
              videoRef={videoRef}
              src={videoUrl || undefined}
              filters={getCssFilters()}
              isPlaying={isPlaying}
              currentTime={videoRef.current?.currentTime || 0}
              duration={duration}
              onTogglePlay={togglePlay}
              onTimeUpdate={handleTimeUpdate}
              onLoadedMetadata={handleLoadedMetadata}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
            />

            <Timeline
              duration={duration}
              trimStart={trimStart}
              trimEnd={trimEnd}
              thumbnails={thumbnails}
              onTrimStartChange={setTrimStart}
              onTrimEndChange={setTrimEnd}
              onSeek={handleSeek}
            />

            <FilterPanel
              filters={filters}
              activeFilters={activeFilters}
              onFilterChange={handleFilterChange}
              onFilterToggle={handleFilterToggle}
            />
          </div>
        )}
      </main>

      {showExportModal && videoUrl && (
        <ExportModal
          videoUrl={videoUrl}
          trimStart={trimStart}
          trimEnd={trimEnd}
          filters={filters}
          activeFilters={activeFilters}
          onClose={() => setShowExportModal(false)}
        />
      )}
    </div>
  );
};

export default App;
