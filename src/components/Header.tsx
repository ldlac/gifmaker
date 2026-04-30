import { FC } from 'react'

interface HeaderProps {
  onExport: () => void
  disabled: boolean
}

export const Header: FC<HeaderProps> = ({ onExport, disabled }) => {
  return (
    <header className="header">
      <h1 className="logo">Gifmaker</h1>
      <button
        className="export-btn"
        disabled={disabled}
        onClick={onExport}
      >
        Export GIF
      </button>
    </header>
  )
}