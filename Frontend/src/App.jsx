import { useEffect, useRef, useState } from 'react'
import './App.css'

const MODEL_CATALOG = {
  OCR: {
    label: 'OCR',
    description: 'Pull text from an image and turn it into something you can read and copy.',
    models: ['EasyOCR'],
    accent: '#ff8a3d',
    accentSoft: 'rgba(255, 138, 61, 0.14)',
  },
  Upscale: {
    label: 'Upscale',
    description: 'Make your image larger and sharper while keeping the details clean.',
    models: ['Real-ESRGAN x4', 'ESRGAN x2', 'SwinIR'],
    accent: '#4aa7ff',
    accentSoft: 'rgba(74, 167, 255, 0.14)',
  },
  Generate: {
    label: 'Generate',
    description: 'Turn an idea into a fresh image with the selected model.',
    models: ['Stable Diffusion XL', 'FLUX.1 Dev', 'Kandinsky 3'],
    accent: '#a06bff',
    accentSoft: 'rgba(160, 107, 255, 0.14)',
  },
  'Remove BG': {
    label: 'Remove BG',
    description: 'Separate the main subject and clear away the background.',
    models: ['U2-Net', 'RMBG-1.4', 'BiRefNet'],
    accent: '#35c48d',
    accentSoft: 'rgba(53, 196, 141, 0.14)',
  },
  LLM: {
    label: 'LLM',
    description: 'Send a prompt to a language model.',
    models: ['GPT-4o mini', 'Llama 3.1', 'Qwen 2.5'],
    accent: '#ff6fae',
    accentSoft: 'rgba(255, 111, 174, 0.14)',
  },
}

const MODEL_TYPES = Object.keys(MODEL_CATALOG)

const API_BASE = 'https://danya.ladin.me'

function buildInitialModels() {
  const result = {}
  for (const type of MODEL_TYPES) {
    result[type] = MODEL_CATALOG[type].models[0]
  }
  return result
}

function formatTime(date) {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function uid() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function IconImage() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <circle cx="8.5" cy="9" r="1.2" fill="currentColor" stroke="none" />
      <path d="m6 17 4.2-4.2a1 1 0 0 1 1.4 0L14 15l1.3-1.3a1 1 0 0 1 1.4 0L19 16" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function IconSend() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M4 4.5 20.5 12 4 19.5l2.2-6.5L13 12l-6.8-1L4 4.5Z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function IconClose() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
    </svg>
  )
}

function IconMenu() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
    </svg>
  )
}

function IconSignUp() {
  return (
    <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M15.5 19.5v-1a3.5 3.5 0 0 0-3.5-3.5H7A3.5 3.5 0 0 0 3.5 18.5v1" strokeLinecap="round" />
      <circle cx="9.5" cy="8" r="3.25" />
      <path d="M18 8v5M15.5 10.5h5" strokeLinecap="round" />
    </svg>
  )
}

