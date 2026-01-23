# Spec: Fonts Feature

## Overview
Allow users to customize the font used in the sticky note. This improves readability and personalization.

## Requirements

### 1. Font Selection
- Add a new "Fonts" section to the Settings panel.
- Provide a selection of 3 fonts:
    1.  **Inter** (Default/Sans-serif) - Standard system look.
    2.  **JetBrains Mono** - Monospaced, coding-friendly.
    3.  **Caveat** - Handwritten style (or similar "sticky note" style).
    *Self-correction: User asked for "3 most common fonts including JetBrains Mono". "Inter" and "Roboto" are common. "Caveat" is common for sticky notes. Let's go with Inter, JetBrains Mono, and Comic Sans MS (or a Google Font equivalent if we can load it, but local safe fonts are better for offline).
    *Refined Selection:*
    1. **System Sans** (Inter/Helvetica/Arial) - Default.
    2. **JetBrains Mono** (Must include webfont or check if available).
    3. **Georgia / Serif** - For a classic look.
    *Actually, let's stick to the request "JetBrains Mono" and "most common".*
    *Let's use:*
    1. **System UI** (Default)
    2. **JetBrains Mono** (We need to add this font file or import it)
    3. **Courier New** (Common Monospace fallback) or **Georgia**.
    *Let's try to bundle JetBrains Mono or use a CDN? Local-first app should bundle it.*

### 2. Implementation Details
- **Settings UI:** A dropdown or radio button group in the Settings panel.
- **Persistence:** Save the selected font in `settings.json`.
- **Application:** Apply the font-family to the main textarea.
- **Assets:** Download/Bundle 'JetBrains Mono' to ensure it works offline.

## Technical Considerations
- Load 'JetBrains Mono' via `@font-face` in `index.css`.
- Update `IpcRenderer` and `settings.json` schema to support `fontFamily`.
