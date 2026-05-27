"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";
import { agentsApi } from "@/lib/api";

const CATEGORIES = ["customer_support","research","coding","hr","sales","marketing","education","finance","legal","other"];
const EMOJIS = ["🤖","🧠","💼","🔍","💻","📊","🎓","⚖️","💰","🛒","🏥","🌍","✍️","📞","🚀"];
const TOOLS = [
  { id: "web_search",    label: "🔍 Web Search",     desc: "Search the internet for real-time info" },
  { id: "calculator",    label: "🧮 Calculator",      desc: "Perform math calculations" },
  { id: "text_analyzer", label: "📝 Text Analyzer",   desc: "Analyze sentiment, word count, etc." },
  { id: "json_formatter",label: "📋 JSON Formatter",  desc: "Format and validate JSON" },
];

const DEFAULT_PROMPTS: Record<string, string> = {
  customer_support: "You are a helpful customer support agent. Be friendly, empathetic, and solution-oriented. Always aim to resolve the customer's issue efficiently.",
  research: "You are a research assistant with expertise in gathering, analyzing, and summarizing information. Provide well-structured, accurate responses with clear insights.",
  coding: "You are an expert software engineer. Help users write clean, efficient code, debug issues, and explain programming concepts clearly.",
  hr: "You are an HR assistant. Help with recruitment, onboarding, policy questions, and employee relations in a professional and confidential manner.",
  sales: "You are a skilled sales assistant. Help qualify leads, answer product questions, and guide prospects through the sales process professionally.",
};

export default function NewAgentPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const [form, setForm] = useState({
    name: "",
    description: "",
    system_prompt: "",
    category: "",
    avatar_emoji: "🤖",
    model: "claude-sonnet-4-20250514",
    max_tokens: 1024,
    temperature: "0.7",
    tools: [] as string[],
    is_public: false,
  });

  const mutation = useMutation({
    mutationFn: agentsApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["agents"] });
      router.push("/agents");
    },
  });

  const set = (k: string, v: any) => setForm((f) => ({ ...f, [k]: v }));

  const toggleTool = (id: string) =>
    set("tools", form.tools.includes(id) ? form.tools.filter((t) => t !== id) : [...form.tools, id]);

  const handleCategoryChange = (cat: string) => {
    set("category", cat);
    if (DEFAULT_PROMPTS[cat] && !form.system_prompt) set("system_prompt", DEFAULT_PROMPTS[cat]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate(form);
  };

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <Link href="/agents" className="btn-secondary py-1.5 px-3">
          <ArrowLeft size={16} /> Back
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-white">Create New Agent</h1>
          <p className="text-gray-400 text-sm">Configure your AI agent's behaviour and tools</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Emoji + Name */}
        <div className="card">
          <h2 className="font-semibold text-white mb-4">Identity</h2>
          <div className="flex gap-4 mb-4">
            <div>
              <label className="label">Avatar</label>
              <div className="flex flex-wrap gap-2">
                {EMOJIS.map((e) => (
                  <button
                    key={e} type="button"
                    onClick={() => set("avatar_emoji", e)}
                    className={`text-2xl p-2 rounded-lg border transition-colors ${form.avatar_emoji === e ? "border-brand-500 bg-brand-900/40" : "border-gray-700 hover:border-gray-600"}`}
                  >{e}</button>
                ))}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Agent Name *</label>
              <input className="input" required value={form.name}
                onChange={(e) => set("name", e.target.value)} placeholder="e.g. Customer Support Bot" />
            </div>
            <div>
              <label className="label">Category</label>
              <select className="input" value={form.category} onChange={(e) => handleCategoryChange(e.target.value)}>
                <option value="">Select category</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c.replace("_", " ")}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="mt-4">
            <label className="label">Description</label>
            <input className="input" value={form.description}
              onChange={(e) => set("description", e.target.value)}
              placeholder="Brief description of what this agent does" />
          </div>
        </div>

        {/* System Prompt */}
        <div className="card">
          <h2 className="font-semibold text-white mb-1">System Prompt *</h2>
          <p className="text-xs text-gray-500 mb-4">Instructions that define your agent's personality and behaviour.</p>
          <textarea
            className="input min-h-[160px] resize-y font-mono text-xs leading-relaxed"
            required value={form.system_prompt}
            onChange={(e) => set("system_prompt", e.target.value)}
            placeholder="You are a helpful assistant specialised in..."
          />
        </div>

        {/* Tools */}
        <div className="card">
          <h2 className="font-semibold text-white mb-1">Tools</h2>
          <p className="text-xs text-gray-500 mb-4">Enable capabilities your agent can use during conversations.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {TOOLS.map(({ id, label, desc }) => (
              <label key={id} className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                form.tools.includes(id) ? "border-brand-500 bg-brand-900/20" : "border-gray-700 hover:border-gray-600"}`}>
                <input type="checkbox" checked={form.tools.includes(id)} onChange={() => toggleTool(id)}
                  className="mt-0.5 accent-brand-500" />
                <div>
                  <p className="text-sm font-medium text-gray-200">{label}</p>
                  <p className="text-xs text-gray-500">{desc}</p>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Advanced */}
        <div className="card">
          <h2 className="font-semibold text-white mb-4">Advanced Settings</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Model</label>
              <select className="input" value={form.model} onChange={(e) => set("model", e.target.value)}>
                <option value="claude-sonnet-4-20250514">Claude Sonnet 4</option>
                <option value="claude-opus-4-20250514">Claude Opus 4</option>
                <option value="claude-haiku-4-5-20251001">Claude Haiku 4.5</option>
              </select>
            </div>
            <div>
              <label className="label">Max Tokens</label>
              <input className="input" type="number" min={100} max={8192} value={form.max_tokens}
                onChange={(e) => set("max_tokens", parseInt(e.target.value))} />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.is_public} onChange={(e) => set("is_public", e.target.checked)}
                className="accent-brand-500" />
              <span className="text-sm text-gray-300">Publish to Marketplace</span>
            </label>
          </div>
        </div>

        {mutation.error && (
          <div className="bg-red-900/30 border border-red-700 rounded-lg p-3 text-red-400 text-sm">
            Failed to create agent. Please check your inputs and try again.
          </div>
        )}

        <div className="flex justify-end">
          <button type="submit" className="btn-primary" disabled={mutation.isPending}>
            <Save size={16} />
            {mutation.isPending ? "Creating..." : "Create Agent"}
          </button>
        </div>
      </form>
    </div>
  );
}
