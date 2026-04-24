import { useRef, useState, type DragEvent, type ChangeEvent } from 'react'

interface Props {
  onFile: (file: File) => void
  compact?: boolean
}

export function DropZone({ onFile, compact = false }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)

  function handleDrop(e: DragEvent) {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (file?.type === 'application/pdf') onFile(file)
  }

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) onFile(file)
  }

  if (compact) {
    return (
      <div className="text-sm text-gray-400 flex items-center gap-2">
        <button
          onClick={() => inputRef.current?.click()}
          className="text-blue-400 hover:text-blue-300 underline"
        >
          다른 파일 선택
        </button>
        <input ref={inputRef} type="file" accept=".pdf" className="hidden" onChange={handleChange} />
      </div>
    )
  }

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={`
        flex flex-col items-center justify-center gap-4 cursor-pointer
        border-2 border-dashed rounded-2xl p-12 transition-colors
        ${dragging
          ? 'border-blue-400 bg-blue-950/30'
          : 'border-gray-600 hover:border-gray-400 bg-gray-900/50'
        }
      `}
    >
      <svg className="w-16 h-16 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
          d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
      </svg>
      <div className="text-center">
        <p className="text-lg font-medium text-gray-200">PDF 파일을 드래그하거나 클릭하세요</p>
        <p className="text-sm text-gray-500 mt-1">Drop your PDF file here or click to browse</p>
      </div>
      <input ref={inputRef} type="file" accept=".pdf" className="hidden" onChange={handleChange} />
    </div>
  )
}
