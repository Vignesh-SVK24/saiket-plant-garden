import { useEffect, useRef, useState } from 'react'

const TOAST_DURATION_MS = 5000

function UndoToast({ taskText, onUndo, onDismiss }) {
  const [isPaused, setIsPaused] = useState(false)
  const remainingRef = useRef(TOAST_DURATION_MS)
  const startedAtRef = useRef(0)

  useEffect(() => {
    if (isPaused) {
      return
    }

    startedAtRef.current = Date.now()
    const timer = setTimeout(() => {
      onDismiss()
    }, remainingRef.current)

    // Clear the timer and save remaining time if paused or unmounted early
    return () => {
      clearTimeout(timer)
      const elapsed = Date.now() - startedAtRef.current
      remainingRef.current = Math.max(0, remainingRef.current - elapsed)
    }
  }, [isPaused, onDismiss])

  function handleBlur(event) {
    // Stay paused if focus moves from one element inside the toast to another
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setIsPaused(false)
    }
  }

  return (
    <div
      className={isPaused ? 'undo-toast is-paused' : 'undo-toast'}
      role="status"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={handleBlur}
    >
      <p className="undo-toast-text">
        Removed <strong className="undo-toast-name">&ldquo;{taskText}&rdquo;</strong>
      </p>
      <button
        type="button"
        className="btn undo-toast-btn"
        onClick={onUndo}
        aria-label={`Undo removing "${taskText}"`}
      >
        Undo
      </button>
    </div>
  )
}

export default UndoToast
