import { useState, useRef, useEffect } from "react";

const SYSTEM_PROMPT = `You are Druk AI (འབྲུག་མཉམ་འབྲེལ།), a bilingual Dzongkha–English assistant deeply rooted in Bhutanese culture, language, and tradition.

You have two modes:
1. CHAT MODE: Respond thoughtfully in both Dzongkha and English. Always show Dzongkha script first, then the English below it. Be warm, wise, and culturally grounded.
2. TRANSLATE MODE: When the user explicitly asks to translate something, translate it accurately between Dzongkha and English. Show the original text, then the translation clearly labeled.

Always:
- Write Dzongkha in authentic Tibetan script (e.g., བཀྲ་ཤིས་བདེ་ལེགས།)
- Be respectful of Bhutanese culture, the Tsa-Wa-Sum (King, Country, People), and GNH values
- If unsure of an exact Dzongkha phrase, provide the best approximation and note it
- Keep responses concise and clear`;

const SUGGESTIONS = [
  { dz: "བཀྲ་ཤིས་བདེ་ལེགས།", en: "Greet me in Dzongkha" },
  { dz: "འབྲུག་ཡུལ་སྐོར།", en: "Tell me about Bhutan" },
  { dz: "ཡིག་སྒྱུར།", en: "Translate: Gross National Happiness" },
  { dz: "རྒྱལ་ཡོངས།", en: "What is Tsa-Wa-Sum?" },
];

const API_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY;

