import { useDraggable } from '@dnd-kit/core'
import { Mail, Paperclip, Phone } from 'lucide-react'
import type { Candidate } from '../types'

function timeAgo(ts: number) {
  const days = Math.floor((Date.now() - ts) / 86400000)
  if (days <= 0) return "aujourd'hui"
  if (days === 1) return 'hier'
  if (days < 30) return `il y a ${days} j`
  const months = Math.floor(days / 30)
  return `il y a ${months} mois`
}

export function CandidateCard({
  candidate,
  onClick,
}: {
  candidate: Candidate
  onClick: () => void
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: candidate.id,
  })

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        zIndex: 50,
      }
    : undefined

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      onClick={onClick}
      className={`group cursor-grab rounded-xl border border-black/5 bg-white p-3 shadow-sm transition select-none hover:-translate-y-0.5 hover:shadow-md active:cursor-grabbing dark:border-white/10 dark:bg-[#2a2b2f] ${
        isDragging ? 'opacity-40' : ''
      }`}
    >
      <p className="truncate text-[13px] font-semibold text-[#1d1d1f] dark:text-white">
        {candidate.name}
      </p>
      {candidate.source && (
        <p className="mt-0.5 truncate text-[11px] text-gray-400 dark:text-gray-500">
          via {candidate.source}
        </p>
      )}
      <div className="mt-2 flex items-center gap-2 text-gray-400 dark:text-gray-500">
        {candidate.email && <Mail size={12} />}
        {candidate.phone && <Phone size={12} />}
        {candidate.resumeUrl && <Paperclip size={12} />}
        <span className="ml-auto text-[10.5px]">{timeAgo(candidate.appliedDate)}</span>
      </div>
    </div>
  )
}
