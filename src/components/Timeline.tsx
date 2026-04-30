import { FC, useState, useCallback, useEffect } from 'react'

interface TimelineProps {
  duration: number
  trimStart: number
  trimEnd: number
  thumbnails: string[]
  onTrimStartChange: (v: number) => void
  onTrimEndChange: (v: number) => void
  onSeek: (time: number) => void
}

export const Timeline: FC<TimelineProps> = ({ 
  duration, 
  trimStart, 
  trimEnd, 
  thumbnails,
  onTrimStartChange,
  onTrimEndChange,
  onSeek
}) => {
  const [isDragging, setIsDragging] = useState<'start' | 'end' | null>(null)

  const formatTime = (seconds: number): string => {
    const s = Math.floor(seconds)
    const mins = Math.floor(s / 60)
    const secs = s % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const handleMouseDown = (type: 'start' | 'end') => (e: React.MouseEvent) => {
    e.preventDefault()
    setIsDragging(type)
  }

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging || !duration) return
    const track = document.querySelector('.timeline-track') as HTMLElement
    if (!track) return
    const rect = track.getBoundingClientRect()
    const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width))
    const percent = x / rect.width
    const time = percent * duration

    if (isDragging === 'start') {
      onTrimStartChange(Math.min(time, trimEnd - 0.5))
    } else {
      onTrimEndChange(Math.max(time, trimStart + 0.5))
    }
    onSeek(time)
  }, [isDragging, duration, trimStart, trimEnd, onTrimStartChange, onTrimEndChange, onSeek])

  const handleMouseUp = useCallback(() => {
    setIsDragging(null)
  }, [])

  const handleClick = (e: React.MouseEvent<HTMLElement>) => {
    if (isDragging || !duration) return
    const track = e.currentTarget
    const rect = track.getBoundingClientRect()
    const x = e.clientX - rect.left
    const percent = Math.max(0, Math.min(x / rect.width, 1))
    const time = percent * duration
    onSeek(time)
  }

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove)
      window.addEventListener('mouseup', handleMouseUp)
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isDragging, handleMouseMove, handleMouseUp])

  return (
    <div className="timeline">
      <h3 className="section-title">Trim</h3>
      <div className="trim-controls">
        <div className="time-input-row">
          <label className="time-input">
            <span>Start</span>
            <input
              type="number"
              value={trimStart}
              min={0}
              max={duration}
              step={0.1}
              onChange={(e) => {
                const v = parseFloat(e.target.value) || 0
                onTrimStartChange(Math.min(v, trimEnd - 0.5))
              }}
            />
          </label>
          <label className="time-input">
            <span>End</span>
            <input
              type="number"
              value={trimEnd}
              min={0}
              max={duration}
              step={0.1}
              onChange={(e) => {
                const v = parseFloat(e.target.value) || 0
                onTrimEndChange(Math.max(v, trimStart + 0.5))
              }}
            />
          </label>
        </div>
        <div 
          className="timeline-track"
          style={{ position: 'relative', height: '80px', background: 'var(--surface-elevated)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}
          onClick={handleClick}
        >
          <div className="timeline-thumbnails">
            {thumbnails.map((src, i) => (
              <img key={i} src={src} className="timeline-thumb" alt="" />
            ))}
          </div>
          <div 
            className="trim-region"
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: `${(trimStart / duration) * 100}%`,
              width: `${((trimEnd - trimStart) / duration) * 100}%`,
              background: 'rgba(255, 107, 53, 0.3)',
              borderLeft: '3px solid var(--primary)',
              borderRight: '3px solid var(--primary)',
              pointerEvents: 'none'
            }}
          />
          <div 
            className="trim-handle trim-handle-start"
            style={{ 
              position: 'absolute', 
              top: 0, 
              bottom: 0, 
              width: '16px', 
              marginLeft: '-8px',
              left: `${(trimStart / duration) * 100}%`,
              background: 'var(--primary)',
              border: '2px solid var(--text-primary)',
              cursor: 'ew-resize',
              zIndex: 10,
              borderRadius: '2px'
            }}
            onMouseDown={handleMouseDown('start')}
          />
          <div 
            className="trim-handle trim-handle-end"
            style={{ 
              position: 'absolute', 
              top: 0, 
              bottom: 0, 
              width: '16px', 
              marginLeft: '-8px',
              left: `${(trimEnd / duration) * 100}%`,
              background: 'var(--primary)',
              border: '2px solid var(--text-primary)',
              cursor: 'ew-resize',
              zIndex: 10,
              borderRadius: '2px'
            }}
            onMouseDown={handleMouseDown('end')}
          />
        </div>
        <div className="duration-display">
          Duration: {formatTime(trimEnd - trimStart)}
        </div>
      </div>
    </div>
  )
}