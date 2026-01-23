import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, List, Settings, X } from 'lucide-react'

// Simple debounce utility
const useDebounce = (value: string, delay: number) => {
  const [debouncedValue, setDebouncedValue] = useState(value)
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay)
    return () => clearTimeout(handler)
  }, [value, delay])
  return debouncedValue
}

function App() {
  const [content, setContent] = useState<string>("")
  const [opacity, setOpacity] = useState(0.95)
  const [fontFamily, setFontFamily] = useState<string>("sans-serif")
  const [alwaysOnTop, setAlwaysOnTop] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [isHovered, setIsHovered] = useState(false)

  useEffect(() => {
    // Load initial content
    window.ipcRenderer.loadContent().then((data) => {
      if (data) setContent(data)
      else setContent("Welcome to your Sticky Note.\n\nType here...")
    })

    // Load settings
    window.ipcRenderer.getSettings().then((settings) => {
      if (settings) {
        if (typeof settings.alwaysOnTop === 'boolean') {
          setAlwaysOnTop(settings.alwaysOnTop)
        }
        if (settings.fontFamily) {
          setFontFamily(settings.fontFamily)
        }
      }
    })
  }, [])

  // In a real app, we'd save debouncedContent to disk via IPC
  const debouncedContent = useDebounce(content, 1000)

  useEffect(() => {
    if (debouncedContent) {
      window.ipcRenderer.saveContent(debouncedContent)
    }
  }, [debouncedContent])

  const handleAlwaysOnTopChange = (checked: boolean) => {
    setAlwaysOnTop(checked)
    window.ipcRenderer.setAlwaysOnTop(checked)
  }

  const handleFontChange = (font: string) => {
    setFontFamily(font)
    window.ipcRenderer.updateSettings({ fontFamily: font })
  }

  return (
    <div 
      className="app-container"
      style={{
        backgroundColor: `rgba(45, 45, 45, ${opacity})` // #2D2D2D base
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="drag-background" />

      {/* Header Controls (Top Right) */}
      <div className="header-controls no-drag">
        <button className="icon-btn" title="New Note">
          <Plus size={16} />
        </button>
        <button className="icon-btn" title="List Notes">
          <List size={16} />
        </button>
      </div>

      {/* Main Content Area */}
      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        className="main-area"
      >
        <textarea
          className="note-textarea no-drag"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          spellCheck={false}
          autoFocus
          placeholder="Type here..."
          style={{ fontFamily }}
        />
      </motion.div>
      
      {/* Footer Controls (Bottom Left) */}
      <div className="footer-controls no-drag">
         <button 
           className="icon-btn"
           onClick={() => setShowSettings(!showSettings)}
           title="Settings"
         >
          <Settings size={16} />
        </button>
      </div>

      {/* Settings Panel */}
      <AnimatePresence>
        {showSettings && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="settings-panel no-drag"
          >
            <div className="settings-header">
              <span className="settings-title">Settings</span>
              <button onClick={() => setShowSettings(false)} className="settings-close-btn">
                <X size={12} />
              </button>
            </div>
            
            <div className="settings-control-group">
               <label className="settings-label">Opacity</label>
               <input 
                 type="range" 
                 min="0.2" 
                 max="1" 
                 step="0.05"
                 value={opacity}
                 onChange={(e) => setOpacity(parseFloat(e.target.value))}
               />
            </div>

            <div className="settings-control-group">
               <label className="settings-label" htmlFor="font-select">Font</label>
               <select 
                 id="font-select"
                 className="settings-select"
                 value={fontFamily}
                 onChange={(e) => handleFontChange(e.target.value)}
                 style={{
                   width: '100%',
                   background: 'rgba(255, 255, 255, 0.1)',
                   border: 'none',
                   borderRadius: '4px',
                   color: 'white',
                   fontSize: '11px',
                   padding: '4px',
                   marginTop: '2px',
                   outline: 'none'
                 }}
               >
                 <option value="sans-serif">System UI</option>
                 <option value="JetBrains Mono">JetBrains Mono</option>
                 <option value="serif">Serif</option>
               </select>
            </div>

            <div className="settings-control-group">
               <label className="settings-label" style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', marginTop: '8px' }}>
                 <input 
                   type="checkbox"
                   checked={alwaysOnTop}
                   onChange={(e) => handleAlwaysOnTopChange(e.target.checked)}
                   aria-label="Always on Top"
                 />
                 Always on Top
               </label>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Status Bar */}
      <AnimatePresence>
        {isHovered && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="status-bar"
          >
            {content.length} chars
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default App
