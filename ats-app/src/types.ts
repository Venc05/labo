export type Stage = 'sourced' | 'applied' | 'interview' | 'offer' | 'hired' | 'rejected'

export interface StageInfo {
  id: Stage
  label: string
  dot: string
}

export const STAGES: StageInfo[] = [
  { id: 'sourced', label: 'Repéré', dot: 'bg-slate-400' },
  { id: 'applied', label: 'Postulé', dot: 'bg-blue-500' },
  { id: 'interview', label: 'Entretien', dot: 'bg-violet-500' },
  { id: 'offer', label: 'Offre', dot: 'bg-amber-500' },
  { id: 'hired', label: 'Embauché', dot: 'bg-emerald-500' },
  { id: 'rejected', label: 'Refusé', dot: 'bg-rose-500' },
]

export interface Job {
  id: string
  title: string
  company: string
  location: string
  createdAt: number
}

export interface Candidate {
  id: string
  jobId: string
  name: string
  email: string
  phone: string
  source: string
  stage: Stage
  notes: string
  resumeUrl: string
  appliedDate: number
  updatedAt: number
}
