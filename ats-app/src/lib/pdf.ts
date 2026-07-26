import * as pdfjsLib from 'pdfjs-dist'
import { InvalidPDFException } from 'pdfjs-dist'
import workerSource from 'pdfjs-dist/build/pdf.worker.min.mjs?raw'

// Inlined as a Blob URL (instead of a separate asset URL) so PDF parsing
// keeps working when this app is bundled into a single self-contained file.
const workerBlobUrl = URL.createObjectURL(
  new Blob([workerSource], { type: 'text/javascript' }),
)
pdfjsLib.GlobalWorkerOptions.workerSrc = workerBlobUrl

export interface TextItem {
  str: string
  x: number
  y: number
  width: number
  height: number
}

export interface PdfPage {
  width: number
  height: number
  items: TextItem[]
  text: string
}

export interface ParsedPdf {
  pageCount: number
  pages: PdfPage[]
  fullText: string
}

export type PdfErrorKind = 'password' | 'invalid' | 'unknown'

export class PdfExtractionError extends Error {
  kind: PdfErrorKind
  technicalDetail: string

  constructor(kind: PdfErrorKind, message: string, technicalDetail: string) {
    super(message)
    this.kind = kind
    this.technicalDetail = technicalDetail
  }
}

export async function extractPdf(file: File): Promise<ParsedPdf> {
  const buffer = await file.arrayBuffer()

  let doc
  try {
    doc = await pdfjsLib.getDocument({ data: buffer }).promise
  } catch (err) {
    const technicalDetail = err instanceof Error ? `${err.name}: ${err.message}` : String(err)
    if (err instanceof Error && err.name === 'PasswordException') {
      throw new PdfExtractionError(
        'password',
        'Ce PDF est protégé par un mot de passe — retire la protection avant de le déposer ici.',
        technicalDetail,
      )
    }
    if (err instanceof InvalidPDFException) {
      throw new PdfExtractionError(
        'invalid',
        "Ce fichier n'est pas un PDF valide (ou il est corrompu).",
        technicalDetail,
      )
    }
    throw new PdfExtractionError(
      'unknown',
      "Impossible de lire ce fichier pour une raison inconnue.",
      technicalDetail,
    )
  }

  const pages: PdfPage[] = []
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i)
    const viewport = page.getViewport({ scale: 1 })
    const content = await page.getTextContent()

    const items: TextItem[] = content.items.flatMap((it) => {
      if (!('str' in it)) return []
      return [
        {
          str: it.str,
          x: it.transform[4],
          y: it.transform[5],
          width: it.width,
          height: it.height,
        },
      ]
    })

    pages.push({
      width: viewport.width,
      height: viewport.height,
      items,
      text: items.map((it) => it.str).join(' '),
    })
  }

  return {
    pageCount: doc.numPages,
    pages,
    fullText: pages.map((p) => p.text).join('\n\n'),
  }
}
