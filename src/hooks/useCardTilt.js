import { useEffect, useRef } from 'react'

const MAX_TILT_DEG = 7

function canUseTilt() {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return false
  }
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const isTouchOnly = window.matchMedia('(hover: none), (pointer: coarse)').matches
  return !prefersReduced && !isTouchOnly
}

function resetVars(el) {
  el.style.setProperty('--rx', '0deg')
  el.style.setProperty('--ry', '0deg')
  el.style.setProperty('--gx', '0%')
  el.style.setProperty('--gy', '0%')
  el.style.setProperty('--glare-opacity', '0')
  el.style.setProperty('--sx', '0px')
  el.style.setProperty('--sy', '0px')
  el.style.setProperty('--shadow-opacity', '0')
}

export function useCardTilt(enabled = true) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) {
      return
    }
    if (!enabled || !canUseTilt()) {
      resetVars(el)
    }
  }, [enabled])

  function handlePointerMove(event) {
    if (!enabled || event.pointerType !== 'mouse' || !canUseTilt()) {
      return
    }

    const el = ref.current
    if (!el) {
      return
    }

    const rect = el.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) {
      return
    }

    // Normalized pointer position from -1 (left/top) to +1 (right/bottom)
    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1
    const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1

    const rotateY = (nx * MAX_TILT_DEG).toFixed(2)
    const rotateX = (-ny * MAX_TILT_DEG).toFixed(2)

    // Move the faint highlight with the mouse using transform percentages
    const glareX = (nx * 36).toFixed(1)
    const glareY = (ny * 36).toFixed(1)

    // Shift the deeper shadow opposite the tilt direction
    const shadowX = (-nx * 10).toFixed(1)
    const shadowY = (-ny * 10 + 10).toFixed(1)

    el.style.setProperty('--rx', `${rotateX}deg`)
    el.style.setProperty('--ry', `${rotateY}deg`)
    el.style.setProperty('--gx', `${glareX}%`)
    el.style.setProperty('--gy', `${glareY}%`)
    el.style.setProperty('--glare-opacity', '1')
    el.style.setProperty('--sx', `${shadowX}px`)
    el.style.setProperty('--sy', `${shadowY}px`)
    el.style.setProperty('--shadow-opacity', '1')
  }

  function handlePointerLeave() {
    const el = ref.current
    if (el) {
      resetVars(el)
    }
  }

  return {
    ref,
    tiltProps: {
      onPointerMove: handlePointerMove,
      onPointerLeave: handlePointerLeave,
    },
  }
}
