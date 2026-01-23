# Plan: Global Shortcut and Always-on-Top

## Phase 1: Test Infrastructure
- [x] Task: Install `vitest` and `@testing-library/react` and configure them in `vite.config.ts`. [2c98b21]
- [x] Task: Create a basic "smoke test" for the React App component. [80425a3]
- [x] Task: Setup a testing pattern for Electron Main process logic using mocks. [56c78af]

## Phase 2: Always-on-Top Functionality [checkpoint: e6ef7d2]
- [x] Task: Write failing test for `set-always-on-top` IPC handler logic in the main process. [1d0984d]
- [x] Task: Implement `set-always-on-top` handler in `electron/main.ts`. [fca3717]
- [x] Task: Write failing test for the UI toggle in `src/App.tsx`. [f727fc2]
- [x] Task: Implement Always-on-Top toggle in the Settings panel. [8e9466b]
- [x] Task: Ensure the Always-on-Top state is persisted to the local file. [3ca59d7]
- [x] Task: Conductor - User Manual Verification 'Always-on-Top' (Protocol in workflow.md)

## Phase 3: Global Shortcut Toggle [checkpoint: 6ce3090]
- [x] Task: Write failing test for global shortcut registration and window toggling logic. [c420097]
- [x] Task: Implement `globalShortcut` registration in `electron/main.ts`. [c420097]
- [x] Task: Implement the window show/hide toggle logic in the Main process. [c420097]
- [x] Task: Conductor - User Manual Verification 'Global Shortcut' (Protocol in workflow.md)
