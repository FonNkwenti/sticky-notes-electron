import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeAll } from 'vitest';
import App from './App';

describe('App Component', () => {
  beforeAll(() => {
    // Mock window.ipcRenderer
    window.ipcRenderer = {
      loadContent: vi.fn().mockResolvedValue('Initial note content'),
      saveContent: vi.fn(),
    };
  });

  it('renders correctly and loads initial content', async () => {
    render(<App />);

    // Check if the textarea is rendered
    const textarea = screen.getByPlaceholderText('Type here...');
    expect(textarea).toBeInTheDocument();

    // Check if the initial content is loaded (async)
    await waitFor(() => {
      expect(textarea).toHaveValue('Initial note content');
    });
  });

  it('renders settings button', () => {
    render(<App />);
    const settingsBtn = screen.getByTitle('Settings');
    expect(settingsBtn).toBeInTheDocument();
  });
});
