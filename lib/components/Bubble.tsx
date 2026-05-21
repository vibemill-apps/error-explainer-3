import { useState } from "react";
import type { ChatMessage } from "@/lib/data";

/**
 * A single chat bubble, either user (right-aligned, indigo) or assistant (left-aligned, gray).
 * Includes a copy button.
 */
export function Bubble({ message }: { message: ChatMessage }) {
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
