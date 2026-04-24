export interface SlidePreset {
  name: string
  widthEmu: number
  heightEmu: number
}

export interface ConversionOptions {
  includeTitleSlide: boolean
  titleText: string
  subtitleText: string
  authorText: string
  slidePresetKey: string
  customWidthEmu: number
  customHeightEmu: number
  scrollDurationMs: number
  advanceTimingMs: number
  renderDpi: number
  imageFormat: 'png' | 'jpeg'
  jpegQuality: number
}

export interface PageData {
  pageNumber: number
  imageDataUrl: string
  previewDataUrl: string
  widthPx: number
  heightPx: number
}

export type ConversionStep =
  | 'idle'
  | 'rendering'
  | 'ready'
  | 'building_pptx'
  | 'injecting_animation'
  | 'done'
  | 'error'

export interface ConversionState {
  step: ConversionStep
  progress: number
  currentPage: number
  totalPages: number
  errorMessage: string
  outputBlob: Blob | null
  pages: PageData[]
}
