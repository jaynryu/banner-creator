import type { ConversionStep } from '../types'

const STEP_LABELS: Record<ConversionStep, { ko: string; en: string }> = {
  idle: { ko: '대기 중', en: 'Idle' },
  rendering: { ko: '페이지 렌더링 중', en: 'Rendering pages' },
  ready: { ko: '준비 완료', en: 'Ready' },
  building_pptx: { ko: 'PPTX 파일 생성 중', en: 'Building PPTX' },
  injecting_animation: { ko: '애니메이션 추가 중', en: 'Injecting animations' },
  done: { ko: '변환 완료', en: 'Done' },
  error: { ko: '오류 발생', en: 'Error' },
}

interface Props {
  step: ConversionStep
  progress: number
  currentPage?: number
  totalPages?: number
}

export function ConversionProgress({ step, progress, currentPage, totalPages }: Props) {
  const label = STEP_LABELS[step]
  const pageInfo = step === 'rendering' && totalPages
    ? ` ${currentPage}/${totalPages}`
    : ''

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <span className="text-sm text-gray-300">
          {label.ko}{pageInfo}
          <span className="text-gray-500 ml-2 text-xs">{label.en}{pageInfo}</span>
        </span>
        <span className="text-sm text-gray-400">{progress}%</span>
      </div>
      <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-blue-500 rounded-full transition-all duration-300 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  )
}
