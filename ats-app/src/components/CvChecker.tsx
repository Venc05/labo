import { useRef, useState } from 'react'
import { AlertTriangle, CheckCircle2, FileUp, XCircle } from 'lucide-react'
import { extractPdf, PdfExtractionError } from '../lib/pdf'
import { runAtsChecks, type AtsReport } from '../lib/atsChecks'

const VERDICT_COPY: Record<AtsReport['verdict'], { label: string; className: string }> = {
  good: { label: 'Bon niveau de compatibilité', className: 'text-emerald-500' },
  medium: { label: 'Quelques points à corriger', className: 'text-amber-500' },
  poor: { label: "Risque élevé d'être mal lu par un ATS", className: 'text-rose-500' },
}

function StatusIcon({ status }: { status: 'pass' | 'warning' | 'fail' }) {
  if (status === 'pass') return <CheckCircle2 size={16} className="shrink-0 text-emerald-500" />
  if (status === 'warning') return <AlertTriangle size={16} className="shrink-0 text-amber-500" />
  return <XCircle size={16} className="shrink-0 text-rose-500" />
}

export function CvChecker() {
  const [fileName, setFileName] = useState<string | null>(null)
  const [report, setReport] = useState<AtsReport | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [technicalDetail, setTechnicalDetail] = useState<string | null>(null)
  const [showText, setShowText] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  async function handleFile(file: File) {
    setError(null)
    setTechnicalDetail(null)
    setReport(null)
    setFileName(file.name)

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setError('Ce vérificateur ne lit que les PDF pour le moment.')
      setFileName(null)
      return
    }

    setLoading(true)
    try {
      const pdf = await extractPdf(file)
      setReport(runAtsChecks(pdf))
    } catch (err) {
      if (err instanceof PdfExtractionError) {
        setError(err.message)
        setTechnicalDetail(err.technicalDetail)
      } else {
        setError("Impossible de lire ce fichier pour une raison inconnue.")
        setTechnicalDetail(err instanceof Error ? `${err.name}: ${err.message}` : String(err))
      }
      setFileName(null)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-8 py-8">
      <h1 className="text-[22px] font-semibold text-[#1d1d1f] dark:text-white">
        Vérificateur de CV
      </h1>
      <p className="mt-1 text-[13px] text-gray-500 dark:text-gray-400">
        Dépose ton CV (PDF) pour voir ce qu'un logiciel de recrutement automatisé (ATS) en
        extrairait, et repérer ce qui pourrait le faire mal lire.
      </p>

      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          const file = e.dataTransfer.files?.[0]
          if (file) handleFile(file)
        }}
        onClick={() => inputRef.current?.click()}
        className="mt-6 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-black/10 bg-white/60 px-6 py-10 text-center transition hover:border-[#007aff]/40 hover:bg-[#007aff]/5 dark:border-white/10 dark:bg-white/[0.03]"
      >
        <FileUp size={22} className="text-gray-400" />
        <p className="text-[13px] font-medium text-[#1d1d1f] dark:text-white">
          {fileName ?? 'Clique ou dépose ton CV ici'}
        </p>
        <p className="text-[11.5px] text-gray-400">Format PDF uniquement</p>
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) handleFile(file)
            e.target.value = ''
          }}
        />
      </div>

      {loading && <p className="mt-4 text-[13px] text-gray-400">Analyse en cours…</p>}
      {error && (
        <div className="mt-4">
          <p className="text-[13px] text-rose-500">{error}</p>
          {technicalDetail && (
            <details className="mt-1">
              <summary className="cursor-pointer text-[11.5px] text-gray-400">
                Détail technique
              </summary>
              <pre className="mt-1 rounded-lg bg-black/[0.03] p-2 text-[11px] whitespace-pre-wrap text-gray-500 dark:bg-white/5 dark:text-gray-400">
                {technicalDetail}
              </pre>
            </details>
          )}
        </div>
      )}

      {report && (
        <div className="mt-6 space-y-4 animate-fade-in">
          <div className="rounded-2xl border border-black/5 bg-white p-5 dark:border-white/10 dark:bg-[#2a2b2f]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11.5px] font-medium text-gray-400 uppercase tracking-wide">
                  Score de compatibilité estimé
                </p>
                <p className={`mt-1 text-[15px] font-semibold ${VERDICT_COPY[report.verdict].className}`}>
                  {VERDICT_COPY[report.verdict].label}
                </p>
              </div>
              <div className="text-[32px] font-semibold tabular-nums text-[#1d1d1f] dark:text-white">
                {report.score}
                <span className="text-[15px] text-gray-400">/100</span>
              </div>
            </div>
            <p className="mt-3 text-[11.5px] text-gray-400">
              Estimation heuristique et indicative — les ATS réels varient d'un éditeur à l'autre.
              Utilise ça pour repérer les points faciles à corriger, pas comme un verdict absolu.
            </p>
          </div>

          <div className="rounded-2xl border border-black/5 bg-white p-5 dark:border-white/10 dark:bg-[#2a2b2f]">
            <h2 className="mb-3 text-[13px] font-semibold text-[#1d1d1f] dark:text-white">
              Détail des vérifications
            </h2>
            <div className="divide-y divide-black/5 dark:divide-white/10">
              {report.checks.map((c) => (
                <div key={c.id} className="flex items-start gap-2.5 py-2.5">
                  <StatusIcon status={c.status} />
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-[#1d1d1f] dark:text-white">
                      {c.label}
                    </p>
                    <p className="text-[12px] text-gray-500 dark:text-gray-400">{c.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-black/5 bg-white p-5 dark:border-white/10 dark:bg-[#2a2b2f]">
            <button
              onClick={() => setShowText((v) => !v)}
              className="text-[13px] font-semibold text-[#007aff] transition hover:opacity-70"
            >
              {showText ? 'Masquer' : 'Voir'} le texte tel qu'un ATS le lirait
            </button>
            {showText && (
              <pre className="mt-3 max-h-72 overflow-y-auto rounded-lg bg-black/[0.03] p-3 text-[11.5px] whitespace-pre-wrap text-gray-600 dark:bg-white/5 dark:text-gray-300">
                {report.extractedText || '(aucun texte extrait)'}
              </pre>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
