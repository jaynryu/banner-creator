import JSZip from 'jszip'
import type { PageData, ConversionOptions } from '../types'
import { SLIDE_PRESETS } from './constants'

function getSlideEmu(options: ConversionOptions) {
  if (options.slidePresetKey === 'CUSTOM') {
    return { widthEmu: options.customWidthEmu, heightEmu: options.customHeightEmu }
  }
  const preset = SLIDE_PRESETS[options.slidePresetKey]
  return { widthEmu: preset.widthEmu, heightEmu: preset.heightEmu }
}

function findImageSpid(slideXml: string): string {
  const match = slideXml.match(/<p:cNvPr[^>]+id="(\d+)"[^>]*name="(?:Image|Picture)[^"]*"/)
  return match ? match[1] : '2'
}

function buildTransitionXml(advanceMs: number): string {
  return `<p:transition advClick="0" advTm="${advanceMs}"/>`
}

function buildTimingXml(spid: string, pathY: string, scrollMs: number): string {
  return `<p:timing><p:tnLst><p:par>` +
    `<p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot">` +
    `<p:childTnLst><p:seq concurrent="1" nextAc="seek">` +
    `<p:cTn id="2" dur="indefinite" nodeType="mainSeq">` +
    `<p:childTnLst><p:par>` +
    `<p:cTn id="3" fill="hold">` +
    `<p:stCondLst><p:cond delay="0"/></p:stCondLst>` +
    `<p:childTnLst><p:par>` +
    `<p:cTn id="4" fill="hold">` +
    `<p:stCondLst><p:cond delay="0"/></p:stCondLst>` +
    `<p:childTnLst>` +
    `<p:animMotion origin="layout" path="M 0 0 L 0 ${pathY}" pathEditMode="relative" ptsTypes="AA">` +
    `<p:cBhvr>` +
    `<p:cTn id="5" dur="${scrollMs}" decel="20000" fill="hold"/>` +
    `<p:tgtEl><p:spTgt spid="${spid}"/></p:tgtEl>` +
    `<p:attrNameLst><p:attrName>ppt_x</p:attrName><p:attrName>ppt_y</p:attrName></p:attrNameLst>` +
    `</p:cBhvr>` +
    `</p:animMotion>` +
    `</p:childTnLst>` +
    `</p:cTn>` +
    `</p:par></p:childTnLst>` +
    `</p:cTn>` +
    `</p:par></p:childTnLst>` +
    `</p:cTn>` +
    `<p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst>` +
    `<p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst>` +
    `</p:seq></p:childTnLst>` +
    `</p:cTn>` +
    `</p:par></p:tnLst></p:timing>`
}

function buildTitleTransitionXml(): string {
  return `<p:transition spd="med" advClick="0" advTm="5000"><p:fade/></p:transition>`
}

export async function injectAnimations(
  pptxArrayBuffer: ArrayBuffer,
  pages: PageData[],
  options: ConversionOptions,
): Promise<Blob> {
  const zip = await JSZip.loadAsync(pptxArrayBuffer)
  const { widthEmu, heightEmu } = getSlideEmu(options)

  const slideFiles = Object.keys(zip.files)
    .filter((name) => /^ppt\/slides\/slide\d+\.xml$/.test(name))
    .sort((a, b) => {
      const na = parseInt(a.match(/(\d+)/)![1])
      const nb = parseInt(b.match(/(\d+)/)![1])
      return na - nb
    })

  for (let i = 0; i < slideFiles.length; i++) {
    const filePath = slideFiles[i]
    const isTitleSlide = options.includeTitleSlide && i === 0
    let xml = await zip.file(filePath)!.async('string')

    // Remove any existing transition/timing tags pptxgenjs may have added
    xml = xml.replace(/<p:transition[^/]*(\/|>[\s\S]*?<\/p:transition)>/g, '')
    xml = xml.replace(/<p:timing>[\s\S]*?<\/p:timing>/g, '')

    if (isTitleSlide) {
      xml = xml.replace('</p:sld>', buildTitleTransitionXml() + '</p:sld>')
    } else {
      const pageIndex = options.includeTitleSlide ? i - 1 : i
      const page = pages[pageIndex]
      if (!page) continue

      const imgHeightEmu = (page.heightPx / page.widthPx) * widthEmu
      const pathY = (1.0 - imgHeightEmu / heightEmu).toFixed(6)
      const spid = findImageSpid(xml)

      const injection =
        buildTransitionXml(options.advanceTimingMs) +
        buildTimingXml(spid, pathY, options.scrollDurationMs)
      xml = xml.replace('</p:sld>', injection + '</p:sld>')
    }

    zip.file(filePath, xml)
  }

  return zip.generateAsync({ type: 'blob', compression: 'DEFLATE' })
}
