# Tech Stack

## Core Technologies
- **Desktop Framework:** Electron 30 - Provides the cross-platform shell and native system integration (window management, file system access, global shortcuts).
- **Frontend Framework:** React 18 - Manages the UI component tree and state.
- **Build Tool:** Vite 5 - Provides a fast development server and optimized production builds for both the renderer and main processes.
- **Language:** TypeScript - Used throughout for type safety and improved developer experience.

## UI and Styling
- **Styling:** CSS3 (Standard CSS) - Used for layout and appearance, with a focus on transparency and borderless window styling.
- **Animation:** Framer Motion 12 - Handles fluid UI transitions, settings panel animations, and status bar visibility.
- **Icons:** Lucide React 0.562 - Provides the minimalistic icon set for UI controls.

## Persistence and Communication
- **Inter-Process Communication (IPC):** Electron `ipcMain` and `ipcRenderer` - Facilitates secure communication between the React UI and the Node.js backend.
- **Data Storage:** Node.js `fs` module - Persists note content directly to the local file system in a user-specific data directory.
