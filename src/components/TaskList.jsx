import TaskItem from './TaskItem.jsx'

function TaskList({ tasks, onEditTask, onGrowTask, onDeleteTask }) {
  if (tasks.length === 0) {
    return (
      <div className="empty-garden">
        <svg
          className="empty-illustration"
          viewBox="0 0 120 84"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M24 72H96"
            stroke="#9CAF88"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M60 72V22"
            stroke="#9CAF88"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M60 54C44 52 38 42 40 31C52 32 59 42 60 54Z"
            stroke="#9CAF88"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M60 46C74 44 82 35 80 24C68 25 61 34 60 46Z"
            stroke="#9CAF88"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M60 28C54 21 54 13 60 8C66 13 66 21 60 28Z"
            stroke="#9CAF88"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M46 58C40 59 35 63 32 68"
            stroke="#9CAF88"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <path
            d="M74 58C80 59 85 63 88 68"
            stroke="#9CAF88"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>

        <h3 className="empty-title">A quiet bed, waiting for its first seed</h3>
        <p className="empty-text">
          Add a task in the card above to plant something new in your garden.
        </p>
      </div>
    )
  }

  return (
    <ul className="task-grid" aria-label="Tasks in your garden">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onEditTask={onEditTask}
          onGrowTask={onGrowTask}
          onDeleteTask={onDeleteTask}
        />
      ))}
    </ul>
  )
}

export default TaskList
