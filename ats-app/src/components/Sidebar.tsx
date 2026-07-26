import { Download, FileSearch, LayoutGrid, Plus, Search, Upload } from 'lucide-react'
import type { Job } from '../types'

export function Sidebar({
  jobs,
  candidateCounts,
  selectedJobId,
  activePage,
  onSelectJob,
  onSelectDashboard,
  onSelectCvChecker,
  search,
  onSearchChange,
  onNewJob,
  onExport,
  onImport,
}: {
  jobs: Job[]
  candidateCounts: Record<string, number>
  selectedJobId: string | null
  activePage: 'dashboard' | 'cv-checker'
  onSelectJob: (id: string) => void
  onSelectDashboard: () => void
  onSelectCvChecker: () => void
  search: string
  onSearchChange: (v: string) => void
  onNewJob: () => void
  onExport: () => void
  onImport: (file: File) => void
}) {
  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-black/5 bg-white/60 backdrop-blur-xl dark:border-white/5 dark:bg-white/[0.03]">
      <div className="flex items-center gap-2 px-4 pt-5 pb-3">
        <div className="flex h-6 w-6 items-center justify-center rounded-md bg-[#007aff] text-[11px] font-bold text-white">
          S
        </div>
        <span className="text-[13px] font-semibold text-[#1d1d1f] dark:text-white">Suivi</span>
      </div>

      <div className="px-3 pb-2">
        <div className="relative">
          <Search
            size={13}
            className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-gray-400"
          />
          <input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Rechercher…"
            className="w-full rounded-lg border border-black/5 bg-black/[0.03] py-1.5 pr-2 pl-7 text-[12.5px] outline-none focus:border-[#007aff]/40 focus:ring-2 focus:ring-[#007aff]/15 dark:border-white/5 dark:bg-white/5 dark:text-white"
          />
        </div>
      </div>

      <button
        onClick={onSelectDashboard}
        className={`mx-2 flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium transition ${
          selectedJobId === null && activePage === 'dashboard'
            ? 'bg-[#007aff] text-white'
            : 'text-gray-600 hover:bg-black/5 dark:text-gray-300 dark:hover:bg-white/10'
        }`}
      >
        <LayoutGrid size={13} />
        Vue d'ensemble
      </button>

      <button
        onClick={onSelectCvChecker}
        className={`mx-2 mb-1 flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium transition ${
          selectedJobId === null && activePage === 'cv-checker'
            ? 'bg-[#007aff] text-white'
            : 'text-gray-600 hover:bg-black/5 dark:text-gray-300 dark:hover:bg-white/10'
        }`}
      >
        <FileSearch size={13} />
        Vérifier un CV
      </button>

      <div className="mt-2 flex items-center justify-between px-4">
        <span className="text-[10.5px] font-semibold tracking-wide text-gray-400 uppercase">
          Postes
        </span>
        <button
          onClick={onNewJob}
          className="rounded-md p-1 text-gray-400 transition hover:bg-black/5 hover:text-[#007aff] dark:hover:bg-white/10"
          title="Nouveau poste"
        >
          <Plus size={14} />
        </button>
      </div>

      <div className="mt-1 flex-1 space-y-0.5 overflow-y-auto px-2 pb-2">
        {jobs.length === 0 && (
          <p className="px-2.5 py-4 text-[12px] text-gray-400">Aucun poste pour l'instant.</p>
        )}
        {jobs.map((job) => (
          <button
            key={job.id}
            onClick={() => onSelectJob(job.id)}
            className={`w-full rounded-lg px-2.5 py-2 text-left transition ${
              selectedJobId === job.id
                ? 'bg-[#007aff] text-white'
                : 'text-gray-700 hover:bg-black/5 dark:text-gray-200 dark:hover:bg-white/10'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-[12.5px] font-medium">{job.title}</span>
              <span
                className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                  selectedJobId === job.id
                    ? 'bg-white/20 text-white'
                    : 'bg-black/5 text-gray-500 dark:bg-white/10 dark:text-gray-400'
                }`}
              >
                {candidateCounts[job.id] ?? 0}
              </span>
            </div>
            <span
              className={`block truncate text-[11px] ${
                selectedJobId === job.id ? 'text-white/80' : 'text-gray-400'
              }`}
            >
              {job.company}
            </span>
          </button>
        ))}
      </div>

      <div className="flex items-center gap-1 border-t border-black/5 px-3 py-2 dark:border-white/5">
        <button
          onClick={onExport}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-[11.5px] text-gray-500 transition hover:bg-black/5 dark:text-gray-400 dark:hover:bg-white/10"
          title="Exporter les données"
        >
          <Download size={13} />
          Export
        </button>
        <label className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-[11.5px] text-gray-500 transition hover:bg-black/5 dark:text-gray-400 dark:hover:bg-white/10">
          <Upload size={13} />
          Import
          <input
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) onImport(file)
              e.target.value = ''
            }}
          />
        </label>
      </div>
    </aside>
  )
}
