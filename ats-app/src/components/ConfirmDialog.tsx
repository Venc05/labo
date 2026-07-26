import { Modal } from './Modal'

export function ConfirmDialog({
  title,
  message,
  confirmLabel = 'Supprimer',
  onConfirm,
  onCancel,
}: {
  title: string
  message: string
  confirmLabel?: string
  onConfirm: () => void
  onCancel: () => void
}) {
  return (
    <Modal title={title} onClose={onCancel} width="max-w-sm">
      <p className="mb-4 text-[13px] text-gray-600 dark:text-gray-300">{message}</p>
      <div className="flex justify-end gap-2">
        <button
          onClick={onCancel}
          className="rounded-lg px-3 py-1.5 text-[13px] font-medium text-gray-600 transition hover:bg-black/5 dark:text-gray-300 dark:hover:bg-white/10"
        >
          Annuler
        </button>
        <button
          onClick={onConfirm}
          className="rounded-lg bg-rose-500 px-3 py-1.5 text-[13px] font-medium text-white transition hover:bg-rose-600"
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  )
}
