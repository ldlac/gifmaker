import { FC, ChangeEvent } from 'react'
import { FilterSettings, ActiveFilters, FilterConfig } from '../types'

interface FilterPanelProps {
  filters: FilterSettings
  activeFilters: ActiveFilters
  onFilterChange: (filter: keyof FilterSettings, value: number) => void
  onFilterToggle: (filter: keyof ActiveFilters) => void
}

export const FilterPanel: FC<FilterPanelProps> = ({ 
  filters, 
  activeFilters, 
  onFilterChange, 
  onFilterToggle 
}) => {
  const rangeFilters: FilterConfig[] = [
    { key: 'brightness', label: '☀️ Brightness', min: -100, max: 100 },
    { key: 'contrast', label: '◐ Contrast', min: -100, max: 100 },
    { key: 'saturation', label: '🎨 Saturation', min: -100, max: 100 },
  ]

  const toggleFilters: FilterConfig[] = [
    { key: 'grayscale', label: '⬛ Grayscale', max: 100 },
    { key: 'sepia', label: '📜 Sepia', max: 100 },
    { key: 'blur', label: '💨 Blur', max: 10 },
  ]

  return (
    <div className="filter-panel">
      <h3 className="section-title">Filters</h3>
      <div className="filter-grid">
        {rangeFilters.map(f => (
          <div key={f.key} className={`filter-item ${activeFilters[f.key] ? 'active' : ''}`}>
            <button
              className="filter-toggle"
              onClick={() => onFilterToggle(f.key)}
            >
              {f.label}
            </button>
            {activeFilters[f.key] && (
              <div className="filter-slider-container">
                <input
                  type="range"
                  className="filter-slider"
                  min={f.min}
                  max={f.max}
                  value={filters[f.key]}
                  onChange={(e) => onFilterChange(f.key, parseInt(e.target.value))}
                />
              </div>
            )}
          </div>
        ))}
        {toggleFilters.map(f => (
          <div key={f.key} className={`filter-item ${activeFilters[f.key] ? 'active' : ''}`}>
            <button
              className="filter-toggle"
              onClick={() => onFilterToggle(f.key)}
            >
              {f.label}
            </button>
            {activeFilters[f.key] && (
              <div className="filter-slider-container">
                <input
                  type="range"
                  className="filter-slider"
                  min={0}
                  max={f.max}
                  value={filters[f.key]}
                  onChange={(e) => onFilterChange(f.key, parseInt(e.target.value))}
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}