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
      <label className="plant-label" htmlFor="new-task-input">
        What will you plant today?
      </label>

      <div className="plant-row">
        <input
          id="new-task-input"
          className="plant-input"
          type="text"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Write a task to plant…"
        />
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
    </form>
  )
}

export default TaskForm
