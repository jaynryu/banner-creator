import { useReducer, useCallback } from 'react'
import type { ConversionState, PageData, ConversionOptions } from '../types'
import { renderAllPages } from '../lib/pdfRenderer'
import { buildPptx } from '../lib/pptxBuilder'
import { injectAnimations } from '../lib/pptxAnimationInjector'

type Action =
  | { type: 'START_RENDERING'; total: number }
  | { type: 'PAGE_RENDERED'; page: PageData; current: number }
  | { type: 'RENDERING_DONE' }
  | { type: 'START_BUILDING' }
  | { type: 'START_INJECTING' }
  | { type: 'DONE'; blob: Blob }
  | { type: 'ERROR'; message: string }
  | { type: 'RESET' }

const initialState: ConversionState = {
  step: 'idle',
  progress: 0,
  currentPage: 0,
  totalPages: 0,
  errorMessage: '',
  outputBlob: null,
  pages: [],
}

function reducer(state: ConversionState, action: Action): ConversionState {
  switch (action.type) {
    case 'START_RENDERING':
      return { ...initialState, step: 'rendering', totalPages: action.total }
    case 'PAGE_RENDERED':
      return {
        ...state,
        currentPage: action.current,
        progress: Math.round((action.current / state.totalPages) * 100),
        pages: [...state.pages, action.page],
      }
    case 'RENDERING_DONE':
      return { ...state, step: 'ready', progress: 100 }
    case 'START_BUILDING':
      return { ...state, step: 'building_pptx', progress: 0 }
    case 'START_INJECTING':
      return { ...state, step: 'injecting_animation', progress: 50 }
    case 'DONE':
      return { ...state, step: 'done', progress: 100, outputBlob: action.blob }
    case 'ERROR':
      return { ...state, step: 'error', errorMessage: action.message }
    case 'RESET':
      return initialState
    default:
      return state
  }
}

export function useConversionState() {
  const [state, dispatch] = useReducer(reducer, initialState)

  const startRendering = useCallback(async (file: File, options: ConversionOptions) => {
    try {
      let current = 0
      const generator = renderAllPages(file, options, (total) => {
        dispatch({ type: 'START_RENDERING', total })
      })

      for await (const page of generator) {
        current++
        dispatch({ type: 'PAGE_RENDERED', page, current })
      }
      dispatch({ type: 'RENDERING_DONE' })
    } catch (err) {
      dispatch({ type: 'ERROR', message: String(err) })
    }
  }, [])

  const startConversion = useCallback(async (pages: PageData[], options: ConversionOptions) => {
    try {
      dispatch({ type: 'START_BUILDING' })
      const pptxBuffer = await buildPptx(pages, options)

      dispatch({ type: 'START_INJECTING' })
      const blob = await injectAnimations(pptxBuffer, pages, options)

      dispatch({ type: 'DONE', blob })
    } catch (err) {
      dispatch({ type: 'ERROR', message: String(err) })
    }
  }, [])

  const reset = useCallback(() => dispatch({ type: 'RESET' }), [])

  return { state, startRendering, startConversion, reset }
}
