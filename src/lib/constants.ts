import type { SlidePreset, ConversionOptions } from '../types'

export const EMU_PER_INCH = 914400

export const SLIDE_PRESETS: Record<string, SlidePreset> = {
  ULTRA_WIDE: {
    name: '초울트라와이드 (전광판) 6.5:1',
    widthEmu: 12193588,
    heightEmu: 1871663,
  },
  WIDE_16_9: {
    name: '와이드 16:9',
    widthEmu: 9144000,
    heightEmu: 5143500,
  },
  STD_4_3: {
    name: '표준 4:3',
    widthEmu: 9144000,
    heightEmu: 6858000,
  },
  CUSTOM: {
    name: '커스텀',
    widthEmu: 9144000,
    heightEmu: 5143500,
  },
}

export const DEFAULT_OPTIONS: ConversionOptions = {
  includeTitleSlide: false,
  titleText: '',
  subtitleText: '',
  authorText: '',
  slidePresetKey: 'ULTRA_WIDE',
  customWidthEmu: 9144000,
  customHeightEmu: 5143500,
  scrollDurationMs: 15000,
  advanceTimingMs: 11000,
  renderDpi: 150,
  imageFormat: 'png',
  jpegQuality: 0.9,
}
