import { useState, useEffect } from "react";

// 🔑 REPLACE THESE WITH YOUR OWN
const ANTHROPIC_API_KEY = "YOUR_API_KEY_HERE";
const STRIPE_PAYMENT_LINK = "https://buy.stripe.com/YOUR_LINK_HERE"; // your Stripe link
const FREE_LIMIT = 5;

const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500&display=swap');

  * { margin: 0; padding: 0; box-sizing: border-box; }

  body {
    background: #0a0a0f;
    font-family: 'DM Sans', sans-serif;
    min-height: 100vh;
    color: #fff;
  }

  .app {
    min-height: 100vh;
    background: #0a0a0f;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 40px 20px;
    position: relative;
    overflow: hidden;
  }

  .app::before {
    content: '';
    position: fixed;
    top: -200px;
    left: 50%;
    transform: translateX(-50%);
    width: 700px;
    height: 400px;
    background: radial-gradient(ellipse, rgba(120, 80, 255, 0.15) 0%, transparent 70%);
    pointer-events: none;
  }

  .header { text-align: center; margin-bottom: 40px; }

  .logo {
    font-family: 'Syne', sans-serif;
    font-size: 2.4rem;
    font-weight: 800;
    letter-spacing: -1px;
    background: linear-gradient(135deg, #c084fc, #818cf8, #38bdf8);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  .tagline { color: #6b7280; font-size: 0.95rem; margin-top: 6px; font-weight: 300; }

  .uses-bar {
    width: 100%;
    max-width: 560px;
    margin-bottom: 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  .uses-track {
    flex: 1;
    height: 4px;
    background: #1e1e2e;
    border-radius: 100px;
    overflow: hidden;
  }

  .uses-fill {
    height: 100%;
    border-radius: 100px;
    background: linear-gradient(90deg, #7c3aed, #38bdf8);
    transition: width 0.4s ease;
  }

  .uses-text {
    font-family: 'Syne', sans-serif;
    font-size: 0.75rem;
    color: #6b7280;
    white-space: nowrap;
  }

  .uses-text span { color: #c084fc; font-weight: 700; }

  .card {
    background: #13131a;
    border: 1px solid #1e1e2e;
    border-radius: 20px;
    padding: 28px;
    width: 100%;
    max-width: 560px;
    margin-bottom: 20px;
  }

  .label {
    font-family: 'Syne', sans-serif;
    font-size: 0.75rem;
    font-weight: 600;
    letter-spacing: 2px;
    text-transform: uppercase;
    color: #6b7280;
    margin-bottom: 12px;
  }

  .context-row { display: flex; gap: 10px; margin-bottom: 20px; flex-wrap: wrap; }

  .chip {
    padding: 8px 16px;
    border-radius: 100px;
    border: 1px solid #2a2a3a;
    background: transparent;
    color: #9ca3af;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.85rem;
    cursor: pointer;
    transition: all 0.2s;
  }

  .chip:hover { border-color: #7c3aed; color: #c084fc; }
  .chip.active { background: rgba(124,58,237,0.15); border-color: #7c3aed; color: #c084fc; }

  .textarea {
    width: 100%;
    background: #0d0d14;
    border: 1px solid #1e1e2e;
    border-radius: 14px;
    padding: 16px;
    color: #e2e8f0;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.95rem;
    resize: none;
    outline: none;
    transition: border-color 0.2s;
    line-height: 1.6;
  }

  .textarea:focus { border-color: #4c1d95; }
  .textarea::placeholder { color: #374151; }

  .tone-row { display: flex; gap: 8px; margin-top: 16px; flex-wrap: wrap; }

  .tone-chip {
    padding: 6px 14px;
    border-radius: 100px;
    border: 1px solid #1e1e2e;
    background: transparent;
    color: #6b7280;
    font-size: 0.8rem;
    cursor: pointer;
    transition: all 0.2s;
    font-family: 'DM Sans', sans-serif;
  }

  .tone-chip:hover { color: #9ca3af; border-color: #2a2a3a; }
  .tone-chip.active { background: rgba(56,189,248,0.1); border-color: #0ea5e9; color: #38bdf8; }

  .btn {
    width: 100%;
    padding: 16px;
    border-radius: 14px;
    border: none;
    background: linear-gradient(135deg, #7c3aed, #4f46e5);
    color: white;
    font-family: 'Syne', sans-serif;
    font-weight: 700;
    font-size: 1rem;
    letter-spacing: 0.5px;
    cursor: pointer;
    transition: all 0.2s;
    margin-top: 20px;
  }

  .btn:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 8px 25px rgba(124,58,237,0.35); }
  .btn:disabled { opacity: 0.5; cursor: not-allowed; }

  .btn-upgrade {
    width: 100%;
    padding: 16px;
    border-radius: 14px;
    border: none;
    background: linear-gradient(135deg, #f59e0b, #ef4444);
    color: white;
    font-family: 'Syne', sans-serif;
    font-weight: 700;
    font-size: 1rem;
    letter-spacing: 0.5px;
    cursor: pointer;
    transition: all 0.2s;
    margin-top: 12px;
    text-decoration: none;
    display: block;
    text-align: center;
  }

  .btn-upgrade:hover { transform: translateY(-2px); box-shadow: 0 8px 25px rgba(245,158,11,0.35); }

  /* PAYWALL OVERLAY */
  .paywall-overlay {
    position: fixed;
    inset: 0;
    background: rgba(10,10,15,0.92);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 200;
    padding: 20px;
    backdrop-filter: blur(8px);
    animation: fadeIn 0.3s ease;
  }

  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

  .paywall-card {
    background: #13131a;
    border: 1px solid #2a2a3a;
    border-radius: 24px;
    padding: 36px 32px;
    max-width: 420px;
    width: 100%;
    text-align: center;
    position: relative;
    animation: slideUp 0.3s ease;
  }

  @keyframes slideUp {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .paywall-emoji { font-size: 3rem; margin-bottom: 16px; }

  .paywall-title {
    font-family: 'Syne', sans-serif;
    font-size: 1.6rem;
    font-weight: 800;
    background: linear-gradient(135deg, #c084fc, #38bdf8);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    margin-bottom: 10px;
  }

  .paywall-desc {
    color: #6b7280;
    font-size: 0.9rem;
    line-height: 1.6;
    margin-bottom: 24px;
  }

  .paywall-price {
    font-family: 'Syne', sans-serif;
    font-size: 2.5rem;
    font-weight: 800;
    color: #fff;
    margin-bottom: 4px;
  }

  .paywall-price span { font-size: 1rem; color: #6b7280; font-weight: 400; }

  .paywall-features {
    list-style: none;
    margin: 20px 0 24px;
    text-align: left;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .paywall-features li {
    color: #9ca3af;
    font-size: 0.9rem;
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .paywall-features li::before {
    content: '✦';
    color: #7c3aed;
    font-size: 0.7rem;
  }

  .paywall-dismiss {
    margin-top: 14px;
    color: #374151;
    font-size: 0.8rem;
    cursor: pointer;
    background: none;
    border: none;
    font-family: 'DM Sans', sans-serif;
    transition: color 0.2s;
  }

  .paywall-dismiss:hover { color: #6b7280; }

  .loading {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    color: #6b7280;
    font-size: 0.9rem;
    padding: 20px;
  }

  .dot { width: 8px; height: 8px; border-radius: 50%; background: #7c3aed; animation: bounce 1.2s infinite; }
  .dot:nth-child(2) { animation-delay: 0.2s; }
  .dot:nth-child(3) { animation-delay: 0.4s; }

  @keyframes bounce {
    0%, 80%, 100% { transform: scale(0.7); opacity: 0.4; }
    40% { transform: scale(1); opacity: 1; }
  }

  .replies-grid { display: flex; flex-direction: column; gap: 12px; }

  .reply-card {
    background: #0d0d14;
    border: 1px solid #1e1e2e;
    border-radius: 16px;
    padding: 20px;
    cursor: pointer;
    transition: all 0.2s;
    position: relative;
    overflow: hidden;
  }

  .reply-card::before {
    content: '';
    position: absolute;
    top: 0; left: 0;
    width: 3px;
    height: 100%;
    background: linear-gradient(180deg, #c084fc, #38bdf8);
    opacity: 0;
    transition: opacity 0.2s;
  }

  .reply-card:hover { border-color: #2a2a3a; transform: translateX(4px); }
  .reply-card:hover::before { opacity: 1; }

  .reply-label {
    font-family: 'Syne', sans-serif;
    font-size: 0.7rem;
    font-weight: 600;
    letter-spacing: 2px;
    text-transform: uppercase;
    color: #6d28d9;
    margin-bottom: 8px;
  }

  .reply-text { color: #d1d5db; font-size: 0.95rem; line-height: 1.6; }
  .copy-hint { font-size: 0.75rem; color: #374151; margin-top: 8px; font-style: italic; }

  .copied-toast {
    position: fixed;
    bottom: 30px;
    left: 50%;
    transform: translateX(-50%);
    background: #7c3aed;
    color: white;
    padding: 12px 24px;
    border-radius: 100px;
    font-family: 'Syne', sans-serif;
    font-weight: 600;
    font-size: 0.85rem;
    animation: fadeUp 0.3s ease;
    z-index: 300;
  }

  @keyframes fadeUp {
    from { opacity: 0; transform: translateX(-50%) translateY(10px); }
    to { opacity: 1; transform: translateX(-50%) translateY(0); }
  }

  .error {
    color: #f87171;
    font-size: 0.85rem;
    text-align: center;
    padding: 12px;
    background: rgba(248,113,113,0.05);
    border-radius: 10px;
    border: 1px solid rgba(248,113,113,0.1);
    max-width: 560px;
    width: 100%;
  }

  .pro-badge {
    display: inline-block;
    background: linear-gradient(135deg, #f59e0b, #ef4444);
    color: white;
    font-family: 'Syne', sans-serif;
    font-size: 0.65rem;
    font-weight: 700;
    letter-spacing: 1px;
    padding: 3px 8px;
    border-radius: 100px;
    margin-left: 8px;
    vertical-align: middle;
  }
`;

const CONTEXTS = ["💬 Crush", "👫 Friend", "💼 Work", "👨‍👩‍👧 Family", "😬 Awkward"];
const TONES = ["Flirty 😏", "Funny 😂", "Chill 😎", "Sweet 🥺", "Professional 💼", "Savage 🔥"];

export default function App() {
  const [message, setMessage] = useState("");
  const [context, setContext] = useState("💬 Crush");
  const [tone, setTone] = useState("Chill 😎");
  const [replies, setReplies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [uses, setUses] = useState(0);
  const [showPaywall, setShowPaywall] = useState(false);
  const [isPro, setIsPro] = useState(false);

  useEffect(() => {
    const savedUses = parseInt(localStorage.getItem("textai_uses") || "0");
    const proStatus = localStorage.getItem("textai_pro") === "true";
    setUses(savedUses);
    setIsPro(proStatus);
  }, []);

  const usesLeft = Math.max(0, FREE_LIMIT - uses);
  const fillPct = Math.min(100, (uses / FREE_LIMIT) * 100);

  const generate = async () => {
    if (!message.trim()) return;

    if (!isPro && uses >= FREE_LIMIT) {
      setShowPaywall(true);
      return;
    }

    setLoading(true);
    setError("");
    setReplies([]);

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true"
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{
            role: "user",
            content: `You are a witty texting assistant. Someone received this text message and needs help replying.

Message received: "${message}"
Context: ${context}
Desired tone: ${tone}

Generate exactly 3 different reply options. Each should feel natural and human, not robotic.
Respond ONLY in this JSON format, no markdown, no explanation:
{
  "replies": [
    {"label": "Reply 1", "text": "..."},
    {"label": "Reply 2", "text": "..."},
    {"label": "Reply 3", "text": "..."}
  ]
}`
          }]
        })
      });

      const data = await response.json();
      const raw = data.content.map(i => i.text || "").join("");
      const clean = raw.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      setReplies(parsed.replies);

      const newUses = uses + 1;
      setUses(newUses);
      localStorage.setItem("textai_uses", newUses.toString());

      if (!isPro && newUses >= FREE_LIMIT) {
        setTimeout(() => setShowPaywall(true), 1500);
      }
    } catch (e) {
      setError("Something went wrong. Check your API key or try again.");
    } finally {
      setLoading(false);
    }
  };

  const copyText = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Simulate pro unlock (replace with real Stripe webhook in production)
  const handleUpgrade = () => {
    window.open(STRIPE_PAYMENT_LINK, "_blank");
  };

  return (
    <>
      <style>{STYLES}</style>
      <div className="app">

        {/* PAYWALL MODAL */}
        {showPaywall && (
          <div className="paywall-overlay">
            <div className="paywall-card">
              <div className="paywall-emoji">🔒</div>
              <div className="paywall-title">You're out of free replies</div>
              <div className="paywall-desc">
                You've used all {FREE_LIMIT} free replies. Upgrade to Pro for unlimited access.
              </div>
              <div className="paywall-price">$4.99 <span>/ month</span></div>
              <ul className="paywall-features">
                <li>Unlimited reply generations</li>
                <li>All tones & contexts unlocked</li>
                <li>Cancel anytime</li>
              </ul>
              <a className="btn-upgrade" href={STRIPE_PAYMENT_LINK} target="_blank" rel="noreferrer">
                ✦ Upgrade to Pro
              </a>
              <button className="paywall-dismiss" onClick={() => setShowPaywall(false)}>
                Maybe later
              </button>
            </div>
          </div>
        )}

        <div className="header">
          <div className="logo">TextAI ✦ {isPro && <span className="pro-badge">PRO</span>}</div>
          <div className="tagline">Paste any text. Get perfect replies instantly.</div>
        </div>

        {/* USAGE BAR */}
        {!isPro && (
          <div className="uses-bar">
            <div className="uses-track">
              <div className="uses-fill" style={{ width: `${fillPct}%` }} />
            </div>
            <div className="uses-text">
              <span>{usesLeft}</span> free {usesLeft === 1 ? "reply" : "replies"} left
            </div>
          </div>
        )}

        <div className="card">
          <div className="label">Who texted you?</div>
          <div className="context-row">
            {CONTEXTS.map(c => (
              <button key={c} className={`chip ${context === c ? "active" : ""}`} onClick={() => setContext(c)}>{c}</button>
            ))}
          </div>

          <div className="label">Their message</div>
          <textarea
            className="textarea"
            rows={4}
            placeholder="Paste or type the message you received..."
            value={message}
            onChange={e => setMessage(e.target.value)}
          />

          <div className="label" style={{ marginTop: 16 }}>Your vibe</div>
          <div className="tone-row">
            {TONES.map(t => (
              <button key={t} className={`tone-chip ${tone === t ? "active" : ""}`} onClick={() => setTone(t)}>{t}</button>
            ))}
          </div>

          <button className="btn" onClick={generate} disabled={loading || !message.trim()}>
            {loading ? "Generating..." : "✦ Generate Replies"}
          </button>

          {!isPro && usesLeft <= 2 && usesLeft > 0 && (
            <a className="btn-upgrade" href={STRIPE_PAYMENT_LINK} target="_blank" rel="noreferrer">
              ⚡ Upgrade — Unlimited for $4.99/mo
            </a>
          )}
        </div>

        {loading && (
          <div className="loading">
            <div className="dot" /><div className="dot" /><div className="dot" />
            <span>Crafting your replies...</span>
          </div>
        )}

        {error && <div className="error">{error}</div>}

        {replies.length > 0 && (
          <div className="card">
            <div className="label" style={{ marginBottom: 16 }}>Pick your reply</div>
            <div className="replies-grid">
              {replies.map((r, i) => (
                <div key={i} className="reply-card" onClick={() => copyText(r.text)}>
                  <div className="reply-label">Option {i + 1}</div>
                  <div className="reply-text">{r.text}</div>
                  <div className="copy-hint">tap to copy</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {copied && <div className="copied-toast">✓ Copied to clipboard!</div>}
      </div>
    </>
  );
}
