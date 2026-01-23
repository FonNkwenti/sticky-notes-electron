# Sticky Notes

A focused, minimalist sticky note application for your desktop. Designed to help you stay organized without the clutter.

## Features

- **Minimalist Design**: Clean, distraction-free interface.
- **Dark Mode**: Built with a sleek dark theme by default.
- **Typography**: Uses JetBrains Mono for a developer-friendly aesthetic.
- **Always on Top**: Keeps your notes visible (configurable).
- **Draggable**: Move the window anywhere on your screen.

## Tech Stack

- **Electron**: Cross-platform desktop application framework.
- **React**: UI library for building the interface.
- **TypeScript**: Typed JavaScript for better developer experience.
- **Vite**: Fast build tool and development server.

## Getting Started

1.  **Install Dependencies**
    ```bash
    npm install
    ```

2.  **Run in Development Mode**
    ```bash
    npm run dev
    ```

3.  **Build for Production**
    ```bash
    npm run build
    ```

## Development

The project structure is organized as follows:

- `electron/`: Main process code.
- `src/`: Renderer process (React) code.
- `dist/`: Output directory for production builds.
