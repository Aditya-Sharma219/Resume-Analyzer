import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import {
  FaCopy,
  FaPaperPlane,
  FaPaperclip,
  FaRedo,
  FaRobot,
  FaTrash,
  FaUser,
} from "react-icons/fa";
import API from "../api/axios";
import Layout from "../Layout";

const starters = [
  "Improve my resume summary.",
  "Rewrite my strongest project bullets.",
  "What keywords am I missing?",
  "Improve my LinkedIn About section.",
  "Generate interview questions from this resume.",
];

const readStoredAnalysis = () => {
  try {
    return JSON.parse(localStorage.getItem("analysis"));
  } catch {
    return null;
  }
};

const AIChat = () => {
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);
  const [loading, setLoading] = useState(false);
  const [context, setContext] = useState("");
  const [analysisId, setAnalysisId] = useState("");
  const [resumeName, setResumeName] = useState("");
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [uploading, setUploading] = useState(false);

  const chatRef = useRef(null);
  const inputRef = useRef(null);
  const fileRef = useRef(null);

  useEffect(() => {
    const stored = readStoredAnalysis();
    setContext(stored?.resumeText || "");
    setAnalysisId(stored?.id || stored?._id || "");
    setResumeName(stored?.resumeName || "");
  }, []);

  useEffect(() => {
    chatRef.current?.scrollTo({
      top: chatRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [chat, loading]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const sendMessage = async (text, addUserMessage = true) => {
    const nextMessage = text.trim();
    if (!nextMessage || loading) return;

    if (addUserMessage) {
      setChat((prev) => [
        ...prev,
        { role: "user", text: nextMessage, time: new Date().toLocaleTimeString() },
      ]);
    }

    setMessage("");
    setLoading(true);

    try {
      const res = await API.post("/resume/ai", {
        message: nextMessage,
        context,
        analysisId,
      });

      setChat((prev) => [
        ...prev,
        { role: "ai", text: res.data.reply, time: new Date().toLocaleTimeString() },
      ]);
    } catch (err) {
      setChat((prev) => [
        ...prev,
        {
          role: "ai",
          text: err.response?.data?.message || "Something went wrong. Try again.",
          time: new Date().toLocaleTimeString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const regenerate = () => {
    const lastUserMessage = [...chat].reverse().find((item) => item.role === "user");
    if (lastUserMessage) sendMessage(lastUserMessage.text, false);
  };

  const uploadResume = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (file.type !== "application/pdf") {
      setChat((prev) => [
        ...prev,
        { role: "ai", text: "Please attach a PDF resume.", time: new Date().toLocaleTimeString() },
      ]);
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("resume", file);
      formData.append("targetRole", "General");
      formData.append("saveAnalysis", "true");

      const res = await API.post("/resume/analyze", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      localStorage.setItem("analysis", JSON.stringify(res.data));
      setContext(res.data.resumeText || "");
      setAnalysisId(res.data.id || res.data._id || "");
      setResumeName(res.data.resumeName || file.name);
      setChat((prev) => [
        ...prev,
        {
          role: "ai",
          text: "Resume uploaded and analyzed. Ask me what to improve, rewrite, or prepare for interviews.",
          time: new Date().toLocaleTimeString(),
        },
      ]);
    } catch (err) {
      setChat((prev) => [
        ...prev,
        {
          role: "ai",
          text: err.response?.data?.message || "Upload failed.",
          time: new Date().toLocaleTimeString(),
        },
      ]);
    } finally {
      setUploading(false);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage(message);
    }
  };

  return (
    <Layout>
      <div className="ai-page flex h-screen flex-col overflow-hidden bg-black text-white lg:h-screen">
        <header className="ai-panel border-b border-zinc-800 bg-zinc-950/80 px-5 py-4 backdrop-blur lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="flex items-center gap-2 text-xl font-semibold">
                <FaRobot className="text-blue-300" /> AI Resume Coach
              </h1>
              <p className="mt-1 text-sm text-zinc-500">
                {resumeName ? `Using context from ${resumeName}` : "Attach a resume or analyze one from the dashboard."}
              </p>
              {resumeName && (
                <span className="ai-chip mt-3 inline-flex rounded-full border px-3 py-1 text-xs font-medium">
                  Context: {resumeName}
                </span>
              )}
            </div>
            <div className="flex gap-2">
              <button
                onClick={regenerate}
                disabled={!chat.some((item) => item.role === "user") || loading}
                className="ai-tool-btn grid h-10 w-10 place-items-center rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-300 transition hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Regenerate last response"
              >
                <FaRedo />
              </button>
              <button
                onClick={() => setChat([])}
                className="ai-tool-btn grid h-10 w-10 place-items-center rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-300 transition hover:text-white"
                aria-label="Clear chat"
              >
                <FaTrash />
              </button>
            </div>
          </div>
        </header>

        <div ref={chatRef} className="flex-1 overflow-y-auto px-5 py-6 lg:px-8">
          {!chat.length && (
            <div className="mx-auto mt-10 max-w-3xl">
              <div className="ai-empty-state rounded-2xl border border-zinc-800 bg-zinc-900 p-6 text-center">
                <h2 className="text-lg font-semibold">What should we improve first?</h2>
                <p className="mt-2 text-sm text-zinc-500">
                  Use one of these prompts or ask your own resume question.
                </p>
                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {starters.map((starter) => (
                    <button
                      key={starter}
                      onClick={() => sendMessage(starter)}
                      className="ai-starter rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-left text-sm text-zinc-300 transition hover:border-blue-500 hover:text-white"
                    >
                      {starter}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="mx-auto max-w-4xl space-y-5">
            {chat.map((item, index) => (
              <div key={`${item.time}-${index}`} className={`flex gap-3 ${item.role === "user" ? "justify-end" : "justify-start"}`}>
                {item.role === "ai" && (
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-blue-500/15 text-blue-300">
                    <FaRobot size={14} />
                  </div>
                )}

                <div className={`max-w-[85%] ${item.role === "user" ? "items-end" : "items-start"}`}>
                  <div
                    className={`ai-bubble rounded-2xl px-5 py-3 text-sm leading-6 shadow-lg ${
                      item.role === "user"
                        ? "ai-bubble-user bg-blue-600 text-white"
                        : "ai-bubble-ai border border-zinc-800 bg-zinc-900 text-zinc-200"
                    }`}
                  >
                    {item.role === "ai" ? (
                      <div className="prose prose-invert max-w-none text-sm leading-7">
                        <ReactMarkdown>{item.text}</ReactMarkdown>
                      </div>
                    ) : (
                      item.text
                    )}
                  </div>

                  <div className={`mt-1 flex items-center gap-3 px-2 text-xs text-zinc-600 ${item.role === "user" ? "justify-end" : "justify-start"}`}>
                    <span>{item.time}</span>
                    {item.role === "ai" && (
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(item.text);
                          setCopiedIndex(index);
                          window.setTimeout(() => setCopiedIndex(null), 1800);
                        }}
                        className="inline-flex items-center gap-1 text-zinc-500 hover:text-zinc-300"
                      >
                        <FaCopy /> {copiedIndex === index ? "Copied" : "Copy"}
                      </button>
                    )}
                  </div>
                </div>

                {item.role === "user" && (
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-blue-600 text-white">
                    <FaUser size={14} />
                  </div>
                )}
              </div>
            ))}

            {(loading || uploading) && (
              <div className="flex items-center gap-2 text-sm text-zinc-500">
                <span className="h-2 w-2 animate-pulse rounded-full bg-blue-400" />
                {uploading ? "Analyzing uploaded resume..." : "AI is thinking..."}
              </div>
            )}
          </div>
        </div>

        <footer className="ai-panel border-t border-zinc-800 bg-zinc-950/90 px-5 py-4 backdrop-blur lg:px-8">
          <div className="mx-auto flex max-w-4xl items-end gap-3">
            <input ref={fileRef} type="file" accept=".pdf" onChange={uploadResume} className="hidden" />
            <button
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="ai-tool-btn grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-300 transition hover:text-white disabled:opacity-50"
              aria-label="Attach resume"
            >
              <FaPaperclip />
            </button>

            <textarea
              ref={inputRef}
              rows={1}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              onKeyDown={handleKeyDown}
              className="ai-input max-h-36 min-h-12 flex-1 resize-none rounded-xl border border-zinc-800 bg-zinc-900 p-3 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-blue-500"
              placeholder="Ask about your resume..."
            />

            <button
              onClick={() => sendMessage(message)}
              disabled={loading || !message.trim()}
              className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-blue-600 text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:bg-zinc-700"
              aria-label="Send message"
            >
              <FaPaperPlane />
            </button>
          </div>
        </footer>
      </div>
    </Layout>
  );
};

export default AIChat;
