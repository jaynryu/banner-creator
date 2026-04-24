interface Props {
  blob: Blob
  filename?: string
}

export function DownloadButton({ blob, filename }: Props) {
  function handleDownload() {
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename ?? `banner_${Date.now()}.pptx`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 100)
  }

  const sizeMB = (blob.size / 1024 / 1024).toFixed(1)

  return (
    <button
      onClick={handleDownload}
      className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl transition-colors"
    >
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
      </svg>
      PPTX 다운로드 ({sizeMB} MB)
      <span className="text-blue-200 text-sm font-normal">Download</span>
    </button>
  )
}
