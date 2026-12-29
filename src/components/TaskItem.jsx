import { useEffect, useRef, useState } from 'react'
import { useCardTilt } from '../hooks/useCardTilt.js'
import { STAGE_EMOJIS, getPlantById, getStageImageSrc } from '../plants.js'
import PlantPicker from './PlantPicker.jsx'

const STAGES = [
  {
    step: 0,
    emoji: STAGE_EMOJIS[0],
    label: 'To do',
    altSuffix: 'seedling sprouting in a terracotta pot',
  },
  {
    step: 1,
    emoji: STAGE_EMOJIS[1],
    label: 'Growing',
    altSuffix: 'young plant growing in a terracotta pot',
  },
  {
    step: 2,
    emoji: STAGE_EMOJIS[2],
    label: 'Done',
    altSuffix: 'fully grown plant in a terracotta pot',
  },
]

const GROW_DURATION_MS = 1800
const REPLANT_DURATION_MS = 800
const REDUCED_DURATION_MS = 260

const GROWTH_PARTICLES = [
  { id: 'p1', left: '34%', bottom: '32%', delay: '0.12s', kind: 'leaf' },
  { id: 'p2', left: '48%', bottom: '28%', delay: '0.28s', kind: 'speck' },
  { id: 'p3', left: '62%', bottom: '30%', delay: '0.20s', kind: 'leaf' },
  { id: 'p4', left: '42%', bottom: '35%', delay: '0.42s', kind: 'speck' },
  { id: 'p5', left: '56%', bottom: '33%', delay: '0.35s', kind: 'speck' },
]

