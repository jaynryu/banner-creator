import * as pdfjsLib from 'pdfjs-dist'
import type { PageData, ConversionOptions } from '../types'

export function initPdfWorker() {
  pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs'
}

function canvasToDataUrl(
  canvas: HTMLCanvasElement,
  format: 'png' | 'jpeg',
  quality: number,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const mimeType = format === 'jpeg' ? 'image/jpeg' : 'image/png'
    canvas.toBlob(
      (blob) => {
        if (!blob) { reject(new Error('Canvas toBlob returned null')); return }
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result as string)
        reader.onerror = reject
        reader.readAsDataURL(blob)
      },
      mimeType,
      quality,
    )
  })
}

export async function* renderAllPages(
  file: File,
  options: Pick<ConversionOptions, 'renderDpi' | 'imageFormat' | 'jpegQuality'>,
  onTotalPages?: (total: number) => void,
): AsyncGenerator<PageData> {
  const arrayBuffer = await file.arrayBuffer()
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise
  const totalPages = pdf.numPages

  onTotalPages?.(totalPages)

  for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
    const page = await pdf.getPage(pageNum)
    const scale = options.renderDpi / 72
    const viewport = page.getViewport({ scale })

    const canvas = document.createElement('canvas')
    canvas.width = viewport.width
    canvas.height = viewport.height
    const ctx = canvas.getContext('2d')!
    await page.render({ canvasContext: ctx, viewport }).promise

    const imageDataUrl = await canvasToDataUrl(canvas, options.imageFormat, options.jpegQuality)
    const widthPx = canvas.width
    const heightPx = canvas.height

    const thumbScale = (options.renderDpi * 0.3) / 72
    const thumbViewport = page.getViewport({ scale: thumbScale })
    const thumbCanvas = document.createElement('canvas')
    thumbCanvas.width = thumbViewport.width
    thumbCanvas.height = thumbViewport.height
    const thumbCtx = thumbCanvas.getContext('2d')!
    await page.render({ canvasContext: thumbCtx, viewport: thumbViewport }).promise
    const previewDataUrl = thumbCanvas.toDataURL('image/jpeg', 0.5)

    canvas.width = 0
    canvas.height = 0
    thumbCanvas.width = 0
    thumbCanvas.height = 0
    page.cleanup()

    yield { pageNumber: pageNum, imageDataUrl, previewDataUrl, widthPx, heightPx }
  }
}
