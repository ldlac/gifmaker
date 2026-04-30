export interface FilterSettings {
  brightness: number
  contrast: number
  saturation: number
  grayscale: number
  sepia: number
  blur: number
}

export interface ActiveFilters {
  brightness: boolean
  contrast: boolean
  saturation: boolean
  grayscale: boolean
  sepia: boolean
  blur: boolean
}

export interface FilterConfig {
  key: keyof FilterSettings
  label: string
  min?: number
  max: number
}

export const defaultFilters: FilterSettings = {
  brightness: 0,
  contrast: 0,
  saturation: 0,
  grayscale: 0,
  sepia: 0,
  blur: 0
}

export const defaultActiveFilters: ActiveFilters = {
  brightness: false,
  contrast: false,
  saturation: false,
  grayscale: false,
  sepia: false,
  blur: false
}