"use client";

import { useState } from "react";
import Link from "next/link";
import { Bot, CircleAlert, Leaf, Send, User } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";

const suggestions = [
  "How does pre-ordering a harvest work?",
  "What should I check before choosing a batch?",
  "How can farmers prepare a good harvest listing?",
];

export default function AiAssistantPage() {
  const { data: session, isPending } = authClient.useSession();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState(null);

  async function sendMessage(event) {
    event.preventDefault();
    const message = input.trim();
    if (!message || !session || isSending) return;

    setIsSending(true);
    setError(null);
    try {
      const result = await apiFetch("/api/ai/chat", {
        method: "POST",
        auth: true,
        body: JSON.stringify({
          message,
          history: messages.slice(-8),
        }),
      });

      if (typeof result?.reply !== "string" || !result.reply.trim()) {
        throw new Error("The assistant returned an empty response.");
      }

      setMessages((current) => [
        ...current,
        { role: "user", content: message },
        { role: "assistant", content: result.reply },
      ]);
      setInput("");
    } catch (requestError) {
      setError(requestError);
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className="bg-[#f7f9f4] py-10 sm:py-14">
      <div className="container-shell max-w-4xl">
        <div className="text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#174f38] text-white">
            <Bot size={27} />
          </span>
          <p className="eyebrow mt-5">KrishiHaat help</p>
          <h1 className="section-title mt-2">AI Harvest Assistant</h1>
          <p className="mx-auto mt-4 max-w-2xl leading-7 text-[#68766d]">
            Ask about using KrishiHaat, choosing harvest batches, or preparing a farm listing.
          </p>
        </div>

        <section aria-label="Conversation" className="mt-8 overflow-hidden rounded-[24px] border border-[#174f38]/10 bg-white shadow-[0_12px_35px_rgba(27,40,32,0.06)]">
          <div className="flex items-center justify-between border-b border-[#174f38]/10 px-5 py-4 sm:px-7">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-[#edf4e9] text-[#2f7d4f]">
                <Leaf size={19} />
              </span>
              <div>
                <h2 className="font-black text-[#174f38]">Farm and marketplace helper</h2>
                <p className="text-xs text-[#68766d]">Conversation is kept in this page only</p>
              </div>
            </div>
            {messages.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setMessages([]);
                  setError(null);
                }}
                className="rounded-full px-3 py-2 text-xs font-bold text-[#68766d] hover:bg-[#edf4e9] hover:text-[#174f38]"
              >
                Clear chat
              </button>
            )}
          </div>

          <div className="max-h-[55vh] min-h-72 space-y-4 overflow-y-auto bg-[#fbfcf8] px-4 py-6 sm:px-7">
            {messages.length === 0 ? (
              <div className="mx-auto max-w-xl py-5 text-center">
                <h3 className="text-lg font-black text-[#174f38]">What can I help with?</h3>
                <p className="mt-2 text-sm leading-6 text-[#68766d]">
                  Pick a suggested question or type your own. Avoid sharing passwords or sensitive personal information.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  {suggestions.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => setInput(suggestion)}
                      className="rounded-full border border-[#174f38]/15 bg-white px-4 py-2 text-left text-xs font-bold text-[#174f38] transition hover:bg-[#edf4e9]"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            ) : messages.map((message, index) => {
              const isUser = message.role === "user";
              return (
                <div key={`${message.role}-${index}`} className={`flex items-start gap-3 ${isUser ? "flex-row-reverse" : ""}`}>
                  <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${isUser ? "bg-[#174f38] text-white" : "bg-[#edf4e9] text-[#2f7d4f]"}`}>
                    {isUser ? <User size={17} /> : <Bot size={18} />}
                  </span>
                  <p className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-6 ${isUser ? "bg-[#174f38] text-white" : "border border-[#174f38]/10 bg-white text-[#34443a]"}`}>
                    {message.content}
                  </p>
                </div>
              );
            })}
            {isSending && (
              <p role="status" className="ml-12 text-sm text-[#68766d]">Assistant is thinking...</p>
            )}
          </div>

          {error && (
            <div role="alert" className="mx-4 mt-4 flex items-start gap-2 rounded-xl bg-[#fff7e6] p-3 text-sm leading-6 text-[#765b22] sm:mx-7">
              <CircleAlert size={18} className="mt-1 shrink-0" />
              <span>
                {error.message}
                {error.status === 401 && <> <Link href="/login" className="font-black underline">Sign in</Link></>}
              </span>
            </div>
          )}

          {!isPending && !session ? (
            <div className="border-t border-[#174f38]/10 p-5 text-center sm:p-7">
              <p className="text-sm text-[#68766d]">Sign in to start a conversation with the assistant.</p>
              <Link href="/login" className="btn-primary mt-4">Sign in</Link>
            </div>
          ) : (
            <form onSubmit={sendMessage} className="border-t border-[#174f38]/10 p-4 sm:p-6">
              <label htmlFor="assistant-message" className="sr-only">Your message</label>
              <div className="flex items-end gap-3">
                <textarea
                  id="assistant-message"
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  maxLength={1000}
                  rows={2}
                  placeholder="Ask a question (up to 1,000 characters)"
                  className="min-h-12 flex-1 resize-y rounded-2xl border border-[#174f38]/15 bg-[#fbfcf8] px-4 py-3 text-sm outline-none transition focus:border-[#2f7d4f] focus:ring-2 focus:ring-[#2f7d4f]/15"
                />
                <button
                  type="submit"
                  disabled={isPending || !session || isSending || !input.trim()}
                  className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#174f38] text-white transition hover:bg-[#2f7d4f] disabled:pointer-events-none disabled:opacity-50"
                  aria-label="Send message"
                >
                  <Send size={18} />
                </button>
              </div>
              <p className="mt-2 text-right text-xs text-[#8a978e]">{input.length}/1000</p>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
