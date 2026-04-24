import { useState, useEffect } from 'react'
import { DropZone } from './components/DropZone'
import { PagePreview } from './components/PagePreview'
import { OptionsPanel } from './components/OptionsPanel'
import { ConversionProgress } from './components/ConversionProgress'
import { DownloadButton } from './components/DownloadButton'
import { useConversionState } from './hooks/useConversionState'
import { initPdfWorker } from './lib/pdfRenderer'
import { DEFAULT_OPTIONS } from './lib/constants'
import type { ConversionOptions } from './types'

export default function App() {
  const { state, startRendering, startConversion, reset } = useConversionState()
  const [options, setOptions] = useState<ConversionOptions>(DEFAULT_OPTIONS)
  const [fileName, setFileName] = useState('')

  useEffect(() => {
    initPdfWorker()
  }, [])

  async function handleFile(file: File) {
    setFileName(file.name)
    await startRendering(file, options)
  }

  const { step, progress, currentPage, totalPages, pages, outputBlob, errorMessage } = state
  const isProcessing = step === 'rendering' || step === 'building_pptx' || step === 'injecting_animation'

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      <div className="max-w-5xl mx-auto px-4 py-10 space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-white">
            배너 크리에이터
            <span className="text-gray-500 text-lg font-normal ml-3">Banner Creator</span>
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            만화 PDF를 배너 전광판용 PPTX로 변환합니다 · Convert cartoon PDF to banner signage PPTX
          </p>
        </div>

        {/* Error state */}
        {step === 'error' && (
          <div className="bg-red-950/50 border border-red-700 rounded-xl p-4 flex items-start gap-3">
            <span className="text-red-400 text-lg">!</span>
            <div>
              <p className="text-red-300 font-medium">오류가 발생했습니다 Error occurred</p>
              <p className="text-red-400 text-sm mt-1 font-mono">{errorMessage}</p>
              <button onClick={reset} className="mt-2 text-sm text-red-300 hover:text-red-100 underline">
                다시 시도 / Retry
              </button>
            </div>
          </div>
        )}

        {/* Idle: full drop zone */}
        {step === 'idle' && (
          <DropZone onFile={handleFile} />
        )}

        {/* Rendering progress */}
        {step === 'rendering' && (
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <DropZone onFile={handleFile} compact />
              <span className="text-sm text-gray-400">{fileName}</span>
            </div>
            <ConversionProgress step={step} progress={progress} currentPage={currentPage} totalPages={totalPages} />
            <PagePreview pages={pages} total={totalPages} />
          </div>
        )}

        {/* Ready: show previews + options */}
        {(step === 'ready' || step === 'building_pptx' || step === 'injecting_animation') && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <DropZone onFile={handleFile} compact />
                <span className="text-sm text-gray-400">{fileName}</span>
                <span className="text-xs text-gray-600">({pages.length}페이지)</span>
              </div>
              {!isProcessing && (
                <button onClick={reset} className="text-sm text-gray-500 hover:text-gray-300">
                  초기화 Reset
                </button>
              )}
            </div>

            <PagePreview pages={pages} />
            <OptionsPanel options={options} onChange={setOptions} />

            {isProcessing ? (
              <ConversionProgress step={step} progress={progress} />
            ) : (
              <button
                onClick={() => startConversion(pages, options)}
                className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl transition-colors"
              >
                PPTX로 변환하기 · Convert to PPTX
              </button>
            )}
          </div>
        )}

        {/* Done */}
        {step === 'done' && outputBlob && (
          <div className="space-y-6">
            <div className="bg-green-950/50 border border-green-700 rounded-xl p-4 flex items-center gap-3">
              <span className="text-green-400 text-xl">✓</span>
              <p className="text-green-300 font-medium">변환 완료 Conversion complete</p>
            </div>

            <PagePreview pages={pages} />

            <div className="flex gap-3">
              <DownloadButton blob={outputBlob} filename={fileName.replace('.pdf', '.pptx')} />
              <button
                onClick={reset}
                className="px-6 py-3 border border-gray-600 hover:border-gray-400 text-gray-300 hover:text-gray-100 rounded-xl transition-colors"
              >
                다시 변환하기 Convert Another
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
