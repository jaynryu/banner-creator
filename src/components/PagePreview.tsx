import type { PageData } from '../types'

interface Props {
  pages: PageData[]
  total?: number
}

export function PagePreview({ pages, total }: Props) {
  if (pages.length === 0) return null

  return (
    <div>
      <p className="text-sm text-gray-400 mb-3">
        페이지 미리보기 {pages.length}{total && total > pages.length ? `/${total}` : ''}
        <span className="text-gray-600 ml-2">Page Preview</span>
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {pages.map((page) => (
          <div key={page.pageNumber} className="relative group">
            <img
              src={page.previewDataUrl}
              alt={`Page ${page.pageNumber}`}
              className="w-full rounded-lg border border-gray-700 object-cover"
            />
            <span className="absolute bottom-1 right-1 bg-black/70 text-white text-xs px-1.5 py-0.5 rounded">
              {page.pageNumber}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
