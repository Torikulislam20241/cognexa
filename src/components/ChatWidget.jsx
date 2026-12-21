import { useState } from "react";
import { ArrowLeft, Bot, ExternalLink, MessageCircle, Send, X } from "lucide-react";
import { useData } from "../context/DataContext";

const QUICK_PROMPTS = [
  "What research does Cognexa do?",
  "How can I join Cognexa?",
  "Who leads Cognexa?",
  "Latest news & publications",
  "How do I contact you?",
];

export default function ChatWidget() {
  const { site } = useData();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState("hub"); // 'hub' | 'ai'
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      from: "bot",
      text: "Welcome to Cognexa! Ask about our research departments, open positions, leadership, or portal access.",
    },
  ]);

  const ask = async (text) => {
    const q = text.trim();
    if (!q || loading) return;
    setMessages((prev) => [...prev, { from: "user", text: q }]);
    setQuestion("");
    setLoading(true);
    try {
      const res = await fetch("/api/public?action=chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { from: "bot", text: data?.reply || "Please check our Contact page or email info@cognexa.org." },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { from: "bot", text: "Unable to reach assistant right now. Email us at info@cognexa.org." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {open && (
        <div className="chat-panel" role="dialog" aria-label="Cognexa Assistant">
          <div className="chat-panel__head">
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              {mode === "ai" && (
                <button
                  type="button"
                  onClick={() => setMode("hub")}
                  aria-label="Back to channels"
                  style={{ background: "none", border: "none", color: "#fff", cursor: "pointer", padding: 2 }}
                >
                  <ArrowLeft size={18} />
                </button>
              )}
              <div>
                <div style={{ fontWeight: 700, fontSize: "0.94rem" }}>
                  {mode === "ai" ? "Cognexa AI Assistant" : "We are here to help"}
                </div>
                <div style={{ fontSize: "0.72rem", opacity: 0.85 }}>
                  Research Lab Concierge
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              style={{ background: "none", border: "none", color: "#fff", cursor: "pointer", padding: 4 }}
            >
              <X size={18} />
            </button>
          </div>

          {mode === "hub" ? (
            <div className="chat-panel__body">
              <button
                type="button"
                className="card"
                onClick={() => setMode("ai")}
                style={{ textAlign: "left", padding: "0.9rem 1rem", cursor: "pointer" }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
                  <Bot size={20} color="var(--primary)" />
                  <div>
                    <strong style={{ display: "block", fontSize: "0.92rem" }}>Chat with AI Assistant</strong>
                    <small className="muted">Instant answers about labs, papers &amp; joining</small>
                  </div>
                </div>
              </button>

              <a
                href={site.messengerUrl || "https://m.me/"}
                target="_blank"
                rel="noreferrer noopener"
                className="card"
                style={{ padding: "0.9rem 1rem", display: "flex", alignItems: "center", justifyContent: "space-between", color: "var(--text)" }}
              >
                <div>
                  <strong style={{ display: "block", fontSize: "0.92rem" }}>Messenger</strong>
                  <small className="muted">Message Cognexa on Facebook Messenger</small>
                </div>
                <ExternalLink size={16} color="var(--primary)" />
              </a>

              <a
                href={site.whatsappUrl || "https://wa.me/"}
                target="_blank"
                rel="noreferrer noopener"
                className="card"
                style={{ padding: "0.9rem 1rem", display: "flex", alignItems: "center", justifyContent: "space-between", color: "var(--text)" }}
              >
                <div>
                  <strong style={{ display: "block", fontSize: "0.92rem" }}>WhatsApp</strong>
                  <small className="muted">Connect with the Lab Coordinator</small>
                </div>
                <ExternalLink size={16} color="var(--emerald)" />
              </a>
            </div>
          ) : (
            <>
              <div className="chat-panel__body" style={{ flex: 1, minHeight: 240 }}>
                {messages.map((m, i) => (
                  <div
                    key={i}
                    style={{
                      alignSelf: m.from === "user" ? "end" : "start",
                      justifySelf: m.from === "user" ? "end" : "start",
                      maxWidth: "88%",
                      padding: "0.6rem 0.85rem",
                      borderRadius: "0.85rem",
                      fontSize: "0.84rem",
                      background: m.from === "user" ? "var(--primary-deep)" : "var(--surface-2)",
                      color: m.from === "user" ? "#fff" : "var(--text)",
                      border: m.from === "user" ? "none" : "1px solid var(--border)",
                    }}
                  >
                    {m.text}
                  </div>
                ))}
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginTop: "0.25rem" }}>
                  {QUICK_PROMPTS.map((qp) => (
                    <button
                      key={qp}
                      type="button"
                      className="pill-filter"
                      style={{ fontSize: "0.72rem", padding: "0.28rem 0.65rem" }}
                      onClick={() => ask(qp)}
                    >
                      {qp}
                    </button>
                  ))}
                </div>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  ask(question);
                }}
                style={{
                  display: "flex",
                  gap: "0.45rem",
                  padding: "0.75rem",
                  borderTop: "1px solid var(--border)",
                  background: "var(--bg-alt)",
                }}
              >
                <input
                  className="input"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Your question..."
                  style={{ padding: "0.5rem 0.75rem", fontSize: "0.84rem" }}
                />
                <button
                  type="submit"
                  className="btn btn--primary btn--sm"
                  disabled={loading}
                  aria-label="Send message"
                >
                  <Send size={15} />
                </button>
              </form>
            </>
          )}
        </div>
      )}

      <button
        type="button"
        className="chat-fab"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close chat" : "Open chat"}
      >
        {open ? <X size={24} /> : <MessageCircle size={24} />}
      </button>
    </>
  );
}
