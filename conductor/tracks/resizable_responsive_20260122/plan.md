# Plan: Resizable and Responsive Window

## Phase 1: Window Configuration & Persistence
- [x] Task: Update `electron/main.ts` to enable `resizable: true`.
- [x] Task: Implement window bounds (size/position) saving and restoration logic in `electron/main.ts`.
- [x] Task: Add debounce logic for saving bounds to avoid excessive writes.

## Phase 2: UI Responsiveness
- [x] Task: Verify native resize handles work on macOS with the current frameless setup. [User-Validated]
- [x] Task: If native handles are blocked by CSS (e.g., full-window drag region), adjust `src/index.css` to define non-draggable edges/corners. [5f58cdc]
- [x] Task: Check and adjust Settings panel positioning/scaling for small window sizes. [Analysis Complete]
- [~] Task: Conductor - User Manual Verification 'Resizable & Responsive' (Protocol in workflow.md)
