import { useState } from 'react'
import { DEFAULT_PLANT_ID } from '../plants.js'
import PlantPicker from './PlantPicker.jsx'

function TaskForm({ onAddTask }) {
  const [text, setText] = useState('')
  const [selectedPlant, setSelectedPlant] = useState(DEFAULT_PLANT_ID)

  function handleSubmit(event) {
    event.preventDefault()
    const trimmed = text.trim()

    if (!trimmed) {
      return
    }

    onAddTask(trimmed, selectedPlant)
    setText('')
    // Keep selectedPlant unchanged so the user's last choice stays selected
  }

  return (
    <form className="plant-card" onSubmit={handleSubmit}>
      <svg
        className="plant-card-vine"
        viewBox="0 0 120 42"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M116 4C94 12 70 18 38 20C22 21 12 24 4 30"
          stroke="#9CAF88"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M84 14C78 6 84 2 92 4C90 10 87 13 84 14Z"
          stroke="#9CAF88"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <path
          d="M58 18C56 26 62 30 69 27C67 21 63 18 58 18Z"
          stroke="#9CAF88"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <path
          d="M32 21C27 14 31 9 38 10C37 16 35 19 32 21Z"
          stroke="#9CAF88"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </svg>

      <label className="plant-label" htmlFor="new-task-input">
        What will you plant today?
      </label>

      <div className="plant-row">
        <div className="plant-input-wrap">
          <svg
            className="plant-input-leaf"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M5 19C7 10 12 5 19 4C18 12 13 17 5 19Z"
              stroke="#9CAF88"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path
              d="M5 19C10 14 14 10 17 7"
              stroke="#9CAF88"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </svg>
          <input
            id="new-task-input"
            className="plant-input"
            type="text"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Write a task to plant…"
          />
        </div>
        <button
          type="submit"
          className="btn btn-primary"
          aria-label="Plant task"
        >
          Plant
        </button>
      </div>

      <PlantPicker
        name="new-task-plant"
        value={selectedPlant}
        onChange={setSelectedPlant}
      />

      <svg
        className="plant-card-sprig"
        viewBox="0 0 64 28"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M2 24C18 18 36 14 58 10"
          stroke="#9CAF88"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <path
          d="M18 18C14 11 19 6 26 8C25 14 22 17 18 18Z"
          stroke="#9CAF88"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M38 14C37 21 43 24 49 21C47 16 43 13 38 14Z"
          stroke="#9CAF88"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </svg>
    </form>
  )
}

export default TaskForm
