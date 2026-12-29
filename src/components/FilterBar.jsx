const FILTER_OPTIONS = [
  { id: 'all', label: 'All' },
  { id: 'todo', label: 'To do' },
  { id: 'growing', label: 'Growing' },
  { id: 'done', label: 'Done' },
]

function FilterBar({ activeFilter, counts, onSelectFilter }) {
  return (
    <div className="filter-bar" role="group" aria-label="Filter tasks by stage">
      {FILTER_OPTIONS.map((option) => {
        const isSelected = activeFilter === option.id
        const count = counts[option.id] ?? 0

        return (
          <button
            key={option.id}
            type="button"
            className={isSelected ? 'filter-btn is-active' : 'filter-btn'}
            aria-pressed={isSelected}
            onClick={() => onSelectFilter(option.id)}
          >
            {isSelected && (
              <span className="filter-indicator" aria-hidden="true">
                ●
              </span>
            )}
            <span className="filter-label">{option.label}</span>
            <span className="filter-count">{count}</span>
          </button>
        )
      })}
    </div>
  )
}

export default FilterBar
