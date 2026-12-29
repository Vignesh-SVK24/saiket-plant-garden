# Grow a Garden

An editorial botanical to-do app with subtle 3D depth, built with React, Vite, JavaScript, and plain CSS. Each task starts as a seedling and grows into a young plant and then a mature olive tree as you make progress.

## Features

- **Plant tasks:** Add tasks from the **What will you plant today?** card using the **Plant** button or `Enter`. Empty or spaces-only names are ignored.
- **Choose your plant:** Pick **Sunflower**, **Rose**, or **Lemon tree** via an accessible radio-card picker in the add form (defaults to Sunflower and remembers your last choice). Change a task's plant anytime while renaming — **Save** and **Cancel** apply to both name and plant.
- **Stage filters:** Filter tasks by **All**, **To do**, **Growing**, or **Done** with live counts and friendly empty messages per view. Adding a task hidden by the active filter switches back to **All**.
- **Photographic growth stages:** Each task shows a square photo for its plant and stage (falling back to `stage-0/1/2.jpg`, then 🌱 / 🌿 / 🌳 if a file is missing), with a stage label, plant name, and 3-step growth bar.
- **Replant completed tasks:** At stage 2 (`Done`), the button becomes **Replant** to return the task to stage 0 (`To do`).
- **Progress counter:** Displays an `x of y grown` count above the garden grid.
- **Rename in place:** Click **Rename** to edit directly inside the card (`Enter` saves, `Escape` cancels; empty names are blocked). Tilt pauses while renaming.
- **Delete with undo:** Cards softly fade out before deletion (immediately when `prefers-reduced-motion` is enabled). An **Undo** bar stays for 5 seconds (pausing on hover or focus) and restores the exact task, stage, plant, and position.
- **Installable app (PWA):** Includes a web manifest, botanical leaf icons (`192`, `512`, maskable `512`, `180` apple-touch-icon), and a hand-written service worker (`public/sw.js`, registered in production builds only) so built files, images, and the page shell work offline.
- **Saved in `localStorage`:** Tasks persist under `"gardenTodo.tasks"` and safely fall back to an empty list if saved data is missing or broken.
- **Tasteful 3D depth:**
  - Task cards tilt gently toward the mouse (up to `7°`) with lifted photo and title layers, a faint moving highlight, and a shifted shadow.
  - Growing or replanting plays one gentle 3D card flip to reveal the next plant photo.
  - New cards rise up from a slight backward lean.
  - The header photo drifts slightly slower than the text on scroll and mouse move with no edge gaps.
  - Small sage leaves drift slowly at different depths behind the content without blocking clicks.
- **Accessible & responsive:** Only `transform` and `opacity` are animated. Tilt turns off on touch screens and while renaming. `prefers-reduced-motion` disables tilt, flip, parallax, and drifting leaves while keeping Delete working. Visible keyboard focus, 2 columns on wide screens, 1 column below `700px`, and zero horizontal scroll at `360px`.

## Images

Stored in `public/images/` (**Images generated with Google Gemini (AI)**):
- `background.jpg` — fixed full-screen botanical wall background
- `hero.jpg` — header greenhouse scene
- `stage-0.jpg` — default / fallback stage 0 seedling (`To do`)
- `stage-1.jpg` — default / fallback stage 1 young plant (`Growing`)
- `stage-2.jpg` — default / fallback stage 2 olive tree (`Done`)

Optional per-plant photos go in `public/images/plants/`:
- `sunflower-0.jpg`, `sunflower-1.jpg`, `sunflower-2.jpg`
- `rose-0.jpg`, `rose-1.jpg`, `rose-2.jpg`
- `lemon-0.jpg`, `lemon-1.jpg`, `lemon-2.jpg`

While any plant photo is missing, the app automatically falls back to `stage-0/1/2.jpg`, and then to the emoji (`🌱`, `🌿`, `🌳`). To add a new plant later, edit `src/plants.js`.

## How to Run

1. Open a terminal inside `task-3-garden-todo`.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the dev server:
   ```bash
   npm run dev
   ```
4. Open the local URL printed in the terminal (usually `http://localhost:5173/`).
5. To build and preview the production bundle (required to test the service worker and PWA install):
   ```bash
   npm run build
   npm run preview
   ```

## Installing as an App

- **Chrome / Edge (desktop or Android):** When running the production build over HTTPS (or `localhost`), click the **Install app** button at the bottom of the page (or use the browser's install icon in the address bar).
- **iPhone / iPad (Safari):** Tap **Share**, then **Add to Home Screen**.

The service worker (`public/sw.js`) caches the app shell, built files, background image, stage images, and icons under a versioned cache (`garden-todo-v1`), using network-first for page loads so updates arrive smoothly while still opening offline.

## React Concepts & 3D CSS Used

- **Function components:** `App`, `TaskForm`, `TaskList`, and `TaskItem` split the UI into focused pieces.
- **`useState` (and lazy initialization):** Stores tasks (`App`), input text (`TaskForm`), and edit/flip/remove/fallback states (`TaskItem`). `useState(loadTasks)` reads `localStorage` only once on initial load.
- **`useEffect`:** Persists tasks to `localStorage`, attaches/cleans up header parallax and install-prompt listeners, manages the Undo toast timer with cleanup, resets card tilt when disabled, and clears pending animation timers on unmount.
- **`useRef`:** Holds direct references to DOM elements and timer IDs so mouse tilt and parallax update CSS variables without triggering React re-renders.
- **Custom hook (`src/hooks/useCardTilt.js`):** Packages the pointer-tracking and reset logic into a reusable `useCardTilt(enabled)` hook that returns `{ ref, tiltProps }`.
- **Props & immutable updates:** Passes data and handler functions down as props and updates task arrays with spread, `.map()`, and `.filter()` using unique `task.id` keys.
- **3D CSS properties:** `perspective` sets viewing depth, `transform-style: preserve-3d` keeps child layers in 3D space, `rotateX()` / `rotateY()` tilt and flip cards, `translateZ()` lifts the photo and title forward, `translate3d()` moves layers smoothly on the GPU, and `backface-visibility: hidden` keeps the flip clean.
