import { useState, useRef, useEffect, useCallback } from 'react'
import Sidebar from './components/Sidebar.jsx'
import MainArea from './components/MainArea.jsx'

const API_BASE = 'http://localhost:8000'

export default function App() {
  // PDF / upload state
  const [pdfStats, setPdfStats] = useState(null)        // { pages, chunks, filename }
  const [uploadLoading, setUploadLoading] = useState(false)
  const [uploadError, setUploadError] = useState(null)

  // Chat / history state
  const [history, setHistory] = useState([])            // [{ id, question, response }]
  const [activeItem, setActiveItem] = useState(null)    // history item currently shown
  const [loading, setLoading] = useState(false)
  const [queryError, setQueryError] = useState(null)

  // ---- UPLOAD ----
  const handleUpload = useCallback(async (file) => {
    if (!file) return
    setUploadLoading(true)
    setUploadError(null)

    const formData = new FormData()
    formData.append('file', file)

    try {
      const res = await fetch(`${API_BASE}/upload`, {
        method: 'POST',
        body: formData,
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.detail || 'Upload failed')
      }
      const data = await res.json()
      setPdfStats({ pages: data.pages, chunks: data.chunks, filename: data.filename })
      setHistory([])
      setActiveItem(null)
    } catch (e) {
      setUploadError(e.message)
    } finally {
      setUploadLoading(false)
    }
  }, [])

  // ---- QUERY ----
  const handleQuery = useCallback(async (question) => {
    if (!question.trim()) return
    setLoading(true)
    setQueryError(null)
    setActiveItem(null)   // clear display while loading

    try {
      const res = await fetch(`${API_BASE}/query`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: question }),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.detail || 'Query failed')
      }
      const data = await res.json()

      const item = {
        id: Date.now(),
        question,
        response: data,   // { answer, realworld, code, why }
      }
      setHistory(prev => [item, ...prev])
      setActiveItem(item)
    } catch (e) {
      setQueryError(e.message)
    } finally {
      setLoading(false)
    }
  }, [])

  // ---- HISTORY CLICK ----
  const handleHistoryClick = useCallback((item) => {
    setActiveItem(item)
    setQueryError(null)
  }, [])

  // ---- CLEAR HISTORY ----
  const handleClearHistory = useCallback(() => {
    setHistory([])
    setActiveItem(null)
    setQueryError(null)
  }, [])

  return (
    <div className="flex h-screen overflow-hidden bg-[#0f1117]">
      <Sidebar
        pdfStats={pdfStats}
        uploadLoading={uploadLoading}
        uploadError={uploadError}
        onUpload={handleUpload}
        history={history}
        activeItem={activeItem}
        onHistoryClick={handleHistoryClick}
        onClearHistory={handleClearHistory}
      />
      <MainArea
        pdfReady={!!pdfStats}
        loading={loading}
        queryError={queryError}
        activeItem={activeItem}
        onQuery={handleQuery}
      />
    </div>
  )
}
