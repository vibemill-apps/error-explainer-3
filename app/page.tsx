"use client";

import { useState, useRef, useEffect } from "react";
import {
  ChatMessage,
  SYSTEM_PROMPT,
  STARTER_MESSAGES,
  SUGGESTED_PROMPTS,
} from "@/lib/data";

// Typing indicator dot animation
function TypingDots() {
  return (
    <div className="flex items-center gap-2.5 px-4 py-3">
      <div className="flex items-center gap-1">
        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:0ms]"></span>
        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:150ms]"></span>
        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:300ms]"></span>
      </div>
      <span className="text-sm text-gray-500 ml-1">Bot is thinking...</span>
    </div>
  );
}

// A single chat bubble
function Bubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"} mb-3`}>
      {!isUser && (
        <div className="flex-shrink-0 mr-2 mt-1">
          <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-sm font-semibold text-indigo-700">
            🐛
          </div>
        </div>
      )}
      <div
        className={`relative max-w-[80%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
          isUser
            ? "bg-indigo-600 text-white rounded-br-md shadow-sm"
            : "bg-gray-100 text-gray-800 rounded-bl-md shadow-sm border border-gray-200"
        }`}
      >
        {message.content}
        <div className={`flex justify-end mt-1 ${isUser ? "text-indigo-200" : "text-gray-400"}`}>
          <button
            onClick={handleCopy}
            className="text-xs hover:opacity-70 transition-opacity"
            title="Copy message"
          >
            {copied ? "✓ Copied" : "📋 Copy"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  const [messages, setMessages] = useState<ChatMessage[]>(STARTER_MESSAGES);
  const [input, setInput] = useState("");
  const [isWaiting, setIsWaiting] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Scroll to bottom on new messages
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isWaiting]);

  // Focus input on load
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Handle sending a message
  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isWaiting) return;

    const userMsg: ChatMessage = { role: "user", content: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsWaiting(true);

    // Build conversation history for the AI
    const history = messages.map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    }));
    history.push({ role: "user", content: trimmed });

    try {
      const res = await fetch("https://api.llm7.io/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "gpt-3.5-turbo",
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            ...history,
          ],
        }),
      });

      if (!res.ok) throw new Error(`API error: ${res.status}`);

      const data = await res.json();
      const replyText =
        data.choices?.[0]?.message?.content ||
        "Sorry, I couldn't parse that. Try again?";

      const assistantMsg: ChatMessage = { role: "assistant", content: replyText };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (_err) {
      const fallbackMsg: ChatMessage = {
        role: "assistant",
        content:
          "Sorry, something went wrong. Please try again in a moment.",
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsWaiting(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const clearChat = () => {
    setMessages(STARTER_MESSAGES);
    setIsWaiting(false);
    inputRef.current?.focus();
  };

  return (
    <div className="flex flex-col h-screen bg-white">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white shadow-sm">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-xl shadow-sm">
            🐛
          </div>
          <div className="flex-1">
            <h1 className="text-lg font-bold text-gray-900">DebugBot</h1>
            <p className="text-sm text-gray-500 -mt-0.5">
              Your conversational debugging partner — explains errors, suggests
              fixes, and walks you through stack traces.
            </p>
          </div>
          <button
            onClick={clearChat}
            className="text-xs text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg px-3 py-1.5 transition-colors border border-gray-200"
            title="Clear chat"
          >
            ✕ Clear
          </button>
        </div>
      </header>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        <div className="max-w-2xl mx-auto">
          {messages.map((msg, i) => (
            <Bubble key={i} message={msg} />
          ))}
          {isWaiting && (
            <div className="flex justify-start mb-3">
              <div className="flex-shrink-0 mr-2 mt-1">
                <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-sm font-semibold text-indigo-700">
                  🐛
                </div>
              </div>
              <TypingDots />
            </div>
          )}
          <div ref={endRef} />
        </div>
      </div>

      {/* Suggested prompts */}
      <div className="border-t border-gray-100 bg-gray-50">
        <div className="max-w-2xl mx-auto px-4 py-2 flex gap-2 overflow-x-auto">
          {SUGGESTED_PROMPTS.map((prompt, i) => (
            <button
              key={i}
              onClick={() => sendMessage(prompt)}
              disabled={isWaiting}
              className="flex-shrink-0 text-xs bg-white border border-gray-200 rounded-full px-3 py-1.5 text-gray-600 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-700 transition-colors disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Input bar */}
      <div className="border-t border-gray-200 bg-white">
        <div className="max-w-2xl mx-auto px-4 py-3">
          <div className="flex gap-2 items-center">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Paste your error message or ask a question..."
              disabled={isWaiting}
              className="flex-1 border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:opacity-50 bg-white text-gray-900 placeholder-gray-400"
            />
            <button
              onClick={() => sendMessage(input)}
              disabled={isWaiting || !input.trim()}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white rounded-xl px-5 py-2.5 text-sm font-medium transition-colors flex items-center gap-1.5 shadow-sm"
            >
              Send
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 12h14M12 5l7 7-7 7"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
// idk