function prefersReducedMotion() {
  return Boolean(
    typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

function TaskItem({ task, activeFilter, onEditTask, onGrowTask, onDeleteTask }) {
  const activeIndex =
    task.stage === 0 || task.stage === 1 || task.stage === 2 ? task.stage : 0
  const currentStage = STAGES[activeIndex]
  const currentPlant = getPlantById(task.plant)
  const isDone = activeIndex === 2

  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState(task.text)
  const [draftPlant, setDraftPlant] = useState(task.plant || '')
  const [isRemoving, setIsRemoving] = useState(false)
  const [isLeavingFilter, setIsLeavingFilter] = useState(false)
  const [failedSources, setFailedSources] = useState({})
  const [displayedStage, setDisplayedStage] = useState(activeIndex)
  const [transition, setTransition] = useState(null)

  // Keep timeout IDs in a ref so pending transitions/exits clean up cleanly on unmount
  const timersRef = useRef([])
  const isExiting = isRemoving || (isLeavingFilter && activeFilter !== 'all')
  const isTransitioning = transition !== null
  const { ref: cardRef, tiltProps } = useCardTilt(!isEditing && !isExiting)

  useEffect(() => {
    const timers = timersRef.current
    return () => {
      timers.forEach((id) => clearTimeout(id))
      timers.length = 0
    }
  }, [])

  // Preload the next stage photo so the growth reveal never flashes blank
  useEffect(() => {
    const nextIndex = (activeIndex + 1) % 3
    const nextSrc = getStageImageSrc(currentPlant, nextIndex, failedSources)
    if (!nextSrc || typeof window === 'undefined') {
      return
    }
    const img = new window.Image()
    img.src = nextSrc
  }, [activeIndex, currentPlant, failedSources])

  function handleImageError(src) {
    if (!src) {
      return
    }
    setFailedSources((prev) => (prev[src] ? prev : { ...prev, [src]: true }))
  }

  function handleGrow() {
    if (isExiting || isTransitioning) {
      return
    }

    const nextIndex = (activeIndex + 1) % 3

    // When a filter is active, moving stages always removes this card from the current view
    if (activeFilter !== 'all') {
      if (prefersReducedMotion()) {
        setDisplayedStage(nextIndex)
        onGrowTask(task.id)
        return
      }

      setIsLeavingFilter(true)
      const leaveTimer = setTimeout(() => {
        setIsLeavingFilter(false)
        setDisplayedStage(nextIndex)
        onGrowTask(task.id)
      }, 280)
      timersRef.current.push(leaveTimer)
      return
    }

    const isReplant = activeIndex === 2 && nextIndex === 0
    const reduced = prefersReducedMotion()
    const kind = reduced ? 'fade' : isReplant ? 'replant' : 'grow'
    const duration = reduced
      ? REDUCED_DURATION_MS
      : isReplant
        ? REPLANT_DURATION_MS
        : GROW_DURATION_MS

    setTransition({ from: displayedStage, to: nextIndex, kind })
    onGrowTask(task.id)

    const endTimer = setTimeout(() => {
      setDisplayedStage(nextIndex)
      setTransition(null)
    }, duration)
    timersRef.current.push(endTimer)
  }

  function handleDelete() {
    if (isExiting) {
      return
    }

    setIsRemoving(true)
    const delay = prefersReducedMotion() ? 0 : 280
    const deleteTimer = setTimeout(() => {
      onDeleteTask(task.id)
    }, delay)
    timersRef.current.push(deleteTimer)
  }

  function startEditing() {
    if (isExiting) {
      return
    }
    setDraft(task.text)
    setDraftPlant(task.plant || '')
    setIsEditing(true)
  }

  function handleSave() {
    const trimmed = draft.trim()
    if (!trimmed) {
      return
    }
    onEditTask(task.id, trimmed, draftPlant || undefined)
    setIsEditing(false)
  }

  function handleCancel() {
    setDraft(task.text)
    setDraftPlant(task.plant || '')
    setIsEditing(false)
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter') {
      handleSave()
    } else if (event.key === 'Escape') {
      handleCancel()
    }
  }

  function renderStageLayer(stageStep, roleClass, isHiddenFromAT) {
    const stage = STAGES[stageStep]
    const imageSrc = getStageImageSrc(currentPlant, stage.step, failedSources)
    const altText = currentPlant
      ? `${currentPlant.name}, ${stage.altSuffix}`
      : `Garden plant, ${stage.altSuffix}`

    if (!imageSrc) {
      return (
        <div
          key={`${roleClass}-${stage.step}`}
          className={`plant-layer plant-fallback ${roleClass}`}
          role={isHiddenFromAT ? undefined : 'img'}
          aria-label={isHiddenFromAT ? undefined : `${stage.label}: ${altText}`}
          aria-hidden={isHiddenFromAT}
        >
          <span className="plant-fallback-emoji">{stage.emoji}</span>
        </div>
      )
    }

    return (
      <img
        key={`${roleClass}-${currentPlant ? currentPlant.id : 'default'}-${stage.step}`}
        className={`plant-layer plant-photo ${roleClass}`}
        src={imageSrc}
        alt={isHiddenFromAT ? '' : altText}
        aria-hidden={isHiddenFromAT}
        onError={() => handleImageError(imageSrc)}
      />
    )
  }

  const photoFrame = (
    <div className="plant-photo-frame">
      <div className="plant-stage-window">
        {transition ? (
          <>
            {renderStageLayer(
              transition.from,
              `is-outgoing is-${transition.kind}`,
              true
            )}
            {renderStageLayer(
              transition.to,
              `is-incoming is-${transition.kind}`,
              false
            )}
          </>
        ) : (
          renderStageLayer(displayedStage, 'is-steady', false)
        )}

        {transition?.kind === 'grow' && (
          <div className="growth-particles" aria-hidden="true">
            {GROWTH_PARTICLES.map((particle) => (
              <span
                key={particle.id}
                className={
                  particle.kind === 'leaf'
                    ? 'growth-particle is-leaf'
                    : 'growth-particle is-speck'
                }
                style={{
                  left: particle.left,
                  bottom: particle.bottom,
                  animationDelay: particle.delay,
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )

  const growthBar = (
    <div className="growth-meta">
      <div className="stage-label-row">
        <span className="stage-label">
          {currentStage.label}
          {currentPlant && (
            <span className="task-plant-name"> · {currentPlant.name}</span>
          )}
        </span>
        <span className="stage-step-text">
          Stage {activeIndex + 1} of 3
        </span>
      </div>
      <div
        className="growth-bar"
        role="progressbar"
        aria-label={`Growth progress for "${task.text}"`}
        aria-valuemin={1}
        aria-valuemax={3}
        aria-valuenow={activeIndex + 1}
        aria-valuetext={`${currentStage.label}, stage ${activeIndex + 1} of 3`}
      >
        {STAGES.map((stage) => (
          <span
            key={stage.step}
            className={
              stage.step <= activeIndex
                ? 'growth-segment is-filled'
                : 'growth-segment'
            }
          />
        ))}
      </div>
    </div>
  )

  return (
    <li className={isExiting ? 'task-slot is-removing' : 'task-slot'}>
      <article
        ref={cardRef}
        className={isDone ? 'task-card is-done' : 'task-card'}
        {...tiltProps}
      >
        <div className="card-depth-shadow" aria-hidden="true" />
        <div className="card-glare-wrap" aria-hidden="true">
          <div className="card-glare" />
        </div>

        {photoFrame}

        <div className="task-card-body">
          {isEditing ? (
            <div className="edit-area">
              <label className="sr-only" htmlFor={`edit-${task.id}`}>
                Rename task
              </label>
              <input
                id={`edit-${task.id}`}
                className="edit-input"
                type="text"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={handleKeyDown}
                aria-label="Rename task"
                autoFocus
              />

              <PlantPicker
                name={`edit-plant-${task.id}`}
                value={draftPlant}
                onChange={setDraftPlant}
                legend="Plant"
                compact
              />

              {growthBar}

              <div className="card-actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleSave}
                  aria-label={`Save name for "${task.text}"`}
                >
                  Save
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleCancel}
                  aria-label={`Cancel renaming "${task.text}"`}
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <>
              <h3 className={isDone ? 'task-title is-done' : 'task-title'}>
                {task.text}
              </h3>

              {growthBar}

              <div className="card-actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleGrow}
                  disabled={isExiting || isTransitioning}
                  aria-label={
                    isDone ? `Replant "${task.text}"` : `Grow "${task.text}"`
                  }
                >
                  {isDone ? 'Replant' : 'Grow'}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={startEditing}
                  disabled={isExiting}
                  aria-label={`Rename "${task.text}"`}
                >
                  Rename
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={handleDelete}
                  disabled={isExiting}
                  aria-label={`Delete "${task.text}"`}
                >
                  Delete
                </button>
              </div>
            </>
          )}
        </div>
      </article>
    </li>
  )
}

export default TaskItem
