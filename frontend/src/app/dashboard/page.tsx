"use client";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Bot, MessageSquare, Store, Plus, TrendingUp, Zap } from "lucide-react";
import { agentsApi, chatApi } from "@/lib/api";
import { useAuthStore } from "@/lib/store";

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { data: agentsRes } = useQuery({ queryKey: ["agents"], queryFn: agentsApi.list });
  const { data: convsRes } = useQuery({ queryKey: ["conversations"], queryFn: chatApi.listConversations });

  const agents = agentsRes?.data ?? [];
  const conversations = convsRes?.data ?? [];

  const stats = [
    { label: "Total Agents", value: agents.length, icon: Bot, color: "text-brand-400", bg: "bg-brand-900/40" },
    { label: "Conversations", value: conversations.length, icon: MessageSquare, color: "text-green-400", bg: "bg-green-900/40" },
    { label: "Total Interactions", value: agents.reduce((s: number, a: any) => s + (a.usage_count || 0), 0), icon: TrendingUp, color: "text-purple-400", bg: "bg-purple-900/40" },
    { label: "Plan", value: user?.plan ?? "free", icon: Zap, color: "text-yellow-400", bg: "bg-yellow-900/40" },
  ];

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">
          Welcome back, {user?.full_name || user?.username} 👋
        </h1>
        <p className="text-gray-400 mt-1">Here's what's happening with your agents today.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="card flex items-center gap-4">
            <div className={`${bg} p-3 rounded-xl`}>
              <Icon size={20} className={color} />
            </div>
            <div>
              <p className="text-2xl font-bold text-white capitalize">{value}</p>
              <p className="text-xs text-gray-500">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Link href="/agents/new" className="card hover:border-brand-600 transition-colors group cursor-pointer">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-brand-900/40 rounded-lg group-hover:bg-brand-600/30 transition-colors">
              <Plus size={18} className="text-brand-400" />
            </div>
            <h3 className="font-semibold text-white">Create Agent</h3>
          </div>
          <p className="text-sm text-gray-400">Build a custom AI agent for your workflow</p>
        </Link>

        <Link href="/marketplace" className="card hover:border-green-600 transition-colors group cursor-pointer">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-green-900/40 rounded-lg group-hover:bg-green-600/30 transition-colors">
              <Store size={18} className="text-green-400" />
            </div>
            <h3 className="font-semibold text-white">Marketplace</h3>
          </div>
          <p className="text-sm text-gray-400">Browse and clone ready-made agents</p>
        </Link>

        <Link href="/chat" className="card hover:border-purple-600 transition-colors group cursor-pointer">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-purple-900/40 rounded-lg group-hover:bg-purple-600/30 transition-colors">
              <MessageSquare size={18} className="text-purple-400" />
            </div>
            <h3 className="font-semibold text-white">Chat</h3>
          </div>
          <p className="text-sm text-gray-400">Start a new conversation with any agent</p>
        </Link>
      </div>

      {/* Recent agents */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-white">Recent Agents</h2>
          <Link href="/agents" className="text-sm text-brand-400 hover:text-brand-300">View all →</Link>
        </div>
        {agents.length === 0 ? (
          <div className="text-center py-8">
            <Bot size={40} className="text-gray-600 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">No agents yet.</p>
            <Link href="/agents/new" className="btn-primary mt-3 inline-flex">
              <Plus size={16} /> Create your first agent
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            {agents.slice(0, 5).map((agent: any) => (
              <Link
                key={agent.id}
                href={`/agents/${agent.id}`}
                className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-800 transition-colors"
              >
                <span className="text-2xl">{agent.avatar_emoji}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-200 truncate">{agent.name}</p>
                  <p className="text-xs text-gray-500 truncate">{agent.description || "No description"}</p>
                </div>
                <span className="text-xs text-gray-600">{agent.usage_count} uses</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
