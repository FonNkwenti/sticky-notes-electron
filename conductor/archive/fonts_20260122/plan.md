# Plan: Fonts Feature

## Phase 1: Infrastructure & Assets
- [x] Task: Add JetBrains Mono font files (woff2) to `src/assets/fonts` and configure `@font-face` in `index.css`. [User-Validated]
- [x] Task: Update `electron/main.ts` and `src/electron.d.ts` (if needed) to handle font settings persistence.

## Phase 2: Implementation
- [x] Task: Create a failing test for the Font Picker component (or Settings integration). [User-Validated]
- [x] Task: Implement `FontPicker` control in the Settings panel. [5420c98]
- [x] Task: Wire up the font selection to the Main textarea state. [5420c98]
- [x] Task: Ensure font selection is persisted and restored on reload. [5420c98]
- [x] Task: Conductor - User Manual Verification 'Fonts' (Protocol in workflow.md)
