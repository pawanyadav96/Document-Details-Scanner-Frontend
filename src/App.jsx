import { useState, useRef, useEffect } from "react";

const API_BASE = "http://localhost:8080/api";

// ─── Styles ───────────────────────────────────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Mono:wght@400;500&family=DM+Sans:wght@300;400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #0c0c0f;
    --surface: #131318;
    --surface2: #1a1a22;
    --border: rgba(255,255,255,0.07);
    --accent: #c8fb5e;
    --accent2: #6ee7b7;
    --text: #f0f0f0;
    --muted: #666680;
    --danger: #ff6b6b;
    --user-bubble: #1e1e2e;
    --ai-bubble: #16161f;
    --glow: rgba(200,251,94,0.15);
  }

  html, body, #root { height: 100%; font-family: 'DM Sans', sans-serif; }

  body {
    background: var(--bg);
    color: var(--text);
    height: 100vh;
    overflow: hidden;
  }

  /* Grain overlay */
  body::before {
    content: '';
    position: fixed;
    inset: 0;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E");
    pointer-events: none;
    z-index: 9999;
    opacity: 0.6;
  }

  .app {
    display: grid;
    grid-template-columns: 280px 1fr;
    height: 100vh;
  }

  /* ── Sidebar ─────────────────────────────────────────── */
  .sidebar {
    background: var(--surface);
    border-right: 1px solid var(--border);
    display: flex;
    flex-direction: column;
    padding: 0;
    overflow: hidden;
  }

  .sidebar-header {
    padding: 28px 24px 20px;
    border-bottom: 1px solid var(--border);
  }

  .logo {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 6px;
  }

  .logo-icon {
    width: 32px;
    height: 32px;
    background: var(--accent);
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 16px;
  }

  .logo-text {
    font-family: 'DM Serif Display', serif;
    font-size: 20px;
    color: var(--text);
    letter-spacing: -0.3px;
  }

  .logo-sub {
    font-size: 11px;
    color: var(--muted);
    letter-spacing: 0.08em;
    text-transform: uppercase;
    font-weight: 500;
    padding-left: 42px;
  }

  .sidebar-section {
    padding: 20px 24px;
    flex: 1;
    overflow-y: auto;
  }

  .sidebar-label {
    font-size: 10px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--muted);
    font-weight: 500;
    margin-bottom: 12px;
  }

  /* Upload zone */
  .upload-zone {
    border: 1.5px dashed var(--border);
    border-radius: 12px;
    padding: 20px 16px;
    text-align: center;
    cursor: pointer;
    transition: all 0.2s;
    position: relative;
    margin-bottom: 16px;
  }

  .upload-zone:hover, .upload-zone.drag-over {
    border-color: var(--accent);
    background: rgba(200,251,94,0.04);
  }

  .upload-zone input {
    position: absolute;
    inset: 0;
    opacity: 0;
    cursor: pointer;
    width: 100%;
    height: 100%;
  }

  .upload-icon { font-size: 22px; margin-bottom: 6px; }

  .upload-text {
    font-size: 12px;
    color: var(--muted);
    line-height: 1.5;
  }

  .upload-text strong { color: var(--text); }

  .file-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-bottom: 12px;
  }

  .file-chip {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 7px 10px;
    background: var(--surface2);
    border-radius: 8px;
    font-size: 12px;
    color: var(--text);
    overflow: hidden;
  }

  .file-chip-name {
    flex: 1;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .file-chip-remove {
    color: var(--muted);
    cursor: pointer;
    font-size: 14px;
    flex-shrink: 0;
    transition: color 0.15s;
  }

  .file-chip-remove:hover { color: var(--danger); }

  .btn {
    width: 100%;
    padding: 10px 16px;
    border-radius: 10px;
    border: none;
    cursor: pointer;
    font-family: 'DM Sans', sans-serif;
    font-size: 13px;
    font-weight: 500;
    transition: all 0.18s;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
  }

  .btn-primary {
    background: var(--accent);
    color: #0c0c0f;
  }

  .btn-primary:hover:not(:disabled) {
    background: #d4ff6e;
    transform: translateY(-1px);
    box-shadow: 0 4px 16px var(--glow);
  }

  .btn-primary:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  .btn-ghost {
    background: transparent;
    color: var(--muted);
    border: 1px solid var(--border);
    margin-top: 8px;
  }

  .btn-ghost:hover { color: var(--text); border-color: var(--text); }

  .text-ingest {
    margin-top: 16px;
  }

  .textarea {
    width: 100%;
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 10px 12px;
    color: var(--text);
    font-family: 'DM Mono', monospace;
    font-size: 11px;
    resize: vertical;
    min-height: 80px;
    outline: none;
    line-height: 1.6;
    transition: border-color 0.2s;
  }

  .textarea:focus { border-color: var(--accent); }

  .input {
    width: 100%;
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 8px 10px;
    color: var(--text);
    font-family: 'DM Sans', sans-serif;
    font-size: 12px;
    outline: none;
    transition: border-color 0.2s;
    margin-bottom: 8px;
  }

  .input:focus { border-color: var(--accent); }

  .status-bar {
    padding: 12px 24px;
    border-top: 1px solid var(--border);
    font-size: 11px;
  }

  .status-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    display: inline-block;
    margin-right: 6px;
    background: var(--muted);
  }

  .status-dot.connected { background: var(--accent2); box-shadow: 0 0 6px var(--accent2); }
  .status-dot.error { background: var(--danger); }

  .toast {
    padding: 8px 12px;
    border-radius: 8px;
    font-size: 12px;
    margin-top: 8px;
    animation: fadeIn 0.2s;
  }

  .toast.success { background: rgba(110,231,183,0.12); color: var(--accent2); border: 1px solid rgba(110,231,183,0.2); }
  .toast.error { background: rgba(255,107,107,0.12); color: var(--danger); border: 1px solid rgba(255,107,107,0.2); }

  /* ── Main Chat ───────────────────────────────────────── */
  .main {
    display: flex;
    flex-direction: column;
    height: 100vh;
    overflow: hidden;
    background: var(--bg);
  }

  .chat-header {
    padding: 20px 32px;
    border-bottom: 1px solid var(--border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: var(--bg);
    flex-shrink: 0;
  }

  .chat-header h1 {
    font-family: 'DM Serif Display', serif;
    font-size: 22px;
    font-weight: 400;
    letter-spacing: -0.3px;
  }

  .chat-header-sub {
    font-size: 12px;
    color: var(--muted);
    margin-top: 2px;
  }

  .clear-btn {
    padding: 7px 14px;
    border-radius: 8px;
    border: 1px solid var(--border);
    background: transparent;
    color: var(--muted);
    font-size: 12px;
    cursor: pointer;
    transition: all 0.15s;
    font-family: 'DM Sans', sans-serif;
  }

  .clear-btn:hover { color: var(--text); border-color: var(--text); }

  .messages {
    flex: 1;
    overflow-y: auto;
    padding: 32px;
    display: flex;
    flex-direction: column;
    gap: 24px;
    scroll-behavior: smooth;
  }

  .messages::-webkit-scrollbar { width: 4px; }
  .messages::-webkit-scrollbar-track { background: transparent; }
  .messages::-webkit-scrollbar-thumb { background: var(--border); border-radius: 2px; }

  .empty-state {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
    color: var(--muted);
    text-align: center;
    padding: 40px;
  }

  .empty-icon {
    font-size: 48px;
    opacity: 0.4;
    filter: grayscale(1);
  }

  .empty-title {
    font-family: 'DM Serif Display', serif;
    font-size: 22px;
    color: var(--text);
    opacity: 0.5;
  }

  .empty-sub { font-size: 13px; line-height: 1.6; max-width: 300px; }

  .suggestion-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    justify-content: center;
    margin-top: 8px;
  }

  .chip {
    padding: 7px 14px;
    border-radius: 20px;
    border: 1px solid var(--border);
    font-size: 12px;
    color: var(--muted);
    cursor: pointer;
    transition: all 0.15s;
    background: var(--surface);
  }

  .chip:hover {
    border-color: var(--accent);
    color: var(--accent);
    background: rgba(200,251,94,0.05);
  }

  .message {
    display: flex;
    gap: 14px;
    max-width: 780px;
    animation: msgIn 0.3s cubic-bezier(0.16,1,0.3,1);
  }

  .message.user { align-self: flex-end; flex-direction: row-reverse; }
  .message.assistant { align-self: flex-start; }

  @keyframes msgIn {
    from { opacity: 0; transform: translateY(8px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .avatar {
    width: 34px;
    height: 34px;
    border-radius: 50%;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
    font-weight: 600;
    margin-top: 2px;
  }

  .avatar.user { background: var(--surface2); color: var(--muted); }
  .avatar.assistant {
    background: var(--accent);
    color: #0c0c0f;
    font-family: 'DM Serif Display', serif;
    font-size: 16px;
  }

  .bubble {
    padding: 14px 18px;
    border-radius: 16px;
    font-size: 14px;
    line-height: 1.7;
    max-width: 580px;
  }

  .bubble.user {
    background: var(--user-bubble);
    border: 1px solid var(--border);
    border-top-right-radius: 4px;
  }

  .bubble.assistant {
    background: var(--ai-bubble);
    border: 1px solid var(--border);
    border-top-left-radius: 4px;
  }

  .bubble-meta {
    font-size: 10px;
    color: var(--muted);
    margin-top: 6px;
    font-family: 'DM Mono', monospace;
    display: flex;
    gap: 10px;
  }

  .bubble-meta.user { justify-content: flex-end; }

  .typing-indicator {
    display: flex;
    gap: 5px;
    padding: 16px 18px;
    background: var(--ai-bubble);
    border: 1px solid var(--border);
    border-radius: 16px;
    border-top-left-radius: 4px;
    width: fit-content;
  }

  .typing-dot {
    width: 6px;
    height: 6px;
    background: var(--muted);
    border-radius: 50%;
    animation: typing 1.2s infinite;
  }

  .typing-dot:nth-child(2) { animation-delay: 0.2s; }
  .typing-dot:nth-child(3) { animation-delay: 0.4s; }

  @keyframes typing {
    0%, 60%, 100% { opacity: 0.2; transform: scale(1); }
    30% { opacity: 1; transform: scale(1.2); }
  }

  /* ── Input Area ──────────────────────────────────────── */
  .input-area {
    padding: 16px 32px 24px;
    border-top: 1px solid var(--border);
    background: var(--bg);
    flex-shrink: 0;
  }

  .input-row {
    display: flex;
    gap: 10px;
    align-items: flex-end;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 14px;
    padding: 10px 12px 10px 16px;
    transition: border-color 0.2s;
  }

  .input-row:focus-within {
    border-color: rgba(200,251,94,0.4);
    box-shadow: 0 0 0 3px rgba(200,251,94,0.06);
  }

  .chat-input {
    flex: 1;
    background: transparent;
    border: none;
    outline: none;
    color: var(--text);
    font-family: 'DM Sans', sans-serif;
    font-size: 14px;
    resize: none;
    line-height: 1.5;
    max-height: 160px;
    overflow-y: auto;
    padding: 4px 0;
  }

  .chat-input::placeholder { color: var(--muted); }

  .send-btn {
    width: 36px;
    height: 36px;
    border-radius: 10px;
    background: var(--accent);
    border: none;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    transition: all 0.15s;
    color: #0c0c0f;
  }

  .send-btn:hover:not(:disabled) {
    background: #d4ff6e;
    transform: scale(1.05);
  }

  .send-btn:disabled { opacity: 0.35; cursor: not-allowed; }

  .input-hint {
    font-size: 11px;
    color: var(--muted);
    text-align: center;
    margin-top: 10px;
    font-family: 'DM Mono', monospace;
  }

  .divider {
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: var(--muted);
    text-align: center;
    margin: 12px 0;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .divider::before, .divider::after {
    content: '';
    flex: 1;
    height: 1px;
    background: var(--border);
  }

  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(4px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .spin {
    animation: spin 0.8s linear infinite;
    display: inline-block;
  }

  @keyframes spin { to { transform: rotate(360deg); } }

  .tag {
    display: inline-block;
    padding: 2px 7px;
    border-radius: 4px;
    font-size: 10px;
    font-family: 'DM Mono', monospace;
    background: rgba(200,251,94,0.1);
    color: var(--accent);
    border: 1px solid rgba(200,251,94,0.2);
  }

  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 2px; }
`;

// ─── Icons ────────────────────────────────────────────────────────────────────
const SendIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" />
  </svg>
);

const UploadIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="16 16 12 12 8 16" /><line x1="12" y1="12" x2="12" y2="21" />
    <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
  </svg>
);

const SpinnerIcon = () => <span className="spin">⟳</span>;

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmt = (ms) => ms < 1000 ? `${ms}ms` : `${(ms / 1000).toFixed(1)}s`;
const ext = (name) => name.split(".").pop().toUpperCase();

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [files, setFiles] = useState([]);
  const [textPayload, setTextPayload] = useState("");
  const [textSource, setTextSource] = useState("");
  const [ingesting, setIngesting] = useState(false);
  const [toast, setToast] = useState(null);
  const [drag, setDrag] = useState(false);
  const [apiStatus, setApiStatus] = useState("checking");
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Check API health
  useEffect(() => {
    fetch(`${API_BASE}/chat/health`)
      .then((r) => r.ok ? setApiStatus("connected") : setApiStatus("error"))
      .catch(() => setApiStatus("error"));
  }, []);

  // Auto-resize textarea
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight, 160) + "px";
  }, [input]);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  // ── Chat ──────────────────────────────────────────────
  const sendMessage = async () => {
    const q = input.trim();
    if (!q || loading) return;

    const userMsg = { role: "user", content: q, time: Date.now() };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Error");

      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          content: data.answer,
          time: Date.now(),
          processingTimeMs: data.processingTimeMs,
        },
      ]);
    } catch (e) {
      setMessages((m) => [
        ...m,
        { role: "assistant", content: `⚠️ ${e.message}`, time: Date.now(), error: true },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  // ── File ingestion ────────────────────────────────────
  const onFileChange = (e) => {
    const picked = Array.from(e.target.files || []);
    setFiles((prev) => [...prev, ...picked].slice(0, 10));
  };

  const removeFile = (i) => setFiles((f) => f.filter((_, idx) => idx !== i));

 const ingestFiles = async () => {
    if (!files.length) return;
    setIngesting(true);
    const fd = new FormData();
    files.forEach((f) => fd.append("files", f));
    try {
      const res = await fetch(`${API_BASE}/ingest/files`, { method: "POST", body: fd });
      const text = await res.text();
      let data = {};
      try { data = JSON.parse(text); } catch (_) {}
      if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
      showToast(`✓ Ingested ${data.chunksIngested ?? "?"} chunks from ${files.length} file(s)`);
      setFiles([]);
    } catch (e) {
      if (e.message === "Failed to fetch") {
        showToast("✗ Cannot reach backend on :8080", "error");
      } else {
        showToast(`✗ ${e.message}`, "error");
      }
    } finally {
      setIngesting(false);
    }
  }

  const ingestText = async () => {
    if (!textPayload.trim()) return;
    setIngesting(true);
    try {
      const res = await fetch(`${API_BASE}/ingest/text`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: textPayload, source: textSource || "manual" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      showToast(`✓ Ingested ${data.chunksIngested} chunks from text`);
      setTextPayload("");
      setTextSource("");
    } catch (e) {
      showToast(`✗ ${e.message}`, "error");
    } finally {
      setIngesting(false);
    }
  };

  const suggestions = [
    "What does the knowledge base cover?",
    "Summarize the key topics",
    "What are the main features?",
    "Explain the architecture",
  ];

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="app">
        {/* ── Sidebar ── */}
        <div className="sidebar">
          <div className="sidebar-header">
            <div className="logo">
              <div className="logo-icon">⬡</div>
              <span className="logo-text">VectoRAG</span>
            </div>
            <div className="logo-sub">Knowledge Assistant</div>
          </div>

          <div className="sidebar-section">
            <div className="sidebar-label">Ingest Documents</div>

            {/* File upload */}
            <div
              className={`upload-zone ${drag ? "drag-over" : ""}`}
              onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => {
                e.preventDefault(); setDrag(false);
                setFiles((prev) => [...prev, ...Array.from(e.dataTransfer.files)].slice(0, 10));
              }}
            >
              <input type="file" multiple accept=".pdf,.docx,.doc,.txt" onChange={onFileChange} />
              <div className="upload-icon">📄</div>
              <div className="upload-text">
                <strong>Drop files here</strong><br />
                PDF · DOCX · TXT (max 10)
              </div>
            </div>

            {files.length > 0 && (
              <div className="file-list">
                {files.map((f, i) => (
                  <div key={i} className="file-chip">
                    <span className="tag">{ext(f.name)}</span>
                    <span className="file-chip-name">{f.name}</span>
                    <span className="file-chip-remove" onClick={() => removeFile(i)}>✕</span>
                  </div>
                ))}
                <button className="btn btn-primary" onClick={ingestFiles} disabled={ingesting}>
                  {ingesting ? <><SpinnerIcon /> Ingesting…</> : <><UploadIcon /> Ingest {files.length} File{files.length > 1 ? "s" : ""}</>}
                </button>
              </div>
            )}

            <div className="divider">or paste text</div>

            <div className="text-ingest">
              <input
                className="input"
                placeholder="Source name (optional)"
                value={textSource}
                onChange={(e) => setTextSource(e.target.value)}
              />
              <textarea
                className="textarea"
                placeholder="Paste any text to add to the knowledge base…"
                value={textPayload}
                onChange={(e) => setTextPayload(e.target.value)}
              />
              <button
                className="btn btn-primary"
                style={{ marginTop: 8 }}
                onClick={ingestText}
                disabled={ingesting || !textPayload.trim()}
              >
                {ingesting ? <><SpinnerIcon /> Ingesting…</> : "⊕ Ingest Text"}
              </button>
            </div>

            {toast && <div className={`toast ${toast.type}`}>{toast.msg}</div>}
          </div>

          <div className="status-bar">
            <span className={`status-dot ${apiStatus}`} />
            <span style={{ color: "var(--muted)", fontSize: 11 }}>
              {apiStatus === "connected" ? "API connected" : apiStatus === "error" ? "API unreachable" : "Checking…"}
              {" · "}<span style={{ fontFamily: "DM Mono" }}>:8080</span>
            </span>
          </div>
        </div>

        {/* ── Main ── */}
        <div className="main">
          <div className="chat-header">
            <div>
              <h1>Ask your knowledge base</h1>
              <div className="chat-header-sub">Retrieval-augmented · Grounded answers only</div>
            </div>
            {messages.length > 0 && (
              <button className="clear-btn" onClick={() => setMessages([])}>
                Clear chat
              </button>
            )}
          </div>

          <div className="messages">
            {messages.length === 0 && !loading ? (
              <div className="empty-state">
                <div className="empty-icon">◎</div>
                <div className="empty-title">Nothing asked yet</div>
                <div className="empty-sub">
                  Upload documents or paste text on the left, then ask questions below.
                </div>
                <div className="suggestion-chips">
                  {suggestions.map((s) => (
                    <button key={s} className="chip" onClick={() => setInput(s)}>{s}</button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {messages.map((msg, i) => (
                  <div key={i} className={`message ${msg.role}`}>
                    <div className={`avatar ${msg.role}`}>
                      {msg.role === "user" ? "U" : "V"}
                    </div>
                    <div>
                      <div className={`bubble ${msg.role}`} style={msg.error ? { color: "var(--danger)" } : {}}>
                        {msg.content}
                      </div>
                      <div className={`bubble-meta ${msg.role}`}>
                        {new Date(msg.time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        {msg.processingTimeMs && <span>· {fmt(msg.processingTimeMs)}</span>}
                      </div>
                    </div>
                  </div>
                ))}
                {loading && (
                  <div className="message assistant">
                    <div className="avatar assistant">V</div>
                    <div className="typing-indicator">
                      <div className="typing-dot" />
                      <div className="typing-dot" />
                      <div className="typing-dot" />
                    </div>
                  </div>
                )}
              </>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="input-area">
            <div className="input-row">
              <textarea
                ref={textareaRef}
                className="chat-input"
                rows={1}
                placeholder="Ask anything about your documents…"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKey}
              />
              <button className="send-btn" onClick={sendMessage} disabled={!input.trim() || loading}>
                {loading ? <SpinnerIcon /> : <SendIcon />}
              </button>
            </div>
            <div className="input-hint">Enter to send · Shift+Enter for newline</div>
          </div>
        </div>
      </div>
    </>
  );
}
