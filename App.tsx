import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Copy,
  Crown,
  ExternalLink,
  GitCompareArrows,
  MessageSquareText,
  Sparkles,
  Users,
} from 'lucide-react';

type CouncilSession = {
  id: number;
  title: string;
  prompt: string;
  chatgpt: string;
  claude: string;
  savedAt: string;
};

function App() {
  const [prompt, setPrompt] = useState('');
  const [chatgpt, setChatgpt] = useState('');
  const [claude, setClaude] = useState('');
  const [comparison, setComparison] = useState(false);
  const [copied, setCopied] = useState('');
  const [notice, setNotice] = useState('');
  const [archives, setArchives] = useState<CouncilSession[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('ai-council-archives') || '[]') as CouncilSession[];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('ai-council-archives', JSON.stringify(archives));
    } catch {
      setNotice('This browser could not save the Council Archives.');
    }
  }, [archives]);

  const wordCount = (value: string) =>
    value.trim() ? value.trim().split(/\s+/).length : 0;
  const sharedTerms = useMemo(() => {
    const stop = new Set([
      'the','and','for','that','with','this','from','are','was','were','you',
      'your','have','has','not','but','can','will','would','should','about',
      'into','their','they','them','its','our','what','when','where','which',
      'how','why','who','because','also','than','then','there','here','just',
      'more','some','could','does','did','been','being','one','all','any',
      'each','such','very','much','like','make','made','use','using','used',
    ]);
    const tokens = (s: string) =>
      new Set((s.toLowerCase().match(/[a-z0-9']{4,}/g) || []).filter(w => !stop.has(w)));
    const a = tokens(chatgpt);
    const b = tokens(claude);
    return [...a].filter(w => b.has(w)).slice(0, 12);
  }, [chatgpt, claude]);

  async function copyText(value: string, label: string) {
    if (!value.trim()) {
      setNotice('Add some text first.');
      return;
    }
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      setNotice(label + ' copied to clipboard.');
      window.setTimeout(() => setCopied(''), 1800);
    } catch {
      setNotice('Clipboard access is unavailable in this browser.');
    }
  }

  function openAssistant(url: string) {
    if (!prompt.trim()) {
      setNotice('Write a question first, then copy it into an AI chat.');
      return;
    }
    void copyText(prompt, 'Prompt');
    window.open(url, '_blank', 'noopener,noreferrer');
    setNotice('Prompt copied. Paste it into the new chat to get a response.');
  }

  function runComparison() {
    if (!chatgpt.trim() || !claude.trim()) {
      setNotice('Paste both answers before comparing them.');
      return;
    }
    setComparison(true);
    setNotice('Comparison ready — review the overlap and both answers below.');
  }

  function saveSession() {
    if (!prompt.trim() || !chatgpt.trim() || !claude.trim()) {
      setNotice('Add a prompt and both AI replies before saving this session.');
      return;
    }
    const session: CouncilSession = {
      id: Date.now(),
      title: prompt.trim().slice(0, 72),
      prompt: prompt.trim(),
      chatgpt: chatgpt.trim(),
      claude: claude.trim(),
      savedAt: new Date().toLocaleString(),
    };
    setArchives(current => [session, ...current].slice(0, 30));
    setNotice('Session saved to this browser’s Council Archives.');
  }

  function restoreSession(session: CouncilSession) {
    setPrompt(session.prompt);
    setChatgpt(session.chatgpt);
    setClaude(session.claude);
    setComparison(false);
    setNotice('Session restored to the Council Room.');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <main className="shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="AI Council home">
          <span className="brand-mark"><Crown size={18} strokeWidth={2.2} /></span>
          <span>AI COUNCIL<span className="brand-dot">.</span></span>
        </a>
        <div className="top-status"><span className="status-dot" /> DEMO WORKSPACE</div>
      </header>

      <section className="hero">
        <div className="eyebrow"><Sparkles size={13} /> TWO MODELS. ONE CLEARER ANSWER.</div>
        <h1>Let the AIs<br /><em>weigh in.</em></h1>
        <p className="hero-copy">
          Put ChatGPT and Claude side by side. Compare perspectives, spot common
          ground, and decide what makes sense.
        </p>
        <div className="model-strip">
          <div className="model-chip">
            <span className="model-symbol gpt-symbol">✳</span>
            <span><b>ChatGPT</b><small>OpenAI</small></span>
          </div>
          <span className="versus">VS</span>
          <div className="model-chip">
            <span className="model-symbol claude-symbol">✳</span>
            <span><b>Claude</b><small>Anthropic</small></span>
          </div>
        </div>
      </section>

      <section className="workspace">
        <div className="section-heading">
          <div><span className="step">01</span><h2>Start a discussion</h2></div>
          <span className="section-note">YOUR PROMPT</span>
        </div>
        <div className="prompt-card">
          <label htmlFor="prompt">What should the council think about?</label>
          <textarea id="prompt" value={prompt} onChange={e => setPrompt(e.target.value)}
            placeholder="Ask a question, explore an idea, or get a second opinion…" rows={4} />
          <div className="prompt-footer">
            <span>{wordCount(prompt)} words</span>
            <div className="prompt-actions">
              <button className="btn btn-quiet" onClick={() => copyText(prompt, 'Prompt')}>
                <Copy size={15} /> {copied === 'Prompt' ? 'Copied' : 'Copy prompt'}
              </button>
              <button className="btn btn-gpt" onClick={() => openAssistant('https://chatgpt.com/')}>
                <ExternalLink size={15} /> Open ChatGPT <ArrowUpRight size={14} />
              </button>
              <button className="btn btn-claude" onClick={() => openAssistant('https://claude.ai/')}>
                <ExternalLink size={15} /> Open Claude <ArrowUpRight size={14} />
              </button>
            </div>
          </div>
        </div>

        <div className="section-heading answers-heading">
          <div><span className="step">02</span><h2>Bring back the answers</h2></div>
          <span className="section-note">PASTE THEIR REPLIES</span>
        </div>
        <div className="answer-grid">
          <article className="answer-card gpt-card">
            <div className="answer-top">
              <div className="answer-name">
                <span className="model-symbol gpt-symbol">✳</span>
                <div><b>ChatGPT</b><small>OpenAI response</small></div>
              </div>
              <span className="reply-tag">REPLY A</span>
            </div>
            <textarea aria-label="ChatGPT response" value={chatgpt}
              onChange={e => { setChatgpt(e.target.value); setComparison(false); }}
              placeholder="Paste the ChatGPT response here…" rows={8} />
            <div className="answer-bottom">
              <span>{wordCount(chatgpt)} words</span>
              <button className="text-btn" onClick={() => copyText(chatgpt, 'ChatGPT response')}>
                <Copy size={14} /> Copy
              </button>
            </div>
          </article>
          <article className="answer-card claude-card">
            <div className="answer-top">
              <div className="answer-name">
                <span className="model-symbol claude-symbol">✳</span>
                <div><b>Claude</b><small>Anthropic response</small></div>
              </div>
              <span className="reply-tag">REPLY B</span>
            </div>
            <textarea aria-label="Claude response" value={claude}
              onChange={e => { setClaude(e.target.value); setComparison(false); }}
              placeholder="Paste the Claude response here…" rows={8} />
            <div className="answer-bottom">
              <span>{wordCount(claude)} words</span>
              <button className="text-btn" onClick={() => copyText(claude, 'Claude response')}>
                <Copy size={14} /> Copy
              </button>
            </div>
          </article>
        </div>

        <div className="compare-row">
          <div>
            <span className="step">03</span>
            <div><b>Find the common ground</b><small>See which key terms appear in both replies.</small></div>
          </div>
          <div className="council-actions">
            <button className="btn btn-quiet" onClick={saveSession}><Copy size={15} /> Save session</button>
            <button className="btn btn-compare" onClick={runComparison}>
              <GitCompareArrows size={16} /> Compare answers
            </button>
          </div>
        </div>
        {comparison && (
          <section className="comparison-panel">
            <div className="comparison-title">
              <span className="compare-icon"><GitCompareArrows size={17} /></span>
              <div><b>Overlap snapshot</b><small>A simple text comparison, not an AI verdict.</small></div>
            </div>
            <div className="stats">
              <div><strong>{wordCount(chatgpt)}</strong><span>ChatGPT words</span></div>
              <div><strong>{wordCount(claude)}</strong><span>Claude words</span></div>
              <div><strong>{sharedTerms.length}</strong><span>Shared key terms</span></div>
            </div>
            <div className="term-area">
              <span className="term-label">TERMS FOUND IN BOTH</span>
              {sharedTerms.length ? (
                <div className="terms">{sharedTerms.map(term => <span key={term}>{term}</span>)}</div>
              ) : <p className="muted">No shared key terms found in this quick scan.</p>}
            </div>
            <p className="disclaimer">
              This tool compares text locally using basic word matching. It does
              not decide which answer is correct.
            </p>
          </section>
        )}

        <section className="archive-section">
          <div className="section-heading">
            <div><span className="step">04</span><h2>Council Archives</h2></div>
            <span className="section-note">SAVED ON THIS DEVICE</span>
          </div>
          {archives.length ? (
            <div className="archive-list">
              {archives.map(session => (
                <article className="archive-item" key={session.id}>
                  <div className="archive-copy">
                    <b>{session.title || 'Untitled discussion'}</b>
                    <small>{session.savedAt}</small>
                  </div>
                  <button className="text-btn archive-restore" onClick={() => restoreSession(session)}>
                    Restore <ArrowUpRight size={14} />
                  </button>
                </article>
              ))}
            </div>
          ) : (
            <div className="archive-empty">
              <MessageSquareText size={18} />
              <div><b>No archived discussions yet</b>
                <p>Save a prompt with both replies to keep the discussion on this device.</p>
              </div>
            </div>
          )}
          <p className="archive-note">Archives stay in this browser on this device. They are not synced to an account or sent to a server.</p>
        </section>
      </section>

      <footer className="footer">
        <div className="footer-brand"><Users size={17} /> <b>THE COUNCIL</b></div>
        <p>Built for better questions and more perspectives.</p>
        <span className="footer-note">API CONNECTIONS: NOT CONFIGURED</span>
      </footer>
      {notice && (
        <div className="toast" role="status">
          <MessageSquareText size={15} /> {notice}
          <button onClick={() => setNotice('')} aria-label="Dismiss notice">×</button>
        </div>
      )}
    </main>
  );
}

export default App;
