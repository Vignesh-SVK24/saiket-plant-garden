import { useState } from 'react'
import { PLANTS, STAGE_EMOJIS, getStageImageSrc } from '../plants.js'

function LeafMark() {
  return (
    <svg
      className="plant-option-leaf"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3 13C4 6 8 3 13 3C12 9 9 12 3 13Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path
        d="M3 13C6.5 9.5 9 7 11 5"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
    </svg>
  )
}

function PlantPicker({
  name,
  value,
  onChange,
  legend = 'Choose your plant',
  compact = false,
}) {
  const [failedSources, setFailedSources] = useState({})

  function handleImageError(src) {
    if (!src) {
      return
    }
    setFailedSources((prev) => (prev[src] ? prev : { ...prev, [src]: true }))
  }

  return (
    <fieldset className={compact ? 'plant-picker is-compact' : 'plant-picker'}>
      <legend className="plant-picker-legend">
        <LeafMark />
        <span>{legend}</span>
      </legend>

      <div className="plant-picker-grid">
        {PLANTS.map((plant) => {
          const isSelected = value === plant.id
          const thumbSrc = getStageImageSrc(plant, 2, failedSources)

          return (
            <label
              key={plant.id}
              className={
                isSelected ? 'plant-option is-selected' : 'plant-option'
              }
            >
              <input
                type="radio"
                className="sr-only plant-radio"
                name={name}
                value={plant.id}
                checked={isSelected}
                onChange={() => onChange(plant.id)}
              />

              <span className="plant-option-thumb" aria-hidden="true">
                {thumbSrc ? (
                  <img
                    src={thumbSrc}
                    alt=""
                    onError={() => handleImageError(thumbSrc)}
                  />
                ) : (
                  <span className="plant-option-emoji">{STAGE_EMOJIS[2]}</span>
                )}
                {isSelected && (
                  <span className="plant-option-tick" aria-hidden="true">
                    ✓
                  </span>
                )}
              </span>

              <span className="plant-option-name">
                <LeafMark />
                <span>{plant.name}</span>
              </span>
            </label>
          )
        })}

        <div
          className="plant-option is-coming-soon"
          aria-disabled="true"
        >
          <span className="plant-option-thumb is-soon-thumb" aria-hidden="true">
            <svg
              className="soon-leaf-svg"
              viewBox="0 0 48 48"
              fill="none"
            >
              <path
                d="M24 38V17"
                stroke="#9CAF88"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <path
                d="M24 28C16 27 12 22 13 15C20 16 23 21 24 28Z"
                stroke="#9CAF88"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path
                d="M24 24C31 23 35 18 35 11C28 12 25 17 24 24Z"
                stroke="#9CAF88"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path
                d="M15 38H33"
                stroke="#9CAF88"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeDasharray="2 3"
              />
            </svg>
          </span>
          <span className="plant-option-name">More coming soon</span>
        </div>
      </div>
    </fieldset>
  )
}

export default PlantPicker
