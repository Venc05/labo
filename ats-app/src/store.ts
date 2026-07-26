import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Candidate, Job, Stage } from './types'

function makeId() {
  return crypto.randomUUID()
}

interface AtsState {
  jobs: Job[]
  candidates: Candidate[]

  addJob: (data: { title: string; company: string; location: string }) => string
  updateJob: (id: string, data: Partial<Omit<Job, 'id'>>) => void
  deleteJob: (id: string) => void

  addCandidate: (data: {
    jobId: string
    name: string
    email: string
    phone: string
    source: string
    stage: Stage
    notes: string
    resumeUrl: string
    appliedDate: number
  }) => string
  updateCandidate: (id: string, data: Partial<Omit<Candidate, 'id'>>) => void
  deleteCandidate: (id: string) => void
  moveCandidate: (id: string, stage: Stage) => void

  replaceAll: (data: { jobs: Job[]; candidates: Candidate[] }) => void
}

export const useAtsStore = create<AtsState>()(
  persist(
    (set, get) => ({
      jobs: [],
      candidates: [],

      addJob: ({ title, company, location }) => {
        const id = makeId()
        const job: Job = { id, title, company, location, createdAt: Date.now() }
        set({ jobs: [job, ...get().jobs] })
        return id
      },
      updateJob: (id, data) => {
        set({ jobs: get().jobs.map((j) => (j.id === id ? { ...j, ...data } : j)) })
      },
      deleteJob: (id) => {
        set({
          jobs: get().jobs.filter((j) => j.id !== id),
          candidates: get().candidates.filter((c) => c.jobId !== id),
        })
      },

      addCandidate: (data) => {
        const id = makeId()
        const candidate: Candidate = { id, updatedAt: Date.now(), ...data }
        set({ candidates: [candidate, ...get().candidates] })
        return id
      },
      updateCandidate: (id, data) => {
        set({
          candidates: get().candidates.map((c) =>
            c.id === id ? { ...c, ...data, updatedAt: Date.now() } : c,
          ),
        })
      },
      deleteCandidate: (id) => {
        set({ candidates: get().candidates.filter((c) => c.id !== id) })
      },
      moveCandidate: (id, stage) => {
        set({
          candidates: get().candidates.map((c) =>
            c.id === id ? { ...c, stage, updatedAt: Date.now() } : c,
          ),
        })
      },

      replaceAll: ({ jobs, candidates }) => set({ jobs, candidates }),
    }),
    { name: 'ats-storage' },
  ),
)
