"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { Bot, Plus, Trash2, Pencil, Globe, Lock } from "lucide-react";
import { agentsApi } from "@/lib/api";

export default function AgentsPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["agents"], queryFn: agentsApi.list });
  const deleteMutation = useMutation({
    mutationFn: (id: string) => agentsApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["agents"] }),
  });

  const agents = data?.data ?? [];

  const CATEGORY_COLORS: Record<string, string> = {
    customer_support: "bg-blue-900/50 text-blue-300",
    research: "bg-purple-900/50 text-purple-300",
    coding: "bg-green-900/50 text-green-300",
    hr: "bg-yellow-900/50 text-yellow-300",
    sales: "bg-orange-900/50 text-orange-300",
    default: "bg-gray-800 text-gray-400",
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">My Agents</h1>
          <p className="text-gray-400 mt-1">Manage your AI agents</p>
        </div>
        <Link href="/agents/new" className="btn-primary">
          <Plus size={16} /> New Agent
        </Link>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="card animate-pulse">
              <div className="h-6 bg-gray-800 rounded w-3/4 mb-3" />
              <div className="h-4 bg-gray-800 rounded w-full mb-2" />
              <div className="h-4 bg-gray-800 rounded w-2/3" />
            </div>
          ))}
        </div>
      ) : agents.length === 0 ? (
        <div className="card text-center py-16">
          <Bot size={56} className="text-gray-700 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-300 mb-2">No agents yet</h3>
          <p className="text-gray-500 mb-6">Create your first AI agent to get started</p>
          <Link href="/agents/new" className="btn-primary">
            <Plus size={16} /> Create Agent
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {agents.map((agent: any) => (
            <div key={agent.id} className="card hover:border-gray-700 transition-colors group flex flex-col">
              <div className="flex items-start justify-between mb-3">
                <span className="text-3xl">{agent.avatar_emoji}</span>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Link href={`/agents/${agent.id}/edit`} className="p-1.5 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-gray-200">
                    <Pencil size={14} />
                  </Link>
                  <button
                    onClick={() => confirm("Delete this agent?") && deleteMutation.mutate(agent.id)}
                    className="p-1.5 rounded-lg hover:bg-red-900/40 text-gray-400 hover:text-red-400"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <h3 className="font-semibold text-white mb-1">{agent.name}</h3>
              <p className="text-sm text-gray-400 mb-4 flex-1 line-clamp-2">
                {agent.description || "No description"}
              </p>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {agent.category && (
                    <span className={`badge ${CATEGORY_COLORS[agent.category] ?? CATEGORY_COLORS.default}`}>
                      {agent.category.replace("_", " ")}
                    </span>
                  )}
                  <span className="text-gray-600 text-xs flex items-center gap-1">
                    {agent.is_public ? <Globe size={12} /> : <Lock size={12} />}
                    {agent.is_public ? "Public" : "Private"}
                  </span>
                </div>
                <Link href={`/chat?agent=${agent.id}`} className="btn-primary py-1 px-3 text-xs">
                  Chat
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
