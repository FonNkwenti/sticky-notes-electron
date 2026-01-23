# Spec: Global Shortcut and Always-on-Top

## Overview
Enhance the utility of the sticky notes by adding two core "always-available" features: an Always-on-Top window setting and a global keyboard shortcut to show/hide the application.

## Requirements

### 1. Always-on-Top
- The application window should be able to stay above all other windows.
- This behavior should be toggleable via a new setting in the UI.
- The state must be persisted (saved to the local note data or a separate settings file).

### 2. Global Shortcut
- Register a global keyboard shortcut with the operating system (default: `Command+Shift+S` on macOS, `Ctrl+Shift+S` on others).
- When the shortcut is pressed:
    - If the window is focused/visible, hide it.
    - If the window is hidden, show and focus it.
- This shortcut should work regardless of which application currently has focus.

## Technical Considerations
- **Electron `globalShortcut`:** Use the `globalShortcut` module in the Main process.
- **IPC Communication:** Use `ipcMain` and `ipcRenderer` to sync the Always-on-Top state between the UI and the native window.
- **Window Level:** Use `win.setAlwaysOnTop(true, 'floating')` for the best macOS experience.
