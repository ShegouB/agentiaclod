"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Search, Download, TrendingUp } from "lucide-react";
import { marketplaceApi } from "@/lib/api";

const CATEGORY_EMOJI: Record<string, string> = {
  customer_support: "💬", research: "🔍", coding: "💻",
  hr: "👥", sales: "📈", marketing: "📣",
  education: "🎓", finance: "💰", legal: "⚖️", other: "🤖",
};

export default function MarketplacePage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [cloned, setCloned] = useState<Set<string>>(new Set());

  const { data: agentsRes, isLoading } = useQuery({
    queryKey: ["marketplace", search, category],
    queryFn: () => marketplaceApi.list({ search: search || undefined, category: category || undefined }),
  });
  const { data: catsRes } = useQuery({ queryKey: ["marketplace-cats"], queryFn: marketplaceApi.categories });

  const cloneMutation = useMutation({
    mutationFn: (id: string) => marketplaceApi.clone(id),
    onSuccess: (_, id) => {
      qc.invalidateQueries({ queryKey: ["agents"] });
      setCloned((prev) => new Set([...prev, id]));
    },
  });

  const agents = agentsRes?.data ?? [];
  const categories = catsRes?.data ?? [];

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Marketplace</h1>
        <p className="text-gray-400 mt-1">Browse and clone ready-made AI agents</p>
      </div>

      {/* Search + filter */}
      <div className="flex gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            className="input pl-9"
            placeholder="Search agents..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="input w-48" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {categories.map((c: any) => (
            <option key={c.category} value={c.category}>
              {CATEGORY_EMOJI[c.category] || "🤖"} {c.category.replace("_", " ")} ({c.count})
            </option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card animate-pulse">
              <div className="h-6 bg-gray-800 rounded w-3/4 mb-3" />
              <div className="h-4 bg-gray-800 rounded w-full mb-2" />
              <div className="h-4 bg-gray-800 rounded w-2/3" />
            </div>
          ))}
        </div>
      ) : agents.length === 0 ? (
        <div className="card text-center py-16">
          <p className="text-gray-500">No agents found. Try adjusting your search.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {agents.map((agent: any) => (
            <div key={agent.id} className="card flex flex-col hover:border-gray-700 transition-colors">
              <div className="flex items-start gap-3 mb-3">
                <span className="text-3xl">{agent.avatar_emoji}</span>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-white truncate">{agent.name}</h3>
                  {agent.category && (
                    <span className="text-xs text-gray-500">
                      {CATEGORY_EMOJI[agent.category]} {agent.category.replace("_", " ")}
                    </span>
                  )}
                </div>
              </div>

              <p className="text-sm text-gray-400 mb-4 flex-1 line-clamp-3">
                {agent.description || "No description provided."}
              </p>

              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1 text-xs text-gray-600">
                  <TrendingUp size={12} /> {agent.usage_count} uses
                </span>
                <button
                  onClick={() => cloneMutation.mutate(agent.id)}
                  disabled={cloned.has(agent.id) || cloneMutation.isPending}
                  className={cloned.has(agent.id) ? "btn-secondary py-1 px-3 text-xs opacity-60" : "btn-primary py-1 px-3 text-xs"}
                >
                  <Download size={12} />
                  {cloned.has(agent.id) ? "Cloned!" : "Clone"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