function IconSignIn() {
  return (
    <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M14 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 16l4-4-4-4M14 12H4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function TypeIcon({ type }) {
  const common = { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, 'aria-hidden': true }
  if (type === 'OCR') {
    return (
      <svg {...common}>
        <path d="M7 3H5a2 2 0 0 0-2 2v2M17 3h2a2 2 0 0 1 2 2v2M7 21H5a2 2 0 0 1-2-2v-2M17 21h2a2 2 0 0 0 2-2v-2" strokeLinecap="round" />
        <path d="M8 9h8M8 13h5" strokeLinecap="round" />
      </svg>
    )
  }
  if (type === 'Upscale') {
    return (
      <svg {...common}>
        <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  }
  if (type === 'Generate') {
    return (
      <svg {...common}>
        <path d="m12 3 1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3Z" strokeLinejoin="round" />
        <path d="m18.2 15 .8 2.1 2.1.7-2.1.8-.8 2.1-.7-2.1-2.1-.8 2.1-.7.7-2.1Z" strokeLinejoin="round" />
      </svg>
    )
  }
  if (type === 'Remove BG') {
    return (
      <svg {...common}>
        <circle cx="7" cy="7" r="2.5" />
        <circle cx="7" cy="17" r="2.5" />
        <path d="M9.2 8.2 20 17M9.2 15.8 20 7" strokeLinecap="round" />
      </svg>
    )
  }
  // LLM
  return (
    <svg {...common}>
      <path d="M12 3.5v1.5" strokeLinecap="round" />
      <circle cx="12" cy="3" r="0.8" fill="currentColor" stroke="none" />
      <rect x="5" y="6" width="14" height="11" rx="3" />
      <circle cx="9" cy="11" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="15" cy="11" r="1.2" fill="currentColor" stroke="none" />
      <path d="M9.5 15h5" strokeLinecap="round" />
      <path d="M8 17v1.5M16 17v1.5" strokeLinecap="round" />
    </svg>
  )
}

function SunIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <defs>
        <radialGradient id="sunCore" cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#FFF7A8" />
          <stop offset="100%" stopColor="#FFB02E" />
        </radialGradient>
      </defs>
      <circle cx="12" cy="12" r="4.5" fill="url(#sunCore)" />
      <g stroke="#FF9A1F" strokeWidth="1.6" strokeLinecap="round">
        <path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.55 1.55M17.55 17.55l1.55 1.55M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.55-1.55M17.55 6.45l1.55-1.55" />
      </g>
    </svg>
  )
}

function MoonIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <defs>
        <linearGradient id="moonFill" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF3A6" />
          <stop offset="100%" stopColor="#8EC5FF" />
        </linearGradient>
      </defs>
      <path
        d="M14.5 3a8.5 8.5 0 1 0 6.4 11.2A7.3 7.3 0 0 1 14.5 3Z"
        fill="url(#moonFill)"
        stroke="#8AB7FF"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <circle cx="9.2" cy="14.2" r="0.8" fill="#B7D7FF" />
      <circle cx="11.2" cy="16.2" r="0.5" fill="#B7D7FF" />
    </svg>
  )
}

