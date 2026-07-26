import { useState } from 'react'
import type { Candidate, Stage } from '../types'
import { STAGES } from '../types'
import { Field, Modal, inputClass } from './Modal'

function toDateInput(ts: number) {
  const d = new Date(ts)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function CandidateFormModal({
  candidate,
  defaultStage,
  onSave,
  onClose,
  onDelete,
}: {
  candidate?: Candidate
  defaultStage?: Stage
  onSave: (data: {
    name: string
    email: string
    phone: string
    source: string
    stage: Stage
    notes: string
    resumeUrl: string
    appliedDate: number
  }) => void
  onClose: () => void
  onDelete?: () => void
}) {
  const [name, setName] = useState(candidate?.name ?? '')
  const [email, setEmail] = useState(candidate?.email ?? '')
  const [phone, setPhone] = useState(candidate?.phone ?? '')
  const [source, setSource] = useState(candidate?.source ?? '')
  const [stage, setStage] = useState<Stage>(candidate?.stage ?? defaultStage ?? 'applied')
  const [notes, setNotes] = useState(candidate?.notes ?? '')
  const [resumeUrl, setResumeUrl] = useState(candidate?.resumeUrl ?? '')
  const [appliedDate, setAppliedDate] = useState(toDateInput(candidate?.appliedDate ?? Date.now()))

  const canSave = name.trim() !== ''

  return (
    <Modal title={candidate ? 'Modifier la fiche' : 'Nouvelle candidature'} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (!canSave) return
          onSave({
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim(),
            source: source.trim(),
            stage,
            notes: notes.trim(),
            resumeUrl: resumeUrl.trim(),
            appliedDate: new Date(appliedDate).getTime() || Date.now(),
          })
        }}
      >
        <Field label="Nom">
          <input
            autoFocus
            className={inputClass}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ton nom, ou celui du candidat"
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Email">
            <input
              className={inputClass}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email@exemple.com"
            />
          </Field>
          <Field label="Téléphone">
            <input
              className={inputClass}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="06 12 34 56 78"
            />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Source">
            <input
              className={inputClass}
              value={source}
              onChange={(e) => setSource(e.target.value)}
              placeholder="LinkedIn, Indeed…"
            />
          </Field>
          <Field label="Date">
            <input
              type="date"
              className={inputClass}
              value={appliedDate}
              onChange={(e) => setAppliedDate(e.target.value)}
            />
          </Field>
        </div>
        <Field label="Étape">
          <select
            className={inputClass}
            value={stage}
            onChange={(e) => setStage(e.target.value as Stage)}
          >
            {STAGES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Lien CV / profil (optionnel)">
          <input
            className={inputClass}
            value={resumeUrl}
            onChange={(e) => setResumeUrl(e.target.value)}
            placeholder="https://…"
          />
        </Field>
        <Field label="Notes">
          <textarea
            className={`${inputClass} min-h-20 resize-none`}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Contexte, prochaines étapes, ressenti sur l'entretien…"
          />
        </Field>
        <div className="mt-4 flex items-center justify-between">
          {onDelete ? (
            <button
              type="button"
              onClick={onDelete}
              className="rounded-lg px-3 py-1.5 text-[13px] font-medium text-rose-500 transition hover:bg-rose-500/10"
            >
              Supprimer
            </button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-3 py-1.5 text-[13px] font-medium text-gray-600 transition hover:bg-black/5 dark:text-gray-300 dark:hover:bg-white/10"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={!canSave}
              className="rounded-lg bg-[#007aff] px-3 py-1.5 text-[13px] font-medium text-white transition hover:bg-[#0068da] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Enregistrer
            </button>
          </div>
        </div>
      </form>
    </Modal>
  )
}
