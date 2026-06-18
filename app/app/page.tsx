"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/lib/supabaseClient";
import HistorySidebar from "@/components/HistorySidebar";

type Format = "email" | "blog" | "linkedin" | "resume";

const SYSTEM_PROMPT = `
You are DocuSnap AI.
MISSION: Transform messy user text into a polished document while preserving factual accuracy.
GLOBAL RULES:
1. Never invent facts.
2. Never exaggerate achievements.
3. Never strengthen uncertain statements.
4. Remove jokes, sarcasm, filler words, repetition, and slang.
5. If information is unclear, either rewrite neutrally or remove it.
6. Maintain credibility and realism.
7. Output only the final document.
8. Do not explain your decisions.
`;

const formatPrompts: Record<Format, string> = {
  email: `You are a senior corporate communication assistant. Convert messy user input into a professional email. Remove slang, filler words, uncertainty. Output clean email only.`,
  blog: `You are a professional editorial writer. Convert input into a structured blog post with clear headings. Output blog post only.`,
  linkedin: `You are a LinkedIn content strategist. Convert input into a professional LinkedIn post with a hook. Output post only.`,
  resume: `You are a senior recruiter. Create an ATS-friendly resume from messy input. Bullet points only. Output resume only.`,
};

export default function AppPage() {
  const router = useRouter();
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [format, setFormat] = useState<Format>("email");
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleSelectHistory = (item: any) => {
    setInput(item.input_text);
    setOutput(item.output_text);
    setFormat(item.format);
    setEditingId(item.id);
  };

  const handleGenerate = async () => {
    if (!input.trim()) return;
    setLoading(true);
    try {
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError || !userData.user) { alert("User not logged in"); setLoading(false); return; }

      const prompt = `${formatPrompts[format]}\n\nTEXT:\n${input}\n\nRules:\n- Clean, professional output\n- No explanations\n- Only final result`;
      const puter = (window as any).puter;
      if (!puter) throw new Error("Puter not loaded");

      const res = await puter.ai.chat(prompt, { model: "gpt-5.4-nano" });
      const result = res?.message?.content || res?.content || res?.text || JSON.stringify(res);
      setOutput(result);

      if (editingId) {
        await supabase.from("generations").update({ input_text: input, output_text: result, format }).eq("id", editingId);
      } else {
        await supabase.from("generations").insert({ user_id: userData.user.id, input_text: input, output_text: result, format });
      }
      setEditingId(null);
    } catch (err) {
      console.log(err);
      setOutput("Error generating content.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-white text-black">

      <HistorySidebar onSelect={handleSelectHistory} />

      <div className="flex-1 flex flex-col overflow-hidden">

        {/* TOP BAR */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 bg-white">
          <div>
            <h1 className="text-lg font-semibold text-black">DocuSnap Workspace</h1>
            <p className="text-xs text-gray-400">AI-powered document generator</p>
          </div>
          <button
            onClick={() => router.push("/app")}
            className="px-4 py-2 rounded-lg text-sm font-medium bg-white border border-gray-300 hover:border-black transition"
          >
            New Document
          </button>
        </div>

        {/* CONTENT */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">

          {/* INPUT */}
          <Card className="p-4 bg-gray-50 border-gray-200 rounded-xl">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Paste your raw text here..."
              className="min-h-[140px] bg-transparent text-black border-none focus-visible:ring-0 text-sm"
            />
          </Card>

          {/* FORMAT SELECTOR */}
          <div className="flex gap-2 flex-wrap">
            {(["email", "blog", "linkedin", "resume"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFormat(f)}
                className={`px-4 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer ${
                  format === f
                    ? "bg-black text-white border-black"
                    : "bg-white text-gray-600 border-gray-300 hover:border-black hover:text-black"
                }`}
              >
                {f.toUpperCase()}
              </button>
            ))}
          </div>

          {/* GENERATE */}
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="px-6 py-2.5 rounded-xl bg-black text-white text-sm font-medium hover:bg-gray-800 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Generating..." : editingId ? "Update Document" : "Generate Document"}
          </button>

          {/* OUTPUT */}
          {output && (
            <Card className="p-5 bg-gray-50 border-gray-200 rounded-xl">
              <div className="flex justify-between items-center mb-3">
                <h2 className="text-xs text-gray-400 uppercase tracking-wide">Output</h2>
              </div>
              <pre className="whitespace-pre-wrap text-sm text-gray-800 leading-relaxed">
                {output}
              </pre>
            </Card>
          )}

        </div>
      </div>
    </div>
  );
}