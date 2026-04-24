import PptxGenJS from 'pptxgenjs'
import type { PageData, ConversionOptions } from '../types'
import { SLIDE_PRESETS, EMU_PER_INCH } from './constants'

export function getSlideSize(options: ConversionOptions) {
  if (options.slidePresetKey === 'CUSTOM') {
    return { widthEmu: options.customWidthEmu, heightEmu: options.customHeightEmu }
  }
  const preset = SLIDE_PRESETS[options.slidePresetKey]
  return { widthEmu: preset.widthEmu, heightEmu: preset.heightEmu }
}

export async function buildPptx(
  pages: PageData[],
  options: ConversionOptions,
): Promise<ArrayBuffer> {
  const pptx = new PptxGenJS()
  const { widthEmu, heightEmu } = getSlideSize(options)
  const cwIn = widthEmu / EMU_PER_INCH
  const chIn = heightEmu / EMU_PER_INCH

  pptx.defineLayout({ name: 'BANNER', width: cwIn, height: chIn })
  pptx.layout = 'BANNER'

  if (options.includeTitleSlide) {
    const slide = pptx.addSlide()
    slide.background = { color: '111111' }

    if (options.titleText) {
      slide.addText(options.titleText, {
        x: 0.3, y: chIn * 0.1, w: cwIn * 0.7, h: chIn * 0.45,
        fontSize: Math.max(12, Math.round(chIn * 18)),
        bold: true, color: 'FFFFFF', fontFace: 'Arial', valign: 'middle',
      })
    }
    if (options.subtitleText) {
      slide.addText(options.subtitleText, {
        x: 0.3, y: chIn * 0.55, w: cwIn * 0.6, h: chIn * 0.3,
        fontSize: Math.max(10, Math.round(chIn * 14)),
        color: 'FFD700', fontFace: 'Arial', valign: 'middle',
      })
    }
    if (options.authorText) {
      slide.addText(`featured by ${options.authorText}`, {
        x: cwIn - 3.5, y: chIn * 0.6, w: 3.2, h: chIn * 0.3,
        fontSize: Math.max(8, Math.round(chIn * 10)),
        color: 'AAAAAA', fontFace: 'Arial', align: 'right', valign: 'middle',
      })
    }
  }

  for (const page of pages) {
    const imgHeightIn = (page.heightPx / page.widthPx) * cwIn
    const slide = pptx.addSlide()
    slide.addImage({
      data: page.imageDataUrl,
      x: 0, y: 0, w: cwIn, h: imgHeightIn,
    })
  }

  return pptx.write({ outputType: 'arraybuffer' }) as Promise<ArrayBuffer>
}