export default function App() {
  const [theme, setTheme] = useState('light')
  const [activeType, setActiveType] = useState('OCR')
  const [panelOpen, setPanelOpen] = useState(() => typeof window === 'undefined' || window.innerWidth > 860)
  const [selectedModels, setSelectedModels] = useState(buildInitialModels)
  const [selectedFile, setSelectedFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [prompt, setPrompt] = useState('')
  const [messages, setMessages] = useState([])
  const [authNotice, setAuthNotice] = useState('')
  const [sendError, setSendError] = useState('')
  const [lightbox, setLightbox] = useState(null)
  const [copiedResponseId, setCopiedResponseId] = useState('')
  const [copiedPromptId, setCopiedPromptId] = useState('')
  const fileInputRef = useRef(null)
  const chatEndRef = useRef(null)
  const previewUrlRef = useRef('')

  const activeConfig = MODEL_CATALOG[activeType]
  const activeModel = selectedModels[activeType]

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
    }
  }, [])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages])

  useEffect(() => {
    if (!authNotice) return
    const t = setTimeout(() => setAuthNotice(''), 2600)
    return () => clearTimeout(t)
  }, [authNotice])

  useEffect(() => {
    if (!lightbox) return
    function onKeyDown(e) {
      if (e.key === 'Escape') setLightbox(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [lightbox])

  function handleTypeClick(type) {
    setActiveType(type)
    setPanelOpen(true)
    setSendError('')
  }

  function handleThemeToggle() {
    setTheme((t) => (t === 'light' ? 'dark' : 'light'))
  }

  function handleModelChange(value) {
    setSelectedModels((prev) => ({ ...prev, [activeType]: value }))
  }

  function handleFilePick(event) {
    const file = event.target.files?.[0]
    if (!file) return
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
    const url = URL.createObjectURL(file)
    previewUrlRef.current = url
    setSelectedFile(file)
    setPreviewUrl(url)
    setSendError('')
  }

  function openFilePicker() {
    fileInputRef.current?.click()
  }

  async function handleCopy(text, id, kind) {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(String(text))
      } else {
        const textarea = document.createElement('textarea')
        textarea.value = String(text)
        textarea.style.position = 'fixed'
        textarea.style.opacity = '0'
        document.body.appendChild(textarea)
        textarea.select()
        document.execCommand('copy')
        document.body.removeChild(textarea)
      }
      if (kind === 'prompt') {
        setCopiedPromptId(id)
        setTimeout(() => setCopiedPromptId(''), 1600)
      } else {
        setCopiedResponseId(id)
        setTimeout(() => setCopiedResponseId(''), 1600)
      }
    } catch {
      setAuthNotice(`Could not copy the ${kind}.`)
    }
  }

  async function handleAuth(action) {
    const endpoint = action === 'Sign up' ? '/auth/register' : '/auth/login'
    try {
      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      })
      if (!res.ok) {
        setAuthNotice(`${action} request failed (${res.status}).`)
        return
      }
      setAuthNotice(`${action} request sent successfully.`)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Network error'
      setAuthNotice(`${action} error: ${msg}`)
    }
  }

  async function handleAccept() {
    const isLLM = activeType === 'LLM'
    const trimmedPrompt = prompt.trim()

    if (isLLM) {
      if (!trimmedPrompt && !selectedFile) {
        setSendError('Please enter a prompt before sending.')
        return
      }
    } else if (!selectedFile) {
      setSendError('Please select an image before sending.')
      return
    }

    setSendError('')
    const messageId = uid()
    const fileToSend = selectedFile
    const snapshotUrl = previewUrl
    const entry = {
      id: messageId,
      type: activeType,
      model: activeModel,
      prompt: isLLM ? trimmedPrompt : '',
      fileName: fileToSend ? fileToSend.name : '',
      imageUrl: snapshotUrl || '',
      createdAt: new Date(),
      status: 'pending',
      response: null,
    }

    setMessages((prev) => [...prev, entry])

    // Detach current inputs so the chat keeps its own snapshot.
    // Clear the ref WITHOUT revoking: the object URL is now owned by the chat message.
    previewUrlRef.current = ''
    setSelectedFile(null)
    setPreviewUrl('')
    if (fileInputRef.current) fileInputRef.current.value = ''
    if (isLLM) setPrompt('')

    const formData = new FormData()
    if (fileToSend) formData.append('image', fileToSend)
    formData.append('model_type', activeType)
    formData.append('model', activeModel)
    if (entry.prompt) formData.append('prompt', entry.prompt)

    const endpoints = {
      OCR: '/api/v1/ocr',
      Upscale: '/api/v1/upscale',
      Generate: '/api/v1/generate',
      'Remove BG': '/api/v1/removebg',
      LLM: '/api/v1/llm',
    }
    const endpoint = endpoints[activeType] || '/api/v1/ocr'

    try {
      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        body: formData,
      })

      const contentType = res.headers.get('content-type') || ''

      if (!res.ok) {
        let detail = `Request failed with status ${res.status}.`
        try {
          if (contentType.includes('application/json')) {
            const data = await res.json()
            detail = data.error || data.message || data.detail || detail
          } else {
            const text = await res.text()
            if (text) detail = text.slice(0, 500)
          }
        } catch {
          // ignore parse errors
        }
        setMessages((prev) =>
          prev.map((m) =>
            m.id === messageId
              ? { ...m, status: 'error', response: { kind: 'error', value: detail } }
              : m,
          ),
        )
        return
      }

      if (contentType.includes('application/json')) {
        const data = await res.json()
        if (data.image) {
          const imgSrc = data.image.startsWith('data:')
            ? data.image
            : `data:image/png;base64,${data.image}`
          setMessages((prev) =>
            prev.map((m) =>
              m.id === messageId
                ? { ...m, status: 'done', response: { kind: 'image', value: imgSrc, meta: data.text || data.result || '' } }
                : m,
            ),
          )
        } else {
          const text = data.text || data.result || data.message || JSON.stringify(data, null, 2)
          setMessages((prev) =>
            prev.map((m) =>
              m.id === messageId
                ? { ...m, status: 'done', response: { kind: 'text', value: String(text) } }
                : m,
            ),
          )
        }
      } else if (contentType.startsWith('image/')) {
        const blob = await res.blob()
        const url = URL.createObjectURL(blob)
        setMessages((prev) =>
          prev.map((m) =>
            m.id === messageId
              ? { ...m, status: 'done', response: { kind: 'image', value: url } }
              : m,
          ),
        )
      } else {
        const text = await res.text()
        setMessages((prev) =>
          prev.map((m) =>
            m.id === messageId
              ? { ...m, status: 'done', response: { kind: 'text', value: text || 'Done. No content returned.' } }
              : m,
          ),
        )
      }
    } catch (err) {
      const detail =
        err instanceof Error && err.message
          ? `Could not reach the server: ${err.message}`
          : 'Could not reach the server.'
      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId
            ? { ...m, status: 'error', response: { kind: 'error', value: detail } }
            : m,
        ),
      )
    }
  }

  return (
    <div className="app">
      <div className="ambient ambient-a" aria-hidden="true" />
      <div className="ambient ambient-b" aria-hidden="true" />
      <div className="ambient ambient-c" aria-hidden="true" />

      <header className="header">
        <div className="header-left">
          <div className="brand" aria-label="Model Workspace home">
            <span className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
                <path d="M12 2.5 13.8 7l4.7 1.3-4.2 2.6 1 4.8L12 12.9 8.7 15.7l1-4.8-4.2-2.6L10.2 7 12 2.5Z" fill="#FFF7D6"/>
                <path d="M18.2 14.2l.8 2.1 2.2.6-2 .9-.7 2.2-.8-2.2-2.1-.9 2.2-.6.4-2.1Z" fill="#FFD3F0"/>
              </svg>
            </span>
            <div className="brand-name">
              <span className="brand-title">Band Resources</span>
            </div>
          </div>

          <nav className="type-nav" aria-label="Model types">
            {MODEL_TYPES.map((type) => {
              const cfg = MODEL_CATALOG[type]
              const isActive = activeType === type
              return (
                <button
                  key={type}
                  type="button"
                  className={`type-btn ${isActive ? 'active' : ''}`}
                  onClick={() => handleTypeClick(type)}
                  aria-pressed={isActive}
                  aria-label={`Select ${type} model type`}
                  style={{ '--type-accent': cfg.accent, '--type-accent-soft': cfg.accentSoft }}
                >
                  <span className="type-btn-icon-wrap" aria-hidden="true">
                    <TypeIcon type={type} />
                  </span>
                  {cfg.label}
                </button>
              )
            })}
          </nav>
        </div>

        <div className="header-right">
          <button
            type="button"
            className={`theme-slider ${theme === 'dark' ? 'is-dark' : 'is-light'}`}
            onClick={handleThemeToggle}
            role="switch"
            aria-checked={theme === 'dark'}
            aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
            title={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
          >
            <span className="theme-slider-track">
              <span className="theme-slider-glow" />
              <span className="theme-slider-thumb">
                {theme === 'light' ? <SunIcon /> : <MoonIcon />}
              </span>
            </span>
          </button>

          <div className="auth-actions">
            <button type="button" className="btn btn-ghost" onClick={() => handleAuth('Sign up')}>
              <IconSignUp />
              <span>Sign up</span>
            </button>
            <button type="button" className="btn btn-primary" onClick={() => handleAuth('Sign in')}>
              <IconSignIn />
              <span>Sign in</span>
            </button>
          </div>
        </div>
      </header>

      {authNotice && (
        <div className="notice-bar" role="status" aria-live="polite">
          <span className="notice-dot" aria-hidden="true" />
          {authNotice}
        </div>
      )}

      <div className="workspace">
        {panelOpen && (
          <button
            type="button"
            className="panel-overlay"
            onClick={() => setPanelOpen(false)}
            aria-label="Close properties panel"
          />
        )}
        <aside className={`panel ${panelOpen ? 'open' : 'closed'}`} aria-label="Model settings panel">
          <div className="panel-inner">
            <div className="panel-header">
              <div className="panel-header-top">
                <p className="panel-eyebrow">
                  <span className="eyebrow-spark" aria-hidden="true" />
                  Properties
                </p>
                <button
                  type="button"
                  className="icon-btn panel-close-mobile"
                  onClick={() => setPanelOpen(false)}
                  aria-label="Close properties panel"
                >
                  <IconClose />
                </button>
              </div>
              <div className="panel-title-row">
                <span className="panel-type-orb" style={{ background: activeConfig.accent }} aria-hidden="true" />
                <h2 className="panel-title">{activeConfig.label}</h2>
              </div>
            </div>

            <div className="panel-section">
              <label className="field-label" htmlFor="model-select">
                Model
              </label>
              <div className="select-wrap">
                <select
                  id="model-select"
                  className="field-select"
                  value={activeModel}
                  onChange={(e) => handleModelChange(e.target.value)}
                >
                  {activeConfig.models.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
                <span className="select-caret" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </div>

            </div>

            {activeType === 'LLM' && (
              <div className="panel-section">
                <label className="field-label" htmlFor="prompt-input">
                  Prompt
                </label>
                <textarea
                  id="prompt-input"
                  className="field-input field-textarea"
                  rows={5}
                  placeholder="Write your prompt..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                />
              </div>
            )}

            <div className="panel-section panel-section-upload">
              <p className="section-label">Image</p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="file-input-hidden"
                onChange={handleFilePick}
                aria-label="Select an image file"
              />
              <button type="button" className="btn btn-outline btn-block" onClick={openFilePicker}>
                <IconImage />
                <span>Select</span>
              </button>

              <div className="file-preview" aria-live="polite">
                {previewUrl ? (
                  <div className="file-preview-card">
                    <img src={previewUrl} alt="Selected preview" className="file-preview-thumb" />
                    <div className="file-preview-meta">
                      <span className="file-preview-name" title={selectedFile?.name}>
                        {selectedFile?.name}
                      </span>
                      <span className="file-preview-size">
                        {selectedFile ? `${(selectedFile.size / 1024).toFixed(1)} KB` : ''}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="file-preview-empty">
                    <span className="file-preview-empty-icon" aria-hidden="true">
                      <IconImage />
                    </span>
                    <span>No image selected.</span>
                  </div>
                )}
              </div>

              {sendError && <p className="field-error" role="alert">{sendError}</p>}

              <button type="button" className="btn btn-accept btn-block" onClick={handleAccept}>
                <IconSend />
                <span>Accept</span>
              </button>

            </div>


          </div>
        </aside>

        <main className="main">
          <div className="chat" aria-label="Request and response chat" aria-live="polite">
            <div className="chat-toolbar">
              <button
                type="button"
                className="icon-btn panel-toggle"
                onClick={() => setPanelOpen((v) => !v)}
                aria-label={panelOpen ? 'Hide settings panel' : 'Show settings panel'}
                aria-expanded={panelOpen}
              >
                <IconMenu />
              </button>
            </div>
            {messages.length === 0 ? (
              <div className="chat-empty">
                <div className="chat-empty-art" aria-hidden="true">
                  <span className="empty-blob empty-blob-a" />
                  <span className="empty-blob empty-blob-b" />
                  <span className="empty-blob empty-blob-c" />
                  <div className="chat-empty-icon">
                    <svg viewBox="0 0 24 24" width="30" height="30" fill="none">
                      <path d="M7 8.5h7M7 12h4" stroke="#FF8A5B" strokeWidth="1.8" strokeLinecap="round"/>
                      <path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h8A2.5 2.5 0 0 1 17 6.5v5A2.5 2.5 0 0 1 14.5 14H8l-3 3v-3.2A2.5 2.5 0 0 1 4 11.5v-5Z" stroke="#7C8CFF" strokeWidth="1.7" strokeLinejoin="round"/>
                      <path d="m17.2 14.2.9 2.3 2.4.7-2.2 1-.8 2.4-.8-2.4-2.3-1 2.4-.7.4-2.3Z" fill="#FFCA6A"/>
                    </svg>
                  </div>
                </div>
                <h2 className="chat-empty-title">No chat yet.</h2>
              </div>
            ) : (
              <div className="chat-list">
                {messages.map((msg) => {
                  const msgAccent = MODEL_CATALOG[msg.type]?.accent || '#ff8a5b'
                  return (
                    <article className="message-block" key={msg.id}>
                      <div className="message-time-center">{formatTime(msg.createdAt)}</div>

                      <div className="message-row message-row-user">
                        <div className="bubble bubble-user">
                          <div className="bubble-model-name" style={{ color: msgAccent }}>{msg.model}</div>
                          {msg.imageUrl && (
                            <button
                              type="button"
                              className="image-open-btn"
                              onClick={() => setLightbox({ src: msg.imageUrl, model: msg.model, type: msg.type, fileName: msg.fileName })}
                              aria-label={`Open image sent to ${msg.model}`}
                            >
                              <img src={msg.imageUrl} alt={`Sent to ${msg.model}`} className="bubble-image" />
                            </button>
                          )}
                          {msg.prompt && (
                            <div className="prompt-row">
                              <button
                                type="button"
                                className={`copy-response-btn copy-prompt-btn ${copiedPromptId === msg.id ? 'copied' : ''}`}
                                onClick={() => handleCopy(msg.prompt, msg.id, 'prompt')}
                                aria-label="Copy prompt"
                                title="Copy prompt"
                              >
                                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                                  <rect x="8" y="8" width="10" height="11" rx="2" />
                                  <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h2" strokeLinecap="round" />
                                </svg>
                                <span>{copiedPromptId === msg.id ? 'Copied' : 'Copy'}</span>
                              </button>
                              <div className="prompt-panel">{msg.prompt}</div>
                            </div>
                          )}
                          {!msg.prompt && !msg.imageUrl && (
                            <div className="request-image-placeholder">No image</div>
                          )}
                        </div>
                      </div>

                      <div className="message-row message-row-model">
                        <div className="bubble bubble-model">
                          <div className="response-content">
                            <div className={`response-panel ${msg.status}`}>
                              {msg.status === 'pending' && (
                                <div className="processing" aria-label="Processing request">
                                  <div className="processing-visual">
                                    <span className="processing-ring" />
                                    <span className="processing-ring processing-ring-inner" />
                                    <span className="processing-core" />
                                    <span className="processing-spark processing-spark-a" />
                                    <span className="processing-spark processing-spark-b" />
                                  </div>
                                  <div className="processing-text">
                                    <p className="processing-title">
                                      Processing
                                      <span className="processing-dots" aria-hidden="true">
                                        <span />
                                        <span />
                                        <span />
                                      </span>
                                    </p>
                                  </div>
                                </div>
                              )}

                              {msg.status === 'done' && msg.response?.kind === 'image' && (
                                <button
                                  type="button"
                                  className="image-open-btn image-open-btn-response"
                                  onClick={() => setLightbox({ src: msg.response.value, model: msg.model, type: msg.type, fileName: msg.fileName, isResult: true })}
                                  aria-label="Open result image in full size"
                                >
                                  <img src={msg.response.value} alt="Model result" className="bubble-image bubble-image-result" />
                                </button>
                              )}

                              {msg.status === 'done' && msg.response?.kind === 'text' && (
                                <div className="response-text-wrap">
                                  <pre className="response-text">{msg.response.value}</pre>
                                </div>
                              )}

                              {msg.status === 'error' && (
                                <div className="response-error">
                                  <div className="response-error-icon" aria-hidden="true">!</div>
                                  <div>
                                    <p className="response-error-detail">{msg.response?.value || 'An unknown error occurred.'}</p>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                          {msg.status === 'done' && msg.response?.value && (
                            <button
                              type="button"
                              className={`copy-response-btn copy-response-side ${copiedResponseId === msg.id ? 'copied' : ''}`}
                              onClick={() => handleCopy(msg.response?.value, msg.id, 'response')}
                              aria-label="Copy response"
                              title="Copy response"
                            >
                              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                                <rect x="8" y="8" width="10" height="11" rx="2" />
                                <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h2" strokeLinecap="round" />
                              </svg>
                              <span>{copiedResponseId === msg.id ? 'Copied' : 'Copy'}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  )
                })}
                <div ref={chatEndRef} />
              </div>
            )}
          </div>


        </main>
      </div>

      {lightbox && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Image preview" onClick={() => setLightbox(null)}>
          <div className="lightbox-inner" onClick={(e) => e.stopPropagation()}>
            <div className="lightbox-bar">
              <span className="lightbox-title">Preview</span>
              <button type="button" className="icon-btn lightbox-close" onClick={() => setLightbox(null)} aria-label="Close image preview">
                <IconClose />
              </button>
            </div>
            <div className="lightbox-body">
              <img src={lightbox.src} alt="Full size preview" className="lightbox-image" />
            </div>
            {(lightbox.model || lightbox.fileName) && (
              <div className="lightbox-meta">
                <div className="lightbox-meta-item">
                  <span className="lightbox-meta-label">model</span>
                  <span className="lightbox-meta-value">{lightbox.model}</span>
                </div>
                <div className="lightbox-meta-item">
                  <span className="lightbox-meta-label">file</span>
                  <span className="lightbox-meta-value lightbox-meta-file" title={lightbox.fileName}>{lightbox.fileName || '—'}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
