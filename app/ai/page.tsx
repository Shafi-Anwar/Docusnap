"use client";

import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";

type Message = {
  role: "user" | "assistant";
  content: string;
};

const templates = [
  "Email",
  "LinkedIn Post",
  "Resume Bullet",
  "Cover Letter",
  "Blog Paragraph",
  "Meeting Notes",
];

export default function AIPage() {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeTemplate, setActiveTemplate] = useState<string | null>(null);

  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "👋 Welcome to DocuSnap AI. Select a template and paste your text to transform it instantly.",
    },
  ]);

  useEffect(() => {
    console.log("Puter loaded:", (window as any).puter);
  }, []);

  function buildPrompt(input: string) {
    if (!activeTemplate) return input;

    switch (activeTemplate) {
      case "Email":
        return `Convert this into a professional email:\n\n${input}`;
      case "LinkedIn Post":
        return `Convert this into a professional LinkedIn post:\n\n${input}`;
      case "Resume Bullet":
        return `Rewrite this into strong resume bullet points:\n\n${input}`;
      case "Cover Letter":
        return `Turn this into a cover letter:\n\n${input}`;
      case "Blog Paragraph":
        return `Turn this into a clean blog paragraph:\n\n${input}`;
      case "Meeting Notes":
        return `Format this into structured meeting notes:\n\n${input}`;
      default:
        return input;
    }
  }

  async function sendMessage() {
    if (!prompt.trim()) return;

    const userMessage: Message = {
      role: "user",
      content: prompt,
    };

    setMessages((prev) => [...prev, userMessage]);
    setPrompt("");
    setLoading(true);

    try {
      const puter = (window as any).puter;

      if (!puter) {
        throw new Error("Puter not loaded");
      }

      const response = await puter.ai.chat(buildPrompt(prompt), {
        model: "gpt-5.4-nano",
      });

      const text =
        response?.message?.content ||
        response?.content ||
        response?.text ||
        JSON.stringify(response);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: text,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `Error: ${String(err)}`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex h-screen bg-[#0f1117] text-white">
      {/* Sidebar */}
      <aside className="w-72 border-r border-[#30363d] bg-[#161b22]">
        <div className="p-6">
          <h1 className="text-xl font-bold text-white">DocuSnap</h1>
          <p className="text-xs text-zinc-400">
            AI Text Transformation Engine
          </p>
        </div>

        <div className="px-3">
          <p className="mb-2 px-2 text-xs text-zinc-500">
            TEMPLATES
          </p>

          {templates.map((t) => (
            <button
              key={t}
              onClick={() => setActiveTemplate(t)}
              className={`mb-2 w-full rounded-lg px-4 py-3 text-left text-sm transition ${
                activeTemplate === t
                  ? "bg-[#5865f2] text-white"
                  : "hover:bg-[#21262d] text-zinc-300"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </aside>

      {/* Main */}
      <main className="flex flex-1 flex-col">
        {/* Header */}
        <header className="border-b border-[#30363d] bg-[#0f1117] px-6 py-4">
          <h2 className="text-sm text-zinc-400">
            {activeTemplate
              ? `Template: ${activeTemplate}`
              : "AI Workspace"}
          </h2>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          <div className="mx-auto max-w-3xl space-y-4">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`rounded-xl border p-4 ${
                  msg.role === "assistant"
                    ? "border-[#30363d] bg-[#1c2128]"
                    : "border-[#30363d] bg-[#161b22]"
                }`}
              >
                <div className="mb-2 text-xs text-zinc-500">
                  {msg.role === "assistant"
                    ? "DocuSnap AI"
                    : "You"}
                </div>

                <div className="prose prose-invert max-w-none text-sm">
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                </div>

                {msg.role === "assistant" && (
                  <button
                    onClick={() =>
                      navigator.clipboard.writeText(msg.content)
                    }
                    className="mt-3 text-xs text-[#5865f2] hover:underline"
                  >
                    Copy
                  </button>
                )}
              </div>
            ))}

            {loading && (
              <div className="text-sm text-zinc-400">
                Generating response...
              </div>
            )}
          </div>
        </div>

        {/* Input */}
        <div className="border-t border-[#30363d] bg-[#0f1117] p-4">
          <div className="mx-auto flex max-w-3xl gap-3">
           <textarea
  value={prompt}
  onChange={(e) => setPrompt(e.target.value)}
  placeholder="Paste your text here..."
  className="h-20 flex-1 resize-none rounded-lg border border-[#30363d] bg-[#161b22] p-3 text-sm text-white outline-none focus:border-[#5865f2]"
  onKeyDown={(e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }}
/>

            <button
              onClick={sendMessage}
              disabled={loading}
              className="rounded-lg bg-[#5865f2] px-6 text-sm font-medium hover:bg-[#4752c4] disabled:opacity-50"
            >
              Send
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}