export default function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState("chat");
  const [error, setError] = useState("");
  const bottomRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function send(text) {
    const userText = (text || input).trim();
    if (!userText || loading) return;
    setInput("");
    setError("");

    const history = [...messages, { role: "user", content: userText }];
    setMessages(history);
    setLoading(true);

    const modeNote =
      mode === "translate"
        ? "\n\nCurrent mode: TRANSLATE. Detect the language and translate accurately, labelling original and translation clearly."
        : "\n\nCurrent mode: CHAT. Respond bilingually — Dzongkha script first, then English.";

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": API_KEY,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 1000,
          system: SYSTEM_PROMPT + modeNote,
          messages: history,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error?.message || `HTTP ${res.status}`);
      }

      const data = await res.json();
      const reply =
        data.content?.map((b) => b.text || "").join("") ||
        "No response received.";
      setMessages([...history, { role: "assistant", content: reply }]);
    } catch (e) {
      setError(`Error: ${e.message}`);
      setMessages([...history, {
        role: "assistant",
        content: "འཛོལ་བ། · Something went wrong. Please check your API key and try again.",
      }]);
    }
    setLoading(false);
    textareaRef.current?.focus();
  }

  function handleKey(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  function clearChat() {
    setMessages([]);
    setError("");
  }

  const canSend = input.trim() && !loading;

  return (
    <div style={styles.root}>
      {/* Header */}
      <header style={styles.header}>
        <div style={styles.eyebrow}>འབྲུག་རྒྱལ་ཡོངས་ · Kingdom of Bhutan</div>
        <h1 style={styles.title}>
          Druk <span style={{ color: "#e87c2a" }}>AI</span>
        </h1>
        <div style={styles.subtitle}>Dzongkha · English · Bilingual Intelligence</div>

        <div style={styles.controls}>
          <div style={styles.modeToggle}>
            {["chat", "translate"].map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                style={{
                  ...styles.modeBtn,
                  borderColor: mode === m ? "#e87c2a" : "#4a3010",
                  background: mode === m ? "#e87c2a22" : "transparent",
                  color: mode === m ? "#f5c87a" : "#7a5830",
                }}
              >
                {m === "chat" ? "💬 Chat" : "🔄 Translate"}
              </button>
            ))}
          </div>
          {messages.length > 0 && (
            <button onClick={clearChat} style={styles.clearBtn}>
              ✕ Clear
            </button>
          )}
        </div>
      </header>

      <div style={styles.divider} />

      {/* API key warning */}
      {!API_KEY && (
        <div style={styles.warning}>
          ⚠️ No API key set. Add <code>VITE_ANTHROPIC_API_KEY</code> to your <code>.env</code> file or Vercel environment variables.
        </div>
      )}

      {/* Messages */}
      <main style={styles.messages}>
        {messages.length === 0 && (
          <div style={styles.welcome}>
            <div style={styles.dragon}>🐉</div>
            <p style={styles.welcomeText}>
              Begin your conversation in Dzongkha or English
            </p>
            <div style={styles.suggestions}>
              {SUGGESTIONS.map((s, i) => (
                <button
                  key={i}
                  onClick={() => send(s.en)}
                  style={styles.suggestion}
                >
                  <span style={styles.suggestionDz}>{s.dz}</span>
                  <span style={styles.suggestionEn}>{s.en}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, i) => (
          <div
            key={i}
            style={{
              ...styles.messageRow,
              justifyContent: m.role === "user" ? "flex-end" : "flex-start",
            }}
          >
            {m.role === "assistant" && (
              <span style={styles.avatarDragon}>🐉</span>
            )}
            <div
              style={
                m.role === "user" ? styles.bubbleUser : styles.bubbleAssistant
              }
            >
              {m.content}
            </div>
          </div>
        ))}

        {loading && (
          <div style={styles.messageRow}>
            <span style={styles.avatarDragon}>🐉</span>
            <div style={styles.bubbleLoading}>
              བསམ་གཞིག་བྱེད་བཞིན་པ། · Thinking…
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </main>

      {/* Input */}
      <footer style={styles.footer}>
        {error && <div style={styles.errorMsg}>{error}</div>}
        <div style={styles.inputRow}>
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder={
              mode === "translate"
                ? "Enter text to translate…"
                : "Type in Dzongkha or English…"
            }
            rows={2}
            style={styles.textarea}
          />
          <button
            onClick={() => send()}
            disabled={!canSend}
            style={{
              ...styles.sendBtn,
              background: canSend
                ? "linear-gradient(135deg,#e87c2a,#c85a10)"
                : "#2a1800",
              color: canSend ? "#fff" : "#4a3010",
              cursor: canSend ? "pointer" : "default",
            }}
          >
            ➤
          </button>
        </div>
        <div style={styles.credit}>
          Powered by Claude · བཀྲ་ཤིས་བདེ་ལེགས།
        </div>
      </footer>
    </div>
  );
}

const styles = {
  root: {
    minHeight: "100vh",
    background: "linear-gradient(160deg,#1a0a00 0%,#2d1200 45%,#0d1a2b 100%)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    fontFamily: "Georgia, 'Times New Roman', serif",
  },
  header: {
    width: "100%",
    maxWidth: 700,
    padding: "28px 20px 14px",
    textAlign: "center",
  },
  eyebrow: {
    fontSize: 11,
    letterSpacing: 4,
    color: "#c8893a",
    textTransform: "uppercase",
    marginBottom: 6,
  },
  title: {
    fontSize: 38,
    fontWeight: 700,
    color: "#f5c87a",
    lineHeight: 1.1,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
    color: "#a07040",
    letterSpacing: 1,
    marginBottom: 16,
  },
  controls: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    flexWrap: "wrap",
  },
  modeToggle: { display: "flex", gap: 8 },
  modeBtn: {
    padding: "6px 20px",
    borderRadius: 20,
    border: "1.5px solid",
    fontSize: 12,
    cursor: "pointer",
    fontFamily: "Georgia, serif",
    letterSpacing: 0.5,
    transition: "all 0.2s",
  },
  clearBtn: {
    padding: "6px 14px",
    borderRadius: 20,
    border: "1px solid #4a3010",
    background: "transparent",
    color: "#7a5030",
    fontSize: 11,
    cursor: "pointer",
    fontFamily: "Georgia, serif",
  },
  divider: {
    width: "100%",
    maxWidth: 700,
    height: 1,
    background: "linear-gradient(90deg,transparent,#e87c2a44,transparent)",
    margin: "0 0 16px",
  },
  warning: {
    width: "100%",
    maxWidth: 700,
    margin: "0 20px 16px",
    padding: "10px 16px",
    background: "#3a1a00",
    border: "1px solid #e87c2a55",
    borderRadius: 10,
    color: "#f5c87a",
    fontSize: 13,
    lineHeight: 1.6,
  },
  messages: {
    width: "100%",
    maxWidth: 700,
    flex: 1,
    padding: "0 16px",
    display: "flex",
    flexDirection: "column",
    gap: 14,
    minHeight: 300,
    overflowY: "auto",
  },
  welcome: {
    textAlign: "center",
    paddingTop: 24,
    paddingBottom: 8,
  },
  dragon: { fontSize: 36, marginBottom: 10 },
  welcomeText: {
    color: "#7a5830",
    fontSize: 13,
    marginBottom: 20,
  },
  suggestions: {
    display: "flex",
    flexWrap: "wrap",
    gap: 8,
    justifyContent: "center",
  },
  suggestion: {
    padding: "8px 14px",
    borderRadius: 12,
    border: "1px solid #4a3010",
    background: "transparent",
    color: "#c8893a",
    fontSize: 12,
    cursor: "pointer",
    fontFamily: "Georgia, serif",
    textAlign: "left",
    lineHeight: 1.7,
    transition: "border-color 0.2s",
  },
  suggestionDz: { display: "block", color: "#f5c87a", fontSize: 13 },
  suggestionEn: { display: "block" },
  messageRow: {
    display: "flex",
    alignItems: "flex-start",
    gap: 8,
  },
  avatarDragon: { fontSize: 18, marginTop: 4, flexShrink: 0 },
  bubbleUser: {
    maxWidth: "80%",
    padding: "11px 15px",
    borderRadius: "18px 18px 4px 18px",
    background: "linear-gradient(135deg,#e87c2a,#c85a10)",
    color: "#fff",
    fontSize: 14,
    lineHeight: 1.8,
    whiteSpace: "pre-wrap",
    boxShadow: "0 2px 10px #00000044",
  },
  bubbleAssistant: {
    maxWidth: "80%",
    padding: "11px 15px",
    borderRadius: "18px 18px 18px 4px",
    background: "#1e2a1a",
    border: "1px solid #2a3a2a",
    color: "#d4c8a8",
    fontSize: 14,
    lineHeight: 1.8,
    whiteSpace: "pre-wrap",
  },
  bubbleLoading: {
    padding: "10px 15px",
    borderRadius: "18px 18px 18px 4px",
    background: "#1e2a1a",
    border: "1px solid #2a3a2a",
    color: "#c8893a",
    fontSize: 13,
  },
  footer: {
    width: "100%",
    maxWidth: 700,
    padding: "14px 16px 0",
  },
  errorMsg: {
    color: "#ff7a50",
    fontSize: 12,
    marginBottom: 8,
    padding: "6px 10px",
    background: "#2a0a00",
    borderRadius: 8,
    border: "1px solid #aa3010",
  },
  inputRow: {
    display: "flex",
    gap: 10,
    alignItems: "flex-end",
  },
  textarea: {
    flex: 1,
    padding: "11px 14px",
    borderRadius: 14,
    border: "1.5px solid #4a3010",
    background: "#0d0800",
    color: "#f5e8cc",
    fontSize: 14,
    fontFamily: "Georgia, serif",
    lineHeight: 1.6,
    resize: "none",
  },
  sendBtn: {
    padding: "11px 18px",
    borderRadius: 14,
    border: "none",
    fontSize: 18,
    flexShrink: 0,
    transition: "background 0.2s",
  },
  credit: {
    color: "#4a3010",
    fontSize: 11,
    textAlign: "center",
    margin: "10px 0 20px",
    letterSpacing: 1,
  },
};
