import { useState } from 'react'
import type { Job } from '../types'
import { Field, Modal, inputClass } from './Modal'

export function JobFormModal({
  job,
  onSave,
  onClose,
}: {
  job?: Job
  onSave: (data: { title: string; company: string; location: string }) => void
  onClose: () => void
}) {
  const [title, setTitle] = useState(job?.title ?? '')
  const [company, setCompany] = useState(job?.company ?? '')
  const [location, setLocation] = useState(job?.location ?? '')

  const canSave = title.trim() !== '' && company.trim() !== ''

  return (
    <Modal title={job ? 'Modifier le poste' : 'Nouveau poste'} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (!canSave) return
          onSave({ title: title.trim(), company: company.trim(), location: location.trim() })
        }}
      >
        <Field label="Intitulé du poste">
          <input
            autoFocus
            className={inputClass}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Développeur alternance, Chargé de recrutement…"
          />
        </Field>
        <Field label="Entreprise">
          <input
            className={inputClass}
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Nom de l'entreprise"
          />
        </Field>
        <Field label="Lieu (optionnel)">
          <input
            className={inputClass}
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Paris, Remote…"
          />
        </Field>
        <div className="mt-4 flex justify-end gap-2">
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
      </form>
    </Modal>
  )
}
