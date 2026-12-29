import { useState } from 'react'

function TaskForm({ onAddTask }) {
  const [text, setText] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    const trimmed = text.trim()

    if (!trimmed) {
      return
    }

    onAddTask(trimmed)
    setText('')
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
    </form>
  )
}

export default TaskForm
