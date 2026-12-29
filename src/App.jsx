import { useEffect, useRef, useState } from 'react'
import FilterBar from './components/FilterBar.jsx'
import TaskForm from './components/TaskForm.jsx'
import TaskList from './components/TaskList.jsx'
import UndoToast from './components/UndoToast.jsx'

import { DEFAULT_PLANT_ID, getPlantById } from './plants.js'

const STORAGE_KEY = 'gardenTodo.tasks'

const FILTER_STAGE = {
  todo: 0,
  growing: 1,
  done: 2,
}

function createId() {
  return crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random())
}

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) {
      return []
    }

    const parsed = JSON.parse(saved)
    if (!Array.isArray(parsed)) {
      return []
    }

    // Keep old saved tasks even when they have no plant field
    return parsed
      .filter(
        (item) =>
          item &&
          typeof item.id === 'string' &&
          typeof item.text === 'string' &&
          (item.stage === 0 || item.stage === 1 || item.stage === 2)
      )
      .map((item) => {
        const task = {
          id: item.id,
          text: item.text,
          stage: item.stage,
        }
        if (typeof item.plant === 'string' && getPlantById(item.plant)) {
          task.plant = item.plant
        }
        return task
      })
  } catch {
    return []
  }
}

function App() {
  const [tasks, setTasks] = useState(loadTasks)
  const [filter, setFilter] = useState('all')
  const [lastDeleted, setLastDeleted] = useState(null)
  const [heroFailed, setHeroFailed] = useState(false)
  const [installPrompt, setInstallPrompt] = useState(null)
  const [isInstalled, setIsInstalled] = useState(() => {
    if (typeof window === 'undefined') {
      return false
    }
    return Boolean(
      (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
        window.navigator.standalone === true
    )
  })
  const heroRef = useRef(null)

  useEffect(() => {
    function handleBeforeInstallPrompt(event) {
      event.preventDefault()
      setInstallPrompt(event)
    }

    function handleAppInstalled() {
      setInstallPrompt(null)
      setIsInstalled(true)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    window.addEventListener('appinstalled', handleAppInstalled)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.removeEventListener('appinstalled', handleAppInstalled)
    }
  }, [])

  async function handleInstallClick() {
    if (!installPrompt) {
      return
    }
    installPrompt.prompt()
    const choice = await installPrompt.userChoice
    if (choice.outcome === 'accepted') {
      setInstallPrompt(null)
    }
  }

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
    } catch {
      // Ignore storage errors (for example, if storage is full or blocked)
    }
  }, [tasks])

  useEffect(() => {
    const heroEl = heroRef.current
    if (!heroEl || !window.matchMedia) {
      return
    }

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (reducedMotionQuery.matches) {
      heroEl.style.setProperty('--hero-scroll-y', '0px')
      heroEl.style.setProperty('--panel-scroll-y', '0px')
      heroEl.style.setProperty('--hero-mouse-x', '0px')
      heroEl.style.setProperty('--hero-mouse-y', '0px')
      return
    }

    function handleScroll() {
      const y = Math.min(window.scrollY || 0, 320)
      heroEl.style.setProperty('--hero-scroll-y', `${(y * 0.14).toFixed(1)}px`)
      heroEl.style.setProperty('--panel-scroll-y', `${(-y * 0.04).toFixed(1)}px`)
    }

    const isTouchOnly = window.matchMedia('(hover: none), (pointer: coarse)').matches

    function handlePointerMove(event) {
      if (isTouchOnly || event.pointerType !== 'mouse') {
        return
      }
      const rect = heroEl.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) {
        return
      }
      const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1
      const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1
      heroEl.style.setProperty('--hero-mouse-x', `${(-nx * 9).toFixed(1)}px`)
      heroEl.style.setProperty('--hero-mouse-y', `${(-ny * 5).toFixed(1)}px`)
    }

    function handlePointerLeave() {
      heroEl.style.setProperty('--hero-mouse-x', '0px')
      heroEl.style.setProperty('--hero-mouse-y', '0px')
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    heroEl.addEventListener('pointermove', handlePointerMove)
    heroEl.addEventListener('pointerleave', handlePointerLeave)

    return () => {
      window.removeEventListener('scroll', handleScroll)
      heroEl.removeEventListener('pointermove', handlePointerMove)
      heroEl.removeEventListener('pointerleave', handlePointerLeave)
    }
  }, [])

  function addTask(text, plantId = DEFAULT_PLANT_ID) {
    const newTask = {
      id: createId(),
      text: text,
      stage: 0,
      plant: getPlantById(plantId) ? plantId : DEFAULT_PLANT_ID,
    }
    setTasks((prevTasks) => [...prevTasks, newTask])

    // New tasks start at stage 0 (To do), so switch to All if current filter would hide it
    if (filter === 'growing' || filter === 'done') {
      setFilter('all')
    }
  }

  function editTask(id, newText, newPlantId) {
    setTasks((prevTasks) =>
      prevTasks.map((task) => {
        if (task.id !== id) {
          return task
        }
        const updated = { ...task, text: newText }
        if (typeof newPlantId === 'string' && getPlantById(newPlantId)) {
          updated.plant = newPlantId
        }
        return updated
      })
    )
  }

  function growTask(id) {
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === id ? { ...task, stage: (task.stage + 1) % 3 } : task
      )
    )
  }

  function deleteTask(id) {
    const index = tasks.findIndex((task) => task.id === id)
    if (index === -1) {
      return
    }
    const removedTask = tasks[index]

    setTasks((prevTasks) => prevTasks.filter((task) => task.id !== id))
    setLastDeleted({
      task: removedTask,
      index,
      token: Date.now() + Math.random(),
    })
  }

  function undoDelete() {
    if (!lastDeleted) {
      return
    }
    const { task, index } = lastDeleted
    setTasks((prevTasks) => {
      if (prevTasks.some((item) => item.id === task.id)) {
        return prevTasks
      }
      const next = [...prevTasks]
      const insertAt = Math.min(index, next.length)
      next.splice(insertAt, 0, task)
      return next
    })
    setLastDeleted(null)
  }

  function dismissUndo() {
    setLastDeleted(null)
  }

  // Derive counts and visible tasks directly from tasks + filter (no second state list)
  const counts = {
    all: tasks.length,
    todo: tasks.filter((task) => task.stage === 0).length,
    growing: tasks.filter((task) => task.stage === 1).length,
    done: tasks.filter((task) => task.stage === 2).length,
  }

  const visibleTasks =
    filter === 'all'
      ? tasks
      : tasks.filter((task) => task.stage === FILTER_STAGE[filter])

  return (
    <>
      <div className="app-bg" aria-hidden="true" />
      <div className="app-bg" aria-hidden="true">
        <img
          className="app-bg-img"
          src={`${import.meta.env.BASE_URL}images/background.jpg`}
          alt=""
        />
      </div>
      <div className="paper-grain" aria-hidden="true" />

      <div className="floating-leaves" aria-hidden="true">
        <svg className="drift-leaf leaf-1" viewBox="0 0 40 24" fill="none">
          <path
            d="M4 18C12 6 26 2 36 6C30 18 18 22 4 18Z"
            fill="#9CAF88"
          />
        </svg>
        <svg className="drift-leaf leaf-2" viewBox="0 0 36 22" fill="none">
          <path
            d="M3 16C11 4 24 2 33 7C27 17 15 20 3 16Z"
            stroke="#9CAF88"
            strokeWidth="1.6"
          />
        </svg>
        <svg className="drift-leaf leaf-3" viewBox="0 0 32 20" fill="none">
          <path
            d="M3 14C10 3 21 2 29 6C24 15 13 18 3 14Z"
            fill="#9CAF88"
          />
        </svg>
        <svg className="drift-leaf leaf-4" viewBox="0 0 42 24" fill="none">
          <path
            d="M4 18C13 5 28 2 38 7C32 18 18 22 4 18Z"
            stroke="#9CAF88"
            strokeWidth="1.5"
          />
        </svg>
        <svg className="drift-leaf leaf-5" viewBox="0 0 28 18" fill="none">
          <path
            d="M3 13C9 3 18 2 25 5C21 13 12 16 3 13Z"
            fill="#9CAF88"
          />
        </svg>
      </div>

      <main className="page">
        <header className="hero-header" ref={heroRef}>
          <div className="hero-image-wrap">
            {!heroFailed && (
              <img
                className="hero-image"
                src={`${import.meta.env.BASE_URL}images/hero.jpg`}
                alt="Sunlit greenhouse wooden table with potted olive tree, herbs, and terracotta pots"
                onError={() => setHeroFailed(true)}
              />
            )}
          </div>

          <div className="hero-panel">
            <svg
              className="leaf-accent hero-leaf"
              viewBox="0 0 64 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M4 18C18 14 34 10 58 6"
                stroke="#9CAF88"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
              <path
                d="M20 14C17 7 22 4 29 5C28 11 25 14 20 14Z"
                stroke="#9CAF88"
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
              <path
                d="M36 10C35 16 40 19 46 17C45 12 41 10 36 10Z"
                stroke="#9CAF88"
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
            </svg>

            <h1>Grow a Garden</h1>
            <p className="hero-tagline">
              A quiet space to plant your tasks and tend them until they bloom.
            </p>
          </div>
        </header>

        <TaskForm onAddTask={addTask} />

        <section className="garden-section" aria-label="Your garden">
          <div className="section-heading-row">
            <div className="section-title-group">
              <svg
                className="leaf-accent section-leaf"
                viewBox="0 0 28 28"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M6 23C10 15 16 9 23 5"
                  stroke="#9CAF88"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
                <path
                  d="M12 16C8 11 10 6 16 6C16 11 15 14 12 16Z"
                  stroke="#9CAF88"
                  strokeWidth="1.3"
                  strokeLinejoin="round"
                />
                <path
                  d="M15 16C20 14 23 16 22 21C17 21 15 19 15 16Z"
                  stroke="#9CAF88"
                  strokeWidth="1.3"
                  strokeLinejoin="round"
                />
              </svg>
              <h2 className="section-title">Your Garden</h2>
            </div>

            {tasks.length > 0 && (
              <p className="grown-count" aria-live="polite">
                {counts.done} of {counts.all} grown
              </p>
            )}
          </div>

          <FilterBar
            activeFilter={filter}
            counts={counts}
            onSelectFilter={setFilter}
          />

          <TaskList
            tasks={visibleTasks}
            activeFilter={filter}
            onEditTask={editTask}
            onGrowTask={growTask}
            onDeleteTask={deleteTask}
          />
        </section>

        {!isInstalled && (
          <footer className="install-footer" aria-label="Install app">
            {installPrompt && (
              <button
                type="button"
                className="btn btn-secondary install-btn"
                onClick={handleInstallClick}
              >
                Install app
              </button>
            )}
            <p className="install-hint">
              On iPhone: tap Share, then Add to Home Screen.
            </p>
          </footer>
        )}
      </main>

      <div className="undo-toast-region" aria-live="polite" aria-atomic="true">
        {lastDeleted && (
          <UndoToast
            key={lastDeleted.token}
            taskText={lastDeleted.task.text}
            onUndo={undoDelete}
            onDismiss={dismissUndo}
          />
        )}
      </div>
    </>
  )
}

export default App
