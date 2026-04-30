import { FC, RefObject } from 'react'

interface VideoPreviewProps {
  videoRef: RefObject<HTMLVideoElement | null>
  src: string | undefined
  filters: string
  isPlaying: boolean
  currentTime: number
  duration: number
  onTogglePlay: () => void
  onTimeUpdate: () => void
  onLoadedMetadata: () => void
  onPlay: () => void
  onPause: () => void
}

export const VideoPreview: FC<VideoPreviewProps> = ({ 
  videoRef, 
  src, 
  filters, 
  isPlaying, 
  currentTime, 
  duration, 
  onTogglePlay,
  onTimeUpdate,
  onLoadedMetadata,
  onPlay,
  onPause
}) => {
  const formatTime = (seconds: number): string => {
    const s = Math.floor(seconds)
    const mins = Math.floor(s / 60)
    const secs = s % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="preview-container">
      <video
        ref={videoRef}
        src={src}
        className="video-preview"
        style={{ filter: filters }}
        onClick={onTogglePlay}
        onTimeUpdate={onTimeUpdate}
        onLoadedMetadata={onLoadedMetadata}
        onPlay={onPlay}
        onPause={onPause}
      />
      <button className="play-btn" onClick={onTogglePlay}>
        {isPlaying ? '⏸' : '▶'}
      </button>
      <div className="time-display">
        {formatTime(currentTime)} / {formatTime(duration)}
      </div>
    </div>
  )
}