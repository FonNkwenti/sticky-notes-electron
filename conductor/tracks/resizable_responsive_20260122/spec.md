# Spec: Resizable and Responsive Window

## Overview
Enable users to resize the sticky note window to their preferred dimensions. The application layout must adapt responsively to ensure usability at various sizes.

## Requirements

### 1. Window Resizing
- **Enable Resizing:** Allow the Electron window to be resized by dragging the edges/corners.
- **Constraints:**
    - Minimum Width: 200px
    - Minimum Height: 150px
    - Maximum: Unbounded (up to screen size)
- **Drag Handles:** Ensure the window resize handles are accessible despite the custom frameless design.

### 2. Responsiveness
- **Layout:** The main textarea should fill the available space.
- **Controls:** Header and footer controls should remain accessible and correctly positioned relative to the window edges.
- **Settings Panel:** Ensure the settings panel stays within view or adapts if the window is very small (e.g., scale down or position smartly).

### 3. State Persistence
- **Save State:** Persist the window's width, height, x, and y coordinates to `settings.json`.
- **Restore State:** Apply the saved dimensions and position when the application is launched.

## Technical Considerations
- **Electron `resizable`:** Set `resizable: true` in `BrowserWindow`.
- **Frameless Window Issues:** On some platforms, frameless windows lose native resize handles. We may need to use CSS-based resize handles (`-webkit-app-region: drag` vs `no-drag`) or ensure the `transparent` frame allows native resizing (usually works on macOS, tricky on Windows).
    - *Note:* macOS `titleBarStyle: 'hidden'` usually preserves resize handles.
- **Event Listeners:** Listen for `resize` and `move` events in the Main process to save state (debounced).
