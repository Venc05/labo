import { lazy, Suspense, useMemo, useState } from 'react'
import { MapPin, Pencil, Plus, Trash2 } from 'lucide-react'
import { useAtsStore } from './store'
import type { Candidate, Job, Stage } from './types'
import { Sidebar } from './components/Sidebar'
import { Dashboard } from './components/Dashboard'
import { KanbanBoard } from './components/KanbanBoard'
import { JobFormModal } from './components/JobFormModal'
import { CandidateFormModal } from './components/CandidateFormModal'
import { ConfirmDialog } from './components/ConfirmDialog'

// PDF.js (with its inlined worker) is only needed on the CV checker page,
// so it's kept out of the main bundle used by the day-to-day kanban tracker.
const CvChecker = lazy(() =>
  import('./components/CvChecker').then((m) => ({ default: m.CvChecker })),
)

type ModalState =
  | { type: 'none' }
  | { type: 'job-new' }
  | { type: 'job-edit'; job: Job }
  | { type: 'job-delete'; job: Job }
  | { type: 'candidate-new'; jobId: string; stage?: Stage }
  | { type: 'candidate-edit'; candidate: Candidate }
  | { type: 'candidate-delete'; candidate: Candidate }

function App() {
  const jobs = useAtsStore((s) => s.jobs)
  const candidates = useAtsStore((s) => s.candidates)
  const addJob = useAtsStore((s) => s.addJob)
  const updateJob = useAtsStore((s) => s.updateJob)
  const deleteJob = useAtsStore((s) => s.deleteJob)
  const addCandidate = useAtsStore((s) => s.addCandidate)
  const updateCandidate = useAtsStore((s) => s.updateCandidate)
  const deleteCandidate = useAtsStore((s) => s.deleteCandidate)
  const moveCandidate = useAtsStore((s) => s.moveCandidate)
  const replaceAll = useAtsStore((s) => s.replaceAll)

  const [selectedJobId, setSelectedJobId] = useState<string | null>(null)
  const [page, setPage] = useState<'dashboard' | 'cv-checker'>('dashboard')
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState<ModalState>({ type: 'none' })

  const filteredJobs = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return jobs
    return jobs.filter(
      (j) => j.title.toLowerCase().includes(q) || j.company.toLowerCase().includes(q),
    )
  }, [jobs, search])

  const candidateCounts = useMemo(() => {
    const map: Record<string, number> = {}
    for (const c of candidates) map[c.jobId] = (map[c.jobId] ?? 0) + 1
    return map
  }, [candidates])

  const selectedJob = jobs.find((j) => j.id === selectedJobId) ?? null
  const jobCandidates = useMemo(
    () => candidates.filter((c) => c.jobId === selectedJobId),
    [candidates, selectedJobId],
  )

  function closeModal() {
    setModal({ type: 'none' })
  }

  function handleExport() {
    const data = JSON.stringify({ jobs, candidates }, null, 2)
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `suivi-candidatures-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  function handleImport(file: File) {
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result))
        if (Array.isArray(parsed.jobs) && Array.isArray(parsed.candidates)) {
          replaceAll({ jobs: parsed.jobs, candidates: parsed.candidates })
          setSelectedJobId(null)
        } else {
          alert('Fichier invalide : structure inattendue.')
        }
      } catch {
        alert('Impossible de lire ce fichier JSON.')
      }
    }
    reader.readAsText(file)
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden text-[#1d1d1f] dark:text-white">
      <Sidebar
        jobs={filteredJobs}
        candidateCounts={candidateCounts}
        selectedJobId={selectedJobId}
        activePage={page}
        onSelectJob={setSelectedJobId}
        onSelectDashboard={() => {
          setSelectedJobId(null)
          setPage('dashboard')
        }}
        onSelectCvChecker={() => {
          setSelectedJobId(null)
          setPage('cv-checker')
        }}
        search={search}
        onSearchChange={setSearch}
        onNewJob={() => setModal({ type: 'job-new' })}
        onExport={handleExport}
        onImport={handleImport}
      />

      <main className="flex-1 overflow-y-auto">
        {selectedJob ? (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between border-b border-black/5 px-8 py-5 dark:border-white/10">
              <div>
                <h1 className="text-[19px] font-semibold text-[#1d1d1f] dark:text-white">
                  {selectedJob.title}
                </h1>
                <p className="mt-0.5 flex items-center gap-2 text-[12.5px] text-gray-500 dark:text-gray-400">
                  {selectedJob.company}
                  {selectedJob.location && (
                    <span className="flex items-center gap-1">
                      <MapPin size={11} />
                      {selectedJob.location}
                    </span>
                  )}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setModal({ type: 'job-edit', job: selectedJob })}
                  className="rounded-lg p-2 text-gray-400 transition hover:bg-black/5 hover:text-gray-700 dark:hover:bg-white/10 dark:hover:text-gray-200"
                  title="Modifier le poste"
                >
                  <Pencil size={14} />
                </button>
                <button
                  onClick={() => setModal({ type: 'job-delete', job: selectedJob })}
                  className="rounded-lg p-2 text-gray-400 transition hover:bg-rose-500/10 hover:text-rose-500"
                  title="Supprimer le poste"
                >
                  <Trash2 size={14} />
                </button>
                <button
                  onClick={() => setModal({ type: 'candidate-new', jobId: selectedJob.id })}
                  className="flex items-center gap-1.5 rounded-lg bg-[#007aff] px-3 py-1.5 text-[12.5px] font-medium text-white transition hover:bg-[#0068da]"
                >
                  <Plus size={14} />
                  Candidature
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-hidden px-6 py-4">
              <KanbanBoard
                candidates={jobCandidates}
                onCardClick={(c) => setModal({ type: 'candidate-edit', candidate: c })}
                onAddInStage={(stage) =>
                  setModal({ type: 'candidate-new', jobId: selectedJob.id, stage })
                }
                onMove={(id, stage) => moveCandidate(id, stage)}
              />
            </div>
          </div>
        ) : page === 'cv-checker' ? (
          <Suspense
            fallback={<p className="px-8 py-8 text-[13px] text-gray-400">Chargement…</p>}
          >
            <CvChecker />
          </Suspense>
        ) : (
          <Dashboard jobs={jobs} candidates={candidates} onSelectJob={setSelectedJobId} />
        )}
      </main>

      {modal.type === 'job-new' && (
        <JobFormModal
          onClose={closeModal}
          onSave={(data) => {
            const id = addJob(data)
            setSelectedJobId(id)
            closeModal()
          }}
        />
      )}

      {modal.type === 'job-edit' && (
        <JobFormModal
          job={modal.job}
          onClose={closeModal}
          onSave={(data) => {
            updateJob(modal.job.id, data)
            closeModal()
          }}
        />
      )}

      {modal.type === 'job-delete' && (
        <ConfirmDialog
          title="Supprimer ce poste ?"
          message={`« ${modal.job.title} » et toutes les candidatures associées seront supprimées définitivement.`}
          onCancel={closeModal}
          onConfirm={() => {
            deleteJob(modal.job.id)
            setSelectedJobId(null)
            closeModal()
          }}
        />
      )}

      {modal.type === 'candidate-new' && (
        <CandidateFormModal
          defaultStage={modal.stage}
          onClose={closeModal}
          onSave={(data) => {
            addCandidate({ jobId: modal.jobId, ...data })
            closeModal()
          }}
        />
      )}

      {modal.type === 'candidate-edit' && (
        <CandidateFormModal
          candidate={modal.candidate}
          onClose={closeModal}
          onSave={(data) => {
            updateCandidate(modal.candidate.id, data)
            closeModal()
          }}
          onDelete={() => setModal({ type: 'candidate-delete', candidate: modal.candidate })}
        />
      )}

      {modal.type === 'candidate-delete' && (
        <ConfirmDialog
          title="Supprimer cette fiche ?"
          message={`« ${modal.candidate.name} » sera supprimé définitivement.`}
          onCancel={closeModal}
          onConfirm={() => {
            deleteCandidate(modal.candidate.id)
            closeModal()
          }}
        />
      )}
    </div>
  )
}

export default App
