import { useState } from 'react'
import { PLANTS, STAGE_EMOJIS, getStageImageSrc } from '../plants.js'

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
      <legend className="plant-picker-legend">{legend}</legend>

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

              <span className="plant-option-name">{plant.name}</span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

export default PlantPicker
