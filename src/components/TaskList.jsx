import TaskItem from './TaskItem.jsx'

const EMPTY_MESSAGES = {
  all: {
    title: 'A quiet bed, waiting for its first seed',
    text: 'Add a task in the card above to plant something new in your garden.',
  },
  todo: {
    title: 'No seeds waiting to sprout',
    text: 'Every task has started growing — plant a new one above or check another view.',
  },
  growing: {
    title: 'Nothing mid-bloom right now',
    text: 'Press Grow on a To do task to move it into this bed.',
  },
  done: {
    title: 'No olive trees fully grown yet',
    text: 'Keep tending your Growing tasks until they reach Done.',
  },
}

function TaskList({ tasks, activeFilter, onEditTask, onGrowTask, onDeleteTask }) {
  if (tasks.length === 0) {
    const empty = EMPTY_MESSAGES[activeFilter] || EMPTY_MESSAGES.all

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

        <h3 className="empty-title">{empty.title}</h3>
        <p className="empty-text">{empty.text}</p>
      </div>
    )
  }

  return (
    <ul className="task-grid" aria-label="Tasks in your garden">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          activeFilter={activeFilter}
          onEditTask={onEditTask}
          onGrowTask={onGrowTask}
          onDeleteTask={onDeleteTask}
        />
      ))}
    </ul>
  )
}

export default TaskList
