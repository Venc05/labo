import type { ParsedPdf, PdfPage } from './pdf'

export type CheckStatus = 'pass' | 'warning' | 'fail'

export interface CheckResult {
  id: string
  label: string
  status: CheckStatus
  detail: string
  weight: number
}

export interface AtsReport {
  checks: CheckResult[]
  score: number
  verdict: 'good' | 'medium' | 'poor'
  extractedText: string
}

function normalize(s: string) {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

const SECTION_KEYWORDS: Record<string, string[]> = {
  experience: ['experience professionnelle', 'parcours professionnel', 'experience', 'work experience'],
  formation: ['formation', 'education', 'diplome', 'academic background', 'etudes'],
  competences: ['competences', 'skills', 'savoir-faire', 'technical skills'],
}

const EMAIL_RE = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i
const PHONE_RE = /(\+\d{1,3}[\s.-]?)?(0\d([\s.-]?\d{2}){4}|\d{2}([\s.-]?\d{2}){3,4})/

function detectColumns(page: PdfPage): boolean {
  if (page.items.length < 12 || page.width === 0) return false

  const lineMap = new Map<number, number[]>()
  for (const it of page.items) {
    const key = Math.round(it.y / 3) * 3
    const arr = lineMap.get(key) ?? []
    arr.push(it.x)
    lineMap.set(key, arr)
  }
  const lines = [...lineMap.values()]
  if (lines.length < 8) return false

  const starts = lines.map((xs) => Math.min(...xs))
  const leftMargin = Math.min(...starts)
  const threshold = leftMargin + page.width * 0.22

  const rightStartLines = starts.filter((x) => x > threshold && x > page.width * 0.3)
  return rightStartLines.length / lines.length > 0.12
}

function status(check: boolean, warn = false): CheckStatus {
  if (check) return 'pass'
  return warn ? 'warning' : 'fail'
}

export function runAtsChecks(pdf: ParsedPdf): AtsReport {
  const fullText = pdf.fullText
  const normalized = normalize(fullText)
  const wordCount = fullText.trim().split(/\s+/).filter(Boolean).length
  const checks: CheckResult[] = []

  const hasText = fullText.trim().length > 200
  checks.push({
    id: 'text-extractable',
    label: 'Texte extractible',
    weight: 3,
    status: status(hasText),
    detail: hasText
      ? 'Le PDF contient du vrai texte : un ATS peut le lire.'
      : "Quasiment aucun texte n'a pu être extrait — ton CV est probablement une image scannée ou un PDF exporté en mode image. La plupart des ATS ne pourront rien en lire.",
  })

  const replacementChars = (fullText.match(/\uFFFD/g) ?? []).length
  const garbledRatio = fullText.length > 0 ? replacementChars / fullText.length : 0
  const clean = garbledRatio < 0.01
  checks.push({
    id: 'encoding',
    label: 'Encodage du texte',
    weight: 2,
    status: status(clean, garbledRatio < 0.05),
    detail: clean
      ? 'Aucun caractère corrompu détecté.'
      : "Des caractères illisibles ont été détectés dans le texte extrait — souvent le signe d'une police mal intégrée au PDF, qui produira un texte brouillé côté ATS.",
  })

  const goodPageCount = pdf.pageCount <= 2
  checks.push({
    id: 'page-count',
    label: 'Longueur du document',
    weight: 1,
    status: status(goodPageCount, pdf.pageCount === 3),
    detail: `${pdf.pageCount} page(s) — ${
      goodPageCount ? 'longueur adaptée.' : "au-delà de 2 pages, certains ATS tronquent ou n'indexent que le début."
    }`,
  })

  const goodLength = wordCount >= 150 && wordCount <= 1200
  checks.push({
    id: 'word-count',
    label: 'Volume de texte',
    weight: 1,
    status: status(goodLength, wordCount > 0 && wordCount < 150),
    detail:
      wordCount === 0
        ? 'Aucun mot détecté.'
        : `${wordCount} mots — ${
            goodLength ? 'volume cohérent avec un CV.' : wordCount < 150 ? 'ça semble très court pour un CV.' : 'ça semble beaucoup pour un CV (risque de dilution des mots-clés).'
          }`,
  })

  const firstPage = pdf.pages[0]
  const columns = firstPage ? detectColumns(firstPage) : false
  checks.push({
    id: 'layout',
    label: 'Mise en page',
    weight: 2,
    status: status(!columns, true),
    detail: columns
      ? 'Une mise en page en colonnes semble détectée (heuristique) : certains ATS lisent alors les lignes dans le désordre, en mélangeant les colonnes.'
      : 'Pas de mise en colonnes évidente détectée.',
  })

  for (const [key, keywords] of Object.entries(SECTION_KEYWORDS)) {
    const found = keywords.some((k) => normalized.includes(normalize(k)))
    const label =
      key === 'experience' ? 'Section « Expérience »' : key === 'formation' ? 'Section « Formation »' : 'Section « Compétences »'
    checks.push({
      id: `section-${key}`,
      label,
      weight: 1,
      status: status(found, true),
      detail: found
        ? 'Titre de section reconnu dans le texte.'
        : "Aucun intitulé standard reconnu — vérifie que la section existe bien et qu'elle est titrée clairement.",
    })
  }

  const hasEmail = EMAIL_RE.test(fullText)
  checks.push({
    id: 'email',
    label: 'Email',
    weight: 2,
    status: status(hasEmail),
    detail: hasEmail ? 'Une adresse email a été repérée.' : "Aucune adresse email détectée dans le texte extrait.",
  })

  const hasPhone = PHONE_RE.test(fullText)
  checks.push({
    id: 'phone',
    label: 'Téléphone',
    weight: 1,
    status: status(hasPhone, true),
    detail: hasPhone ? 'Un numéro de téléphone a été repéré.' : 'Aucun numéro reconnu (heuristique imparfaite, vérifie à l\'œil).',
  })

  const totalWeight = checks.reduce((sum, c) => sum + c.weight, 0)
  const earned = checks.reduce((sum, c) => sum + c.weight * (c.status === 'pass' ? 1 : c.status === 'warning' ? 0.5 : 0), 0)
  const score = Math.round((earned / totalWeight) * 100)
  const verdict: AtsReport['verdict'] = score >= 80 ? 'good' : score >= 55 ? 'medium' : 'poor'

  return { checks, score, verdict, extractedText: fullText }
}
