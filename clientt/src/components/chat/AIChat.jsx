import { useState, useRef, useEffect } from "react";
import API from "../api/axios";
import { FaPaperPlane, FaRobot, FaUser } from "react-icons/fa";
import Layout from "../Layout";

const TypingText = ({ text }) => {
  const [displayed, setDisplayed] = useState("");

  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      setDisplayed(text.slice(0, i));
      i++;
      if (i > text.length) clearInterval(interval);
    }, 8);
    return () => clearInterval(interval);
  }, [text]);

  return <span>{displayed}</span>;
};

const AIChat = () => {
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);
  const [loading, setLoading] = useState(false);
  const [context, setContext] = useState("");

  const chatRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("analysis"));
    setContext(stored?.resumeText || "");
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

  const handleSend = async () => {
    if (!message.trim() || loading) return;

    const userMessage = {
      role: "user",
      text: message,
      time: new Date().toLocaleTimeString(),
    };

    setChat((prev) => [...prev, userMessage]);
    setMessage("");
    setLoading(true);

    try {
      const res = await API.post("/resume/ai", {
        message,
        context,
      });

      const aiMessage = {
        role: "ai",
        text: res.data.reply,
        time: new Date().toLocaleTimeString(),
      };

      setChat((prev) => [...prev, aiMessage]);
    } catch {
      setChat((prev) => [
        ...prev,
        {
          role: "ai",
          text: "Something went wrong. Try again.",
          time: new Date().toLocaleTimeString(),
        },
      ]);
    }

    setLoading(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <Layout>

      <div className="h-screen flex flex-col bg-gradient-to-br from-black via-zinc-900 to-black text-white">
        {/* 🔥 Header */}
        <div className="px-6 py-4 border-b border-white/10 backdrop-blur-md bg-white/5">
          <h1 className="text-xl font-semibold flex items-center gap-2">
            <FaRobot /> AI Resume Coach
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Ask anything about your resume 🚀
          </p>
        </div>

        {/* 🔥 Chat Area */}
        <div
          ref={chatRef}
          className="flex-1 overflow-y-auto px-6 py-6 space-y-6"
        >
          {chat.length === 0 && (
            <div className="text-center text-zinc-500 mt-20">
              💡 Ask: "Improve my resume summary"
            </div>
          )}

          {chat.map((c, i) => (
            <div
              key={i}
              className={`flex items-end gap-2 ${c.role === "user" ? "justify-end" : "justify-start"
                }`}
            >
              {c.role === "ai" && (
                <div className="bg-purple-600 p-2 rounded-full">
                  <FaRobot size={12} />
                </div>
              )}

              <div className="max-w-[70%]">
                <div
                  className={`px-5 py-3 rounded-2xl text-sm shadow-md ${c.role === "user"
                    ? "bg-blue-600"
                    : "bg-zinc-800 border border-zinc-700"
                    }`}
                >
                  {c.role === "ai" ? (
                    <TypingText text={c.text} />
                  ) : (
                    c.text
                  )}
                </div>

                <p className="text-xs text-zinc-500 mt-1 px-2">
                  {c.time}
                </p>
              </div>

              {c.role === "user" && (
                <div className="bg-blue-600 p-2 rounded-full">
                  <FaUser size={12} />
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="text-zinc-400 text-sm">
              🤖 AI is thinking...
            </div>
          )}
        </div>

        {/* 🔥 Input */}
        <div className="px-6 py-4 border-t border-white/10 bg-white/5 backdrop-blur-md flex gap-4">
          <textarea
            ref={inputRef}
            rows={1}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 p-3 rounded-xl bg-zinc-800 border border-zinc-700 focus:outline-none focus:border-blue-500 resize-none"
            placeholder="Ask about your resume..."
          />

          <button
            onClick={handleSend}
            disabled={loading}
            className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 transition flex items-center justify-center"
          >
            <FaPaperPlane />
          </button>
        </div>
      </div>
    </Layout>
  );
};

export default AIChat;