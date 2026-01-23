import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeAll } from 'vitest';
import App from './App';

describe('App Component', () => {
  beforeAll(() => {
    // Mock window.ipcRenderer
    window.ipcRenderer = {
      loadContent: vi.fn().mockResolvedValue('Initial note content'),
      saveContent: vi.fn(),
      setAlwaysOnTop: vi.fn(),
      getSettings: vi.fn().mockResolvedValue({}),
      updateSettings: vi.fn(),
    } as any;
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

  it('toggles Always on Top', () => {
    render(<App />);
    const settingsBtn = screen.getByTitle('Settings');
    fireEvent.click(settingsBtn);

    const toggle = screen.getByLabelText('Always on Top');
    expect(toggle).toBeInTheDocument();
    expect(toggle).not.toBeChecked();

    fireEvent.click(toggle);
    expect(toggle).toBeChecked();
    expect(window.ipcRenderer.setAlwaysOnTop).toHaveBeenCalledWith(true);

    fireEvent.click(toggle);
    expect(toggle).not.toBeChecked();
    expect(window.ipcRenderer.setAlwaysOnTop).toHaveBeenCalledWith(false);
  });

  it('loads initial Always on Top state', async () => {
    (window.ipcRenderer.getSettings as any) = vi.fn().mockResolvedValue({ alwaysOnTop: true });
    
    render(<App />);
    const settingsBtn = screen.getByTitle('Settings');
    fireEvent.click(settingsBtn);

    const toggle = screen.getByLabelText('Always on Top');
    await waitFor(() => {
      expect(toggle).toBeChecked();
    });
  });

  it('changes font family', async () => {
    render(<App />);
    const settingsBtn = screen.getByTitle('Settings');
    fireEvent.click(settingsBtn);

    const fontSelect = screen.getByLabelText('Font');
    expect(fontSelect).toBeInTheDocument();

    fireEvent.change(fontSelect, { target: { value: 'JetBrains Mono' } });
    
    // Expect updateSettings to be called
    expect(window.ipcRenderer.updateSettings).toHaveBeenCalledWith(expect.objectContaining({ fontFamily: 'JetBrains Mono' }));
  });
});
