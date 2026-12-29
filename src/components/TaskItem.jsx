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
  const [isFlipping, setIsFlipping] = useState(false)

  // Keep timeout IDs in a ref so pending flips/exits clean up cleanly on unmount
  const timersRef = useRef([])
  const isExiting = isRemoving || (isLeavingFilter && activeFilter !== 'all')
  const { ref: cardRef, tiltProps } = useCardTilt(!isEditing && !isExiting)

  useEffect(() => {
    const timers = timersRef.current
    return () => {
      timers.forEach((id) => clearTimeout(id))
      timers.length = 0
    }
  }, [])

  function handleImageError(src) {
    if (!src) {
      return
    }
    setFailedSources((prev) => (prev[src] ? prev : { ...prev, [src]: true }))
  }

  function handleGrow() {
    if (isExiting) {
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

    onGrowTask(task.id)

    if (prefersReducedMotion()) {
      setDisplayedStage(nextIndex)
      setIsFlipping(false)
      return
    }

    // Swap the photo halfway through the flip while the card is edge-on
    setIsFlipping(true)
    const swapTimer = setTimeout(() => {
      setDisplayedStage(nextIndex)
    }, 220)
    const endTimer = setTimeout(() => {
      setIsFlipping(false)
    }, 540)
    timersRef.current.push(swapTimer, endTimer)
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

  const photoFrame = (
    <div className="plant-photo-frame">
      <div className={isFlipping ? 'plant-flipper is-flipping' : 'plant-flipper'}>
        {STAGES.map((stage) => {
          const isActive = stage.step === displayedStage
          const imageSrc = getStageImageSrc(currentPlant, stage.step, failedSources)
          const altText = currentPlant
            ? `${currentPlant.name}, ${stage.altSuffix}`
            : `Garden plant, ${stage.altSuffix}`

          if (!imageSrc) {
            return (
              <div
                key={stage.step}
                className={
                  isActive ? 'plant-fallback is-active' : 'plant-fallback'
                }
                role={isActive ? 'img' : undefined}
                aria-label={isActive ? `${stage.label}: ${altText}` : undefined}
                aria-hidden={!isActive}
              >
                <span className="plant-fallback-emoji">{stage.emoji}</span>
              </div>
            )
          }

          return (
            <img
              key={`${currentPlant ? currentPlant.id : 'default'}-${stage.step}`}
              className={isActive ? 'plant-photo is-active' : 'plant-photo'}
              src={imageSrc}
              alt={isActive ? altText : ''}
              aria-hidden={!isActive}
              onError={() => handleImageError(imageSrc)}
            />
          )
        })}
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
                  disabled={isExiting}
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
