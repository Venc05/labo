import {
  DndContext,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import { Plus } from 'lucide-react'
import { STAGES, type Candidate, type Stage } from '../types'
import { CandidateCard } from './CandidateCard'

function Column({
  stage,
  candidates,
  onCardClick,
  onAdd,
}: {
  stage: (typeof STAGES)[number]
  candidates: Candidate[]
  onCardClick: (c: Candidate) => void
  onAdd: () => void
}) {
  const { setNodeRef, isOver } = useDroppable({ id: stage.id })

  return (
    <div
      ref={setNodeRef}
      className={`flex w-72 shrink-0 flex-col rounded-2xl border transition-colors ${
        isOver
          ? 'border-[#007aff]/40 bg-[#007aff]/5'
          : 'border-black/5 bg-black/[0.02] dark:border-white/5 dark:bg-white/[0.03]'
      }`}
    >
      <div className="flex items-center gap-2 px-3 pt-3 pb-2">
        <span className={`h-2 w-2 rounded-full ${stage.dot}`} />
        <h3 className="text-[12.5px] font-semibold text-[#1d1d1f] dark:text-gray-100">
          {stage.label}
        </h3>
        <span className="text-[11px] text-gray-400">{candidates.length}</span>
        <button
          onClick={onAdd}
          className="ml-auto rounded-md p-1 text-gray-400 transition hover:bg-black/5 hover:text-gray-700 dark:hover:bg-white/10 dark:hover:text-gray-200"
          title="Ajouter ici"
        >
          <Plus size={13} />
        </button>
      </div>
      <div className="flex min-h-16 flex-1 flex-col gap-2 overflow-y-auto px-2.5 pb-3">
        {candidates.map((c) => (
          <CandidateCard key={c.id} candidate={c} onClick={() => onCardClick(c)} />
        ))}
      </div>
    </div>
  )
}

export function KanbanBoard({
  candidates,
  onCardClick,
  onAddInStage,
  onMove,
}: {
  candidates: Candidate[]
  onCardClick: (c: Candidate) => void
  onAddInStage: (stage: Stage) => void
  onMove: (candidateId: string, stage: Stage) => void
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  )

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over) return
    const stage = over.id as Stage
    onMove(String(active.id), stage)
  }

  return (
    <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
      <div className="flex h-full gap-3 overflow-x-auto pb-2">
        {STAGES.map((stage) => (
          <Column
            key={stage.id}
            stage={stage}
            candidates={candidates.filter((c) => c.stage === stage.id)}
            onCardClick={onCardClick}
            onAdd={() => onAddInStage(stage.id)}
          />
        ))}
      </div>
    </DndContext>
  )
}
