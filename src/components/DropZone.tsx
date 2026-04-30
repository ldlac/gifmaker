import { FC, ChangeEvent } from 'react'

interface DropZoneProps {
  onFile: (file: File) => void
  onDrop: (e: React.DragEvent<HTMLDivElement>) => void
  onFileInput: (e: ChangeEvent<HTMLInputElement>) => void
}

export const DropZone: FC<DropZoneProps> = ({ onDrop, onFileInput }) => {
  return (
    <div
      className="dropzone"
      onDrop={onDrop}
      onDragOver={(e) => e.preventDefault()}
      onClick={() => document.getElementById('file-input')?.click()}
    >
      <input
        type="file"
        id="file-input"
        accept=".mp4,.webm,.mov,.avi,video/*"
        onChange={onFileInput}
        style={{ display: 'none' }}
      />
      <div className="dropzone-icon">📹</div>
      <p className="dropzone-text">Drop video here or click to upload</p>
      <p className="dropzone-hint">MP4, WebM, MOV, AVI (max 100MB)</p>
    </div>
  )
}