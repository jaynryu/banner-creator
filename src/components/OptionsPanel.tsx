import type { ConversionOptions } from '../types'
import { SLIDE_PRESETS, EMU_PER_INCH } from '../lib/constants'

interface Props {
  options: ConversionOptions
  onChange: (options: ConversionOptions) => void
}

function Label({ ko, en }: { ko: string; en: string }) {
  return (
    <span>
      {ko}
      <span className="text-gray-500 text-xs ml-1">{en}</span>
    </span>
  )
}

function Row({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-col gap-1">{children}</div>
}

export function OptionsPanel({ options, onChange }: Props) {
  function set<K extends keyof ConversionOptions>(key: K, value: ConversionOptions[K]) {
    onChange({ ...options, [key]: value })
  }

  const isCustom = options.slidePresetKey === 'CUSTOM'

  return (
    <div className="bg-gray-900 border border-gray-700 rounded-xl p-5 space-y-5">
      <h2 className="text-base font-semibold text-gray-200">
        변환 옵션
        <span className="text-gray-500 text-sm font-normal ml-2">Conversion Options</span>
      </h2>

      {/* Title slide */}
      <Row>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={options.includeTitleSlide}
            onChange={(e) => set('includeTitleSlide', e.target.checked)}
            className="w-4 h-4 accent-blue-500"
          />
          <span className="text-sm text-gray-300">
            <Label ko="타이틀 슬라이드 포함" en="Include Title Slide" />
          </span>
        </label>

        {options.includeTitleSlide && (
          <div className="ml-6 space-y-2 pt-1">
            {[
              { key: 'titleText' as const, ko: '제목', en: 'Title', placeholder: 'e.g. MOONIL COMICS' },
              { key: 'subtitleText' as const, ko: '부제', en: 'Subtitle', placeholder: '부제목' },
              { key: 'authorText' as const, ko: '작가명', en: 'Author', placeholder: '홍길동' },
            ].map(({ key, ko, en, placeholder }) => (
              <div key={key}>
                <label className="text-xs text-gray-400">
                  <Label ko={ko} en={en} />
                </label>
                <input
                  type="text"
                  value={options[key] as string}
                  onChange={(e) => set(key, e.target.value)}
                  placeholder={placeholder}
                  className="w-full mt-0.5 px-2.5 py-1.5 text-sm bg-gray-800 border border-gray-600 rounded-lg text-gray-200 placeholder-gray-600 focus:outline-none focus:border-blue-500"
                />
              </div>
            ))}
          </div>
        )}
      </Row>

      {/* Slide size */}
      <Row>
        <label className="text-sm text-gray-300">
          <Label ko="배너 크기" en="Banner Size" />
        </label>
        <select
          value={options.slidePresetKey}
          onChange={(e) => set('slidePresetKey', e.target.value)}
          className="px-2.5 py-1.5 text-sm bg-gray-800 border border-gray-600 rounded-lg text-gray-200 focus:outline-none focus:border-blue-500"
        >
          {Object.entries(SLIDE_PRESETS).map(([key, preset]) => (
            <option key={key} value={key}>{preset.name}</option>
          ))}
        </select>

        {isCustom && (
          <div className="flex gap-2 items-center mt-1">
            <div>
              <label className="text-xs text-gray-400">너비 (인치) Width</label>
              <input
                type="number"
                step="0.1"
                min="1"
                value={(options.customWidthEmu / EMU_PER_INCH).toFixed(2)}
                onChange={(e) => set('customWidthEmu', Math.round(parseFloat(e.target.value) * EMU_PER_INCH))}
                className="w-24 mt-0.5 px-2 py-1 text-sm bg-gray-800 border border-gray-600 rounded-lg text-gray-200 focus:outline-none focus:border-blue-500"
              />
            </div>
            <span className="text-gray-500 mt-4">×</span>
            <div>
              <label className="text-xs text-gray-400">높이 (인치) Height</label>
              <input
                type="number"
                step="0.1"
                min="1"
                value={(options.customHeightEmu / EMU_PER_INCH).toFixed(2)}
                onChange={(e) => set('customHeightEmu', Math.round(parseFloat(e.target.value) * EMU_PER_INCH))}
                className="w-24 mt-0.5 px-2 py-1 text-sm bg-gray-800 border border-gray-600 rounded-lg text-gray-200 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>
        )}
      </Row>

      {/* Animation timings */}
      <div className="grid grid-cols-2 gap-4">
        <Row>
          <label className="text-sm text-gray-300">
            <Label ko="스크롤 시간" en="Scroll Duration" />
          </label>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min={5}
              max={30}
              step={1}
              value={options.scrollDurationMs / 1000}
              onChange={(e) => set('scrollDurationMs', parseInt(e.target.value) * 1000)}
              className="flex-1 accent-blue-500"
            />
            <span className="text-sm text-gray-300 w-8 text-right">{options.scrollDurationMs / 1000}s</span>
          </div>
        </Row>

        <Row>
          <label className="text-sm text-gray-300">
            <Label ko="전환 시간" en="Auto Advance" />
          </label>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min={5}
              max={30}
              step={1}
              value={options.advanceTimingMs / 1000}
              onChange={(e) => set('advanceTimingMs', parseInt(e.target.value) * 1000)}
              className="flex-1 accent-blue-500"
            />
            <span className="text-sm text-gray-300 w-8 text-right">{options.advanceTimingMs / 1000}s</span>
          </div>
        </Row>
      </div>

      {/* DPI */}
      <Row>
        <label className="text-sm text-gray-300">
          <Label ko="렌더링 해상도" en="Render DPI" />
        </label>
        <div className="flex gap-3">
          {[96, 150, 200].map((dpi) => (
            <label key={dpi} className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="radio"
                name="dpi"
                value={dpi}
                checked={options.renderDpi === dpi}
                onChange={() => set('renderDpi', dpi)}
                className="accent-blue-500"
              />
              <span className="text-sm text-gray-300">{dpi}</span>
            </label>
          ))}
        </div>
      </Row>

      {/* Image format */}
      <Row>
        <label className="text-sm text-gray-300">
          <Label ko="이미지 형식" en="Image Format" />
        </label>
        <div className="flex gap-3 items-center">
          {(['png', 'jpeg'] as const).map((fmt) => (
            <label key={fmt} className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="radio"
                name="fmt"
                value={fmt}
                checked={options.imageFormat === fmt}
                onChange={() => set('imageFormat', fmt)}
                className="accent-blue-500"
              />
              <span className="text-sm text-gray-300 uppercase">{fmt}</span>
            </label>
          ))}
          {options.imageFormat === 'jpeg' && (
            <div className="flex items-center gap-2 ml-2">
              <span className="text-xs text-gray-400">품질</span>
              <input
                type="range"
                min={0.5}
                max={1}
                step={0.05}
                value={options.jpegQuality}
                onChange={(e) => set('jpegQuality', parseFloat(e.target.value))}
                className="w-20 accent-blue-500"
              />
              <span className="text-xs text-gray-300">{Math.round(options.jpegQuality * 100)}%</span>
            </div>
          )}
        </div>
      </Row>
    </div>
  )
}
