// Single list of plants so adding a new plant only requires editing this file.
export const PLANTS = [
  {
    id: 'sunflower',
    name: 'Sunflower',
    images: [
      '/images/plants/sunflower-0.jpg',
      '/images/plants/sunflower-1.jpg',
      '/images/plants/sunflower-2.jpg',
    ],
  },
  {
    id: 'rose',
    name: 'Rose',
    images: [
      '/images/plants/rose-0.jpg',
      '/images/plants/rose-1.jpg',
      '/images/plants/rose-2.jpg',
    ],
  },
  {
    id: 'lemon',
    name: 'Lemon tree',
    images: [
      '/images/plants/lemon-0.jpg',
      '/images/plants/lemon-1.jpg',
      '/images/plants/lemon-2.jpg',
    ],
  },
]

export const DEFAULT_PLANT_ID = 'sunflower'

export const DEFAULT_STAGE_IMAGES = [
  '/images/stage-0.jpg',
  '/images/stage-1.jpg',
  '/images/stage-2.jpg',
]

export const STAGE_EMOJIS = ['🌱', '🌿', '🌳']

export function getPlantById(plantId) {
  if (!plantId) {
    return null
  }
  return PLANTS.find((plant) => plant.id === plantId) || null
}

// Pick the first image that has not failed: plant photo -> default stage photo -> null (emoji)
export function getStageImageSrc(plant, stageStep, failedSources) {
  const candidates = plant
    ? [plant.images[stageStep], DEFAULT_STAGE_IMAGES[stageStep]]
    : [DEFAULT_STAGE_IMAGES[stageStep]]

  return candidates.find((url) => !failedSources[url]) || null
}
