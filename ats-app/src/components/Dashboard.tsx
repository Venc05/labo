import { Briefcase, Users } from 'lucide-react'
import { STAGES, type Candidate, type Job } from '../types'

export function Dashboard({
  jobs,
  candidates,
  onSelectJob,
}: {
  jobs: Job[]
  candidates: Candidate[]
  onSelectJob: (id: string) => void
}) {
  const total = candidates.length
  const counts = Object.fromEntries(
    STAGES.map((s) => [s.id, candidates.filter((c) => c.stage === s.id).length]),
  )

  return (
    <div className="mx-auto max-w-4xl px-8 py-8">
      <h1 className="text-[22px] font-semibold text-[#1d1d1f] dark:text-white">Vue d'ensemble</h1>
      <p className="mt-1 text-[13px] text-gray-500 dark:text-gray-400">
        Toutes tes candidatures, tous postes confondus.
      </p>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-black/5 bg-white p-4 dark:border-white/10 dark:bg-[#2a2b2f]">
          <div className="flex items-center gap-2 text-gray-400">
            <Briefcase size={14} />
            <span className="text-[11.5px] font-medium">Postes</span>
          </div>
          <p className="mt-1 text-[26px] font-semibold text-[#1d1d1f] dark:text-white">
            {jobs.length}
          </p>
        </div>
        <div className="rounded-2xl border border-black/5 bg-white p-4 dark:border-white/10 dark:bg-[#2a2b2f]">
          <div className="flex items-center gap-2 text-gray-400">
            <Users size={14} />
            <span className="text-[11.5px] font-medium">Candidatures</span>
          </div>
          <p className="mt-1 text-[26px] font-semibold text-[#1d1d1f] dark:text-white">{total}</p>
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-black/5 bg-white p-5 dark:border-white/10 dark:bg-[#2a2b2f]">
        <h2 className="mb-3 text-[13px] font-semibold text-[#1d1d1f] dark:text-white">
          Répartition par étape
        </h2>
        <div className="space-y-2.5">
          {STAGES.map((s) => {
            const n = counts[s.id]
            const pct = total === 0 ? 0 : Math.round((n / total) * 100)
            return (
              <div key={s.id} className="flex items-center gap-3">
                <span className="w-24 shrink-0 text-[12px] text-gray-500 dark:text-gray-400">
                  {s.label}
                </span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-black/5 dark:bg-white/10">
                  <div
                    className={`h-full rounded-full ${s.dot} transition-all`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-6 shrink-0 text-right text-[12px] text-gray-400">{n}</span>
              </div>
            )
          })}
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-black/5 bg-white p-5 dark:border-white/10 dark:bg-[#2a2b2f]">
        <h2 className="mb-3 text-[13px] font-semibold text-[#1d1d1f] dark:text-white">Postes</h2>
        {jobs.length === 0 ? (
          <p className="text-[12.5px] text-gray-400">
            Crée ton premier poste depuis la barre latérale pour commencer.
          </p>
        ) : (
          <div className="divide-y divide-black/5 dark:divide-white/10">
            {jobs.map((job) => {
              const n = candidates.filter((c) => c.jobId === job.id).length
              return (
                <button
                  key={job.id}
                  onClick={() => onSelectJob(job.id)}
                  className="flex w-full items-center justify-between py-2.5 text-left transition hover:opacity-70"
                >
                  <div>
                    <p className="text-[13px] font-medium text-[#1d1d1f] dark:text-white">
                      {job.title}
                    </p>
                    <p className="text-[11.5px] text-gray-400">{job.company}</p>
                  </div>
                  <span className="text-[11.5px] text-gray-400">{n} candidature(s)</span>
                </button>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
