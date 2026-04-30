import { FC, useState, useEffect } from 'react'
import { FilterSettings, ActiveFilters } from '../types'

interface ExportModalProps {
  videoUrl: string
  trimStart: number
  trimEnd: number
  filters: FilterSettings
  activeFilters: ActiveFilters
  onClose: () => void
}

export const ExportModal: FC<ExportModalProps> = ({ videoUrl, trimStart, trimEnd, filters, activeFilters, onClose }) => {
  const [quality, setQuality] = useState('480')
  const [fps, setFps] = useState('15')
  const [progress, setProgress] = useState(0)
  const [exporting, setExporting] = useState(false)
  const [complete, setComplete] = useState(false)
  const [gifUrl, setGifUrl] = useState<string | null>(null)
  const [ffmpeg, setFfmpeg] = useState<unknown>(null)

  useEffect(() => {
    import('@ffmpeg/ffmpeg').then(async ({ FFmpeg }) => {
      const ffmpegInstance = new FFmpeg()
      ffmpegInstance.on('progress', ({ progress: p }) => {
        setProgress(Math.round(p * 100))
      })
      await ffmpegInstance.load()
      setFfmpeg(ffmpegInstance)
    })
  }, [])

  const handleExport = async () => {
    if (!ffmpeg) return
    setExporting(true)
    setProgress(0)

    try {
      const ff = ffmpeg as { writeFile: (name: string, data: Uint8Array) => Promise<void>; exec: (args: string[]) => Promise<void>; readFile: (name: string) => Promise<{ buffer: ArrayBuffer }> }

      const response = await fetch(videoUrl)
      const videoBlob = await response.blob()
      const arrayBuffer = await videoBlob.arrayBuffer()
      const videoData = new Uint8Array(arrayBuffer)

      await ff.writeFile('input.mp4', videoData)

      const clipDuration = trimEnd - trimStart
      const scale = quality === '320' ? '320x240' : quality === '480' ? '480x360' : '720x540'
      const filterParts: string[] = []

      if (activeFilters.brightness && filters.brightness !== 0) {
        filterParts.push(`eq=brightness=${filters.brightness / 100}`)
      }
      if (activeFilters.contrast && filters.contrast !== 0) {
        filterParts.push(`eq=contrast=${filters.contrast / 100}`)
      }
      if (activeFilters.saturation && filters.saturation !== 0) {
        filterParts.push(`eq=saturation=${1 + filters.saturation / 100}`)
      }
      if (activeFilters.grayscale && filters.grayscale > 0) {
        filterParts.push('colorchannelmixer=.3:.4:.3:.3:.4:.3:.3:.3:.4')
      }
      if (activeFilters.sepia && filters.sepia > 0) {
        filterParts.push('colorchannelmixer=.393:.769:.189:0:.349:.686:.168:0:.272:.534:.131')
      }
      if (activeFilters.blur && filters.blur > 0) {
        filterParts.push(`boxblur=${filters.blur}:1`)
      }

      let mainFilter = `fps=${fps},scale=${scale}:flags=lanczos`
      if (filterParts.length > 0) {
        mainFilter += `,${filterParts.join(',')}`
      }

      await ff.exec([
        '-i', 'input.mp4',
        '-ss', trimStart.toString(),
        '-t', clipDuration.toString(),
        '-vf', mainFilter,
        '-f', 'gif',
        'output.gif'
      ])

      const data = await ff.readFile('output.gif')
      const bytes = new Uint8Array(data.buffer)
      const blob = new Blob([bytes], { type: 'image/gif' })
      const url = URL.createObjectURL(blob)
      setGifUrl(url)
      setComplete(true)
    } catch (err) {
      console.error(err)
      alert('Export failed: ' + (err as Error).message)
    } finally {
      setExporting(false)
    }
  }

  const handleDownload = () => {
    if (!gifUrl) return
    const a = document.createElement('a')
    a.href = gifUrl
    a.download = 'gif.gif'
    a.click()
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h2 className="modal-title">Export GIF</h2>

        {!complete ? (
          <>
            <div className="export-options">
              <label className="export-option">
                <span>Quality</span>
                <select value={quality} onChange={e => setQuality(e.target.value)}>
                  <option value="320">Low (320px)</option>
                  <option value="480">Medium (480px)</option>
                  <option value="720">High (720px)</option>
                </select>
              </label>
              <label className="export-option">
                <span>FPS</span>
                <select value={fps} onChange={e => setFps(e.target.value)}>
                  <option value="10">10 fps</option>
                  <option value="15">15 fps</option>
                  <option value="24">24 fps</option>
                </select>
              </label>
            </div>

            {exporting && (
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${progress}%` }} />
              <span className="progress-text">{progress}%</span>
            </div>
            )}

            <div className="modal-actions">
              <button className="btn-secondary" onClick={onClose} disabled={exporting}>Cancel</button>
              <button
                className={`btn-primary ${exporting ? 'btn-loading' : ''}`}
                disabled={exporting || !ffmpeg}
                onClick={handleExport}
              >
                {exporting ? (
                  <span className="loading-spinner"></span>
                ) : 'Export'}
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="export-complete">
              <p>✅ GIF exported successfully!</p>
            </div>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={onClose}>Close</button>
              <button className="btn-primary" onClick={handleDownload}>
                Download GIF
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}