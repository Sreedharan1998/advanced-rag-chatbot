import { useState, useRef, useEffect, useMemo } from "react";
import axios from "axios";

interface Message {
  role: "user" | "assistant";
  content: string;
  sources?: string[];
}

// ---------------- Rotating globe with country routes ----------------
const ROUTE_POINTS = [
  { name: "USA", top: 32, left: 22 },
  { name: "CANADA", top: 18, left: 28 },
  { name: "MEXICO", top: 45, left: 20 },
  { name: "INDIA", top: 42, left: 68 },
  { name: "UK", top: 20, left: 48 },
  { name: "AUSTRALIA", top: 68, left: 78 },
];

const ROUTES = [
  [0, 3],
  [1, 4],
  [2, 5],
];

function Globe({ size = 420 }: { size?: number }) {
  const continentDots = useMemo(() => {
    return Array.from({ length: 140 }, () => ({
      top: Math.random() * 100,
      left: Math.random() * 100,
      size: Math.random() * 1.5 + 0.5,
    }));
  }, []);

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      {/* Outer glow */}
      <div
        className="absolute inset-0 rounded-full blur-2xl opacity-40"
        style={{
          background:
            "radial-gradient(circle at 35% 35%, #ff8a3d 0%, transparent 55%)",
        }}
      />

      {/* Orbit ring */}
      <div
        className="absolute inset-[-30px] rounded-full border border-orange-400/20"
        style={{ animation: "spin-orbit 20s linear infinite" }}
      />
      <span
        className="absolute w-1.5 h-1.5 rounded-full bg-white"
        style={{
          top: "10%",
          left: "50%",
          animation: "spin-orbit 20s linear infinite",
          transformOrigin: `0px ${size / 2 + 30}px`,
        }}
      />

      {/* Planet body */}
      <div
        className="absolute inset-0 rounded-full overflow-hidden"
        style={{
          background:
            "radial-gradient(circle at 30% 30%, #1e3a8a 0%, #0a1128 55%, #000000 100%)",
          boxShadow:
            "inset -20px -20px 60px rgba(0,0,0,0.8), inset 20px 20px 60px rgba(255,138,61,0.15)",
        }}
      >
        {/* Rim light */}
        <div
          className="absolute inset-0 rounded-full"
          style={{ boxShadow: "inset 12px 12px 40px rgba(255,138,61,0.5)" }}
        />

        {/* Slowly rotating continent dot clusters */}
        <div
          className="absolute inset-0"
          style={{ animation: "spin-globe 60s linear infinite" }}
        >
          {continentDots.map((d, i) => (
            <span
              key={i}
              className="absolute rounded-full bg-white/40"
              style={{
                top: `${d.top}%`,
                left: `${d.left}%`,
                width: `${d.size}px`,
                height: `${d.size}px`,
              }}
            />
          ))}

          {/* Route arc lines (SVG) */}
          <svg
            className="absolute inset-0 w-full h-full"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            {ROUTES.map(([a, b], i) => {
              const p1 = ROUTE_POINTS[a];
              const p2 = ROUTE_POINTS[b];
              const midX = (p1.left + p2.left) / 2;
              const midY = Math.min(p1.top, p2.top) - 15;
              return (
                <path
                  key={i}
                  d={`M ${p1.left} ${p1.top} Q ${midX} ${midY} ${p2.left} ${p2.top}`}
                  fill="none"
                  stroke="#ff8a3d"
                  strokeWidth="0.4"
                  strokeDasharray="2 2"
                  opacity="0.8"
                >
                  <animate
                    attributeName="stroke-dashoffset"
                    from="20"
                    to="0"
                    dur="2s"
                    repeatCount="indefinite"
                  />
                </path>
              );
            })}
          </svg>

          {/* Country markers + labels */}
          {ROUTE_POINTS.map((p, i) => (
            <div
              key={i}
              className="absolute flex flex-col items-center"
              style={{ top: `${p.top}%`, left: `${p.left}%` }}
            >
              <span className="absolute w-1.5 h-1.5 rounded-full bg-orange-400 animate-ping" />
              <span className="w-1.5 h-1.5 rounded-full bg-orange-400" />
              <span className="mt-1 whitespace-nowrap text-[9px] uppercase tracking-wide text-white/80 bg-black/60 px-1.5 py-0.5 rounded">
                {p.name}
              </span>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes spin-globe {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes spin-orbit {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

// ---------------- Starfield background ----------------
function StarField() {
  const stars = useMemo(
    () =>
      Array.from({ length: 80 }, () => ({
        top: Math.random() * 100,
        left: Math.random() * 100,
        size: Math.random() * 2 + 0.5,
        delay: Math.random() * 5,
      })),
    []
  );

  return (
    <div className="fixed inset-0 -z-10 bg-black overflow-hidden">
      {stars.map((s, i) => (
        <div
          key={i}
          className="absolute rounded-full bg-white animate-pulse"
          style={{
            top: `${s.top}%`,
            left: `${s.left}%`,
            width: `${s.size}px`,
            height: `${s.size}px`,
            animationDelay: `${s.delay}s`,
            animationDuration: "3s",
          }}
        />
      ))}
    </div>
  );
}

// ---------------- Fade-in-on-scroll wrapper ----------------
function Reveal({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setVisible(true);
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
      }`}
    >
      {children}
    </div>
  );
}

// ---------------- Reusable left info panel ----------------
function InfoPanel() {
  return (
    <div className="hidden lg:flex flex-col justify-center max-w-xs">
      <p className="uppercase tracking-widest text-xs text-orange-400 mb-3">
        Document Intelligence
      </p>
      <h2 className="text-2xl font-bold uppercase tracking-tight mb-4">
        What is
        <br />
        Advance RAG?
      </h2>
      <p className="text-sm text-gray-400 leading-relaxed mb-6">
        Advance RAG combines a language model with real-time search over
        your own documents — retrieving the most relevant passages and
        grounding every answer in that content, instead of guessing from
        memory.
      </p>
      <ul className="space-y-2.5">
        <li className="flex gap-2 text-xs text-gray-400">
          <span className="text-orange-400 font-bold">→</span>
          Accurate, source-cited answers
        </li>
        <li className="flex gap-2 text-xs text-gray-400">
          <span className="text-orange-400 font-bold">→</span>
          Fast inference via Groq &amp; Gemini
        </li>
        <li className="flex gap-2 text-xs text-gray-400">
          <span className="text-orange-400 font-bold">→</span>
          Private, auth-protected documents
        </li>
      </ul>
    </div>
  );
}

// ---------------- Landing page ----------------
function LandingPage({ onLogin }: { onLogin: (token: string) => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);
  const loginRef = useRef<HTMLDivElement | null>(null);

  const scrollToLogin = () => {
    loginRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleLogin = async () => {
    setError("");
    setLoggingIn(true);
    try {
      const res = await axios.post("http://127.0.0.1:8000/login", {
        username,
        password,
      });
      localStorage.setItem("admin_token", res.data.token);
      onLogin(res.data.token);
    } catch {
      setError("Invalid username or password");
    }
    setLoggingIn(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleLogin();
  };

  return (
    <div className="relative bg-black text-white min-h-screen">
      <StarField />

      <div className="fixed top-0 left-0 right-0 z-20 flex items-center justify-between px-10 py-6 bg-black/60 backdrop-blur-md border-b border-white/10">
        <span className="font-bold tracking-widest text-lg uppercase">
          Advance&nbsp;Rag
        </span>
        <button
          onClick={scrollToLogin}
          className="bg-white text-black px-6 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wide hover:bg-gray-200 transition-colors"
        >
          Work With Us
        </button>
      </div>

      <section className="min-h-screen flex items-center px-10 pt-24">
        <div className="flex-1 max-w-2xl">
          <Reveal>
            <p className="uppercase tracking-widest text-xs text-orange-400 mb-4">
              Document Intelligence
            </p>
            <h1 className="text-6xl md:text-7xl font-bold uppercase leading-[0.95] tracking-tight">
              Every
              <br />
              Question
              <br />
              Answered
            </h1>
            <p className="text-gray-400 mt-8 max-w-md leading-relaxed">
              Advance RAG combines retrieval and generation, unified across
              your documents under one intelligent assistant.
            </p>
            <div className="flex gap-4 mt-10">
              <button
                onClick={scrollToLogin}
                className="bg-white text-black px-7 py-3 rounded-full text-xs font-semibold uppercase tracking-wide hover:bg-gray-200 transition-colors"
              >
                Talk With Us
              </button>
              <button
                onClick={scrollToLogin}
                className="border border-white/30 text-white px-7 py-3 rounded-full text-xs font-semibold uppercase tracking-wide hover:bg-white/10 transition-colors"
              >
                Get Started
              </button>
            </div>
          </Reveal>
        </div>

        <div className="hidden lg:flex flex-1 items-center justify-center">
          <Globe size={560} />
        </div>
      </section>

      <section className="min-h-screen flex flex-col items-center justify-center px-10 border-t border-white/10">
        <div className="max-w-3xl mx-auto">
          <Reveal>
            <p className="uppercase tracking-widest text-xs text-orange-400 mb-4 text-center">
              What is it
            </p>
            <h2 className="text-3xl md:text-4xl font-bold uppercase tracking-tight text-center mb-6">
              What is Advance RAG?
            </h2>
            <p className="text-gray-400 leading-relaxed text-center max-w-2xl mx-auto">
              Advance RAG (Retrieval-Augmented Generation) pairs a language
              model with real-time search over your own documents. Instead of
              answering from memory alone, it retrieves the most relevant
              passages from your uploaded files and grounds every response in
              that content — reducing hallucination and giving you
              traceable, source-cited answers.
            </p>
          </Reveal>

          <Reveal>
            <div className="grid md:grid-cols-3 gap-6 mt-16">
              <div className="border border-white/10 rounded-2xl p-6 bg-white/5">
                <p className="text-2xl font-bold text-orange-400 mb-2">01</p>
                <h3 className="font-semibold uppercase text-sm tracking-wide mb-2">
                  Upload
                </h3>
                <p className="text-sm text-gray-400">
                  PDF, DOCX, TXT, or Markdown files are parsed, chunked, and
                  embedded automatically.
                </p>
              </div>
              <div className="border border-white/10 rounded-2xl p-6 bg-white/5">
                <p className="text-2xl font-bold text-orange-400 mb-2">02</p>
                <h3 className="font-semibold uppercase text-sm tracking-wide mb-2">
                  Retrieve
                </h3>
                <p className="text-sm text-gray-400">
                  Your question is matched against document embeddings to
                  find the most relevant passages.
                </p>
              </div>
              <div className="border border-white/10 rounded-2xl p-6 bg-white/5">
                <p className="text-2xl font-bold text-orange-400 mb-2">03</p>
                <h3 className="font-semibold uppercase text-sm tracking-wide mb-2">
                  Answer
                </h3>
                <p className="text-sm text-gray-400">
                  The model generates a grounded answer, citing the exact
                  source document used.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="min-h-screen flex flex-col items-center justify-center px-10 border-t border-white/10">
        <div className="max-w-3xl mx-auto">
          <Reveal>
            <p className="uppercase tracking-widest text-xs text-orange-400 mb-4 text-center">
              Why this approach
            </p>
            <h2 className="text-3xl md:text-4xl font-bold uppercase tracking-tight text-center mb-10">
              Why we built it this way
            </h2>
          </Reveal>

          <Reveal>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="border border-white/10 rounded-2xl p-6 bg-white/5">
                <h3 className="font-semibold mb-2 uppercase text-sm tracking-wide">
                  Accuracy over guesswork
                </h3>
                <p className="text-sm text-gray-400">
                  Answers are grounded in your actual documents instead of
                  general training data, minimizing fabricated responses.
                </p>
              </div>
              <div className="border border-white/10 rounded-2xl p-6 bg-white/5">
                <h3 className="font-semibold mb-2 uppercase text-sm tracking-wide">
                  Full transparency
                </h3>
                <p className="text-sm text-gray-400">
                  Every answer lists the exact source document it was pulled
                  from, so you can verify it yourself.
                </p>
              </div>
              <div className="border border-white/10 rounded-2xl p-6 bg-white/5">
                <h3 className="font-semibold mb-2 uppercase text-sm tracking-wide">
                  Fast, low-latency inference
                </h3>
                <p className="text-sm text-gray-400">
                  Powered by Groq and Gemini for near-instant responses, even
                  on longer documents.
                </p>
              </div>
              <div className="border border-white/10 rounded-2xl p-6 bg-white/5">
                <h3 className="font-semibold mb-2 uppercase text-sm tracking-wide">
                  Private by design
                </h3>
                <p className="text-sm text-gray-400">
                  Documents are processed locally and access is restricted
                  behind admin authentication.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section
        ref={loginRef}
        className="min-h-screen flex flex-col items-center justify-center px-6 border-t border-white/10"
      >
        <Reveal>
          <div className="w-full max-w-sm border border-white/10 rounded-2xl p-8 bg-white/5 backdrop-blur-sm">
            <h2 className="text-xl font-bold uppercase tracking-wide mb-1 text-center">
              Admin Login
            </h2>
            <p className="text-xs text-gray-400 text-center mb-6">
              Sign in to upload documents and start chatting
            </p>
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onKeyDown={handleKeyPress}
              className="w-full bg-black/40 border border-white/15 rounded-full px-4 py-2.5 mb-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-400/40"
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={handleKeyPress}
              className="w-full bg-black/40 border border-white/15 rounded-full px-4 py-2.5 mb-4 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-400/40"
            />
            {error && (
              <p className="text-red-400 text-xs mb-3 text-center">{error}</p>
            )}
            <button
              onClick={handleLogin}
              disabled={loggingIn}
              className="w-full bg-white text-black rounded-full py-2.5 text-sm font-semibold uppercase tracking-wide hover:bg-gray-200 transition-colors disabled:opacity-50"
            >
              {loggingIn ? "Signing in..." : "Sign In"}
            </button>
          </div>
        </Reveal>
      </section>

      <footer className="border-t border-white/10 py-8 text-center text-xs text-gray-500 uppercase tracking-wide">
        Advance Rag — Document Intelligence Platform
      </footer>
    </div>
  );
}

// ---------------- Upload screen ----------------
function UploadScreen({ onUploaded }: { onUploaded: (filename: string) => void }) {
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState("");
  const [existingDocs, setExistingDocs] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    axios
      .get("http://127.0.0.1:8000/documents")
      .then((res) => {
        if (!cancelled) setExistingDocs(res.data.documents);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const doUpload = async (file: File) => {
    setUploading(true);
    setStatus(`Uploading ${file.name}...`);

    const formData = new FormData();
    formData.append("file", file);
    const token = localStorage.getItem("admin_token");

    try {
      const res = await axios.post("http://127.0.0.1:8000/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`,
        },
      });
      setStatus(`Indexed — ${res.data.num_chunks} chunks ready`);
      setTimeout(() => onUploaded(res.data.filename), 500);
    } catch (err) {
      setStatus("Upload failed — check backend is running and you are logged in");
      console.error(err);
      setUploading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (existingDocs.includes(file.name)) {
      const openExisting = confirm(
        `"${file.name}" is already uploaded and indexed. Open it instead of re-uploading?`
      );
      if (openExisting) {
        onUploaded(file.name);
        return;
      }
    }
    doUpload(file);
  };

  return (
    <div className="relative min-h-screen bg-black text-white">
      <StarField />

      <div className="flex items-center justify-between px-10 py-6 border-b border-white/10 bg-black/60 backdrop-blur-md">
        <span className="font-bold tracking-widest text-lg uppercase">
          Advance&nbsp;Rag
        </span>
        <label className="flex items-center gap-2 bg-white text-black px-6 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wide cursor-pointer hover:bg-gray-200 transition-colors">
          <input
            type="file"
            accept=".pdf,.docx,.txt,.md"
            onChange={handleFileUpload}
            disabled={uploading}
            className="hidden"
          />
          {uploading ? "Uploading..." : "Upload Document"}
        </label>
      </div>

      <div className="flex items-center justify-between px-10 py-20 gap-10 min-h-[calc(100vh-89px)]">
        <InfoPanel />

        <div className="flex-1 flex flex-col items-center justify-center text-center">
          <h1 className="text-4xl md:text-6xl font-bold uppercase tracking-tight leading-tight max-w-2xl text-white">
            Upload a document
            <br />
            to begin
          </h1>
          <p className="text-gray-400 mt-6 max-w-md">
            PDF, DOCX, TXT, or Markdown — your document will be indexed and
            ready to query in seconds.
          </p>

          {status && (
            <p className="mt-8 text-sm text-white bg-white/10 border border-white/10 px-4 py-2 rounded-full">
              {status}
            </p>
          )}

          {existingDocs.length > 0 && (
            <div className="mt-10 max-w-md w-full">
              <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">
                Previously uploaded
              </p>
              <div className="flex flex-col gap-2">
                {existingDocs.map((doc) => (
                  <button
                    key={doc}
                    onClick={() => onUploaded(doc)}
                    className="border border-white/10 rounded-full px-4 py-2 text-sm text-white hover:bg-white/10 transition-colors bg-white/5"
                  >
                    {doc}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="hidden lg:flex items-center justify-center">
          <Globe size={340} />
        </div>
      </div>
    </div>
  );
}

// ---------------- Chat screen ----------------
function ChatScreen({ filename }: { filename: string }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [modelProvider, setModelProvider] = useState("groq");
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage: Message = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const res = await axios.post("http://127.0.0.1:8000/chat", {
        message: input,
        top_k: 3,
        model_provider: modelProvider,
      });
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: res.data.reply,
          sources: res.data.sources,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Error: could not reach backend" },
      ]);
      console.error(err);
    }
    setLoading(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") sendMessage();
  };

  return (
    <div className="relative min-h-screen bg-black text-white flex flex-col">
      <StarField />

      <div className="flex items-center justify-between px-10 py-6 border-b border-white/10 bg-black/60 backdrop-blur-md">
        <span className="font-bold tracking-widest text-lg uppercase">
          Advance&nbsp;Rag
        </span>
        <div className="flex items-center gap-3">
          <select
            value={modelProvider}
            onChange={(e) => setModelProvider(e.target.value)}
            className="border border-white/15 rounded-full px-3 py-1.5 text-xs bg-black text-white focus:outline-none"
          >
            <option value="groq">Groq (Llama)</option>
            <option value="gemini">Gemini</option>
          </select>
          <span className="text-xs text-gray-400 border border-white/15 px-3 py-1.5 rounded-full">
            {filename} — Indexed
          </span>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center gap-10 px-10 py-10">
        <InfoPanel />

        <div className="w-full max-w-2xl flex flex-col flex-1">
          <div className="flex-1 overflow-y-auto flex flex-col gap-5 mb-6 min-h-[400px]">
            {messages.length === 0 && (
              <p className="text-gray-500 text-sm m-auto text-center">
                Ask a question about your document.
              </p>
            )}
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[80%] px-4 py-3 text-sm leading-relaxed ${
                    msg.role === "user"
                      ? "bg-white text-black rounded-2xl rounded-br-sm"
                      : "bg-white/10 text-white border border-white/10 rounded-2xl rounded-bl-sm"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                  {msg.sources && msg.sources.length > 0 && (
                    <p className="mt-2 text-xs opacity-60 uppercase tracking-wide">
                      Source: {msg.sources.join(", ")}
                    </p>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white/10 border border-white/10 text-gray-400 rounded-2xl rounded-bl-sm px-4 py-3 text-sm">
                  Thinking...
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <div className="flex gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Ask a question..."
              className="flex-1 bg-white/5 border border-white/15 text-white rounded-full px-5 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400/40 placeholder-gray-500"
            />
            <button
              onClick={sendMessage}
              disabled={loading}
              className="bg-white text-black px-6 py-3 rounded-full text-sm font-semibold uppercase tracking-wide hover:bg-gray-200 disabled:opacity-40 transition-colors"
            >
              Send
            </button>
          </div>
        </div>

        <div className="hidden xl:flex items-center justify-center">
          <Globe size={280} />
        </div>
      </div>
    </div>
  );
}

// ---------------- Main App ----------------
function App() {
  const [token, setToken] = useState<string | null>(
    localStorage.getItem("admin_token")
  );
  const [stage, setStage] = useState<"upload" | "chat">("upload");
  const [filename, setFilename] = useState("");

  if (!token) {
    return <LandingPage onLogin={setToken} />;
  }

  const handleUploaded = (name: string) => {
    setFilename(name);
    setStage("chat");
  };

  return stage === "upload" ? (
    <UploadScreen onUploaded={handleUploaded} />
  ) : (
    <ChatScreen filename={filename} />
  );
}

export default App;