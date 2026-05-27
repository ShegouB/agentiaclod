"use client";
import { useState, useRef, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Send, Bot, User, Loader2, ChevronDown } from "lucide-react";
import { agentsApi, chatApi } from "@/lib/api";

function ChatContent() {
  const searchParams = useSearchParams();
  const preselected = searchParams.get("agent");
  const [selectedAgent, setSelectedAgent] = useState<string>(preselected || "");
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<{ role: string; content: string }[]>([]);
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  const { data: agentsRes } = useQuery({ queryKey: ["agents"], queryFn: agentsApi.list });
  const agents = agentsRes?.data ?? [];
  const currentAgent = agents.find((a: any) => a.id === selectedAgent);

  const mutation = useMutation({
    mutationFn: (msg: string) =>
      chatApi.send({ agent_id: selectedAgent, message: msg, conversation_id: conversationId ?? undefined }),
    onSuccess: (res) => {
      setConversationId(res.data.conversation_id);
      setMessages((prev) => [...prev, { role: "assistant", content: res.data.message }]);
    },
  });

  const send = () => {
    if (!input.trim() || !selectedAgent || mutation.isPending) return;
    const msg = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: msg }]);
    mutation.mutate(msg);
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, mutation.isPending]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
  };

  const startNew = () => {
    setMessages([]);
    setConversationId(null);
    setInput("");
  };

  return (
    <div className="flex h-full">
      {/* Left panel: agent selector */}
      <div className="w-64 border-r border-gray-800 flex flex-col bg-gray-900">
        <div className="p-4 border-b border-gray-800">
          <h2 className="font-semibold text-white text-sm">Select Agent</h2>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {agents.map((agent: any) => (
            <button
              key={agent.id}
              onClick={() => { setSelectedAgent(agent.id); startNew(); }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors ${
                selectedAgent === agent.id ? "bg-brand-600 text-white" : "text-gray-400 hover:bg-gray-800 hover:text-gray-200"
              }`}
            >
              <span className="text-xl">{agent.avatar_emoji}</span>
              <div className="min-w-0">
                <p className="text-sm font-medium truncate">{agent.name}</p>
                <p className="text-xs opacity-60 truncate">{agent.category || "General"}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-800 flex items-center justify-between bg-gray-900/50">
          {currentAgent ? (
            <div className="flex items-center gap-3">
              <span className="text-2xl">{currentAgent.avatar_emoji}</span>
              <div>
                <p className="font-semibold text-white">{currentAgent.name}</p>
                <p className="text-xs text-gray-500">{currentAgent.description || "Ready to assist"}</p>
              </div>
            </div>
          ) : (
            <p className="text-gray-500 text-sm">Select an agent to start chatting</p>
          )}
          {messages.length > 0 && (
            <button onClick={startNew} className="btn-secondary py-1.5 px-3 text-xs">
              New chat
            </button>
          )}
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <Bot size={56} className="text-gray-700 mb-4" />
              <h3 className="text-lg font-medium text-gray-400 mb-1">
                {currentAgent ? `Chat with ${currentAgent.name}` : "No agent selected"}
              </h3>
              <p className="text-sm text-gray-600">
                {currentAgent ? "Start typing to begin the conversation" : "Choose an agent from the left panel"}
              </p>
            </div>
          )}

          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
              {msg.role === "assistant" && (
                <div className="w-8 h-8 rounded-full bg-brand-700 flex items-center justify-center flex-shrink-0 mt-1">
                  <span className="text-sm">{currentAgent?.avatar_emoji || "🤖"}</span>
                </div>
              )}
              <div className={`max-w-[70%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-brand-600 text-white rounded-tr-sm"
                  : "bg-gray-800 text-gray-200 rounded-tl-sm"
              }`}>
                <p className="whitespace-pre-wrap">{msg.content}</p>
              </div>
              {msg.role === "user" && (
                <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center flex-shrink-0 mt-1">
                  <User size={14} className="text-gray-300" />
                </div>
              )}
            </div>
          ))}

          {mutation.isPending && (
            <div className="flex gap-3 justify-start">
              <div className="w-8 h-8 rounded-full bg-brand-700 flex items-center justify-center flex-shrink-0">
                <span className="text-sm">{currentAgent?.avatar_emoji || "🤖"}</span>
              </div>
              <div className="bg-gray-800 rounded-2xl rounded-tl-sm px-4 py-3">
                <Loader2 size={16} className="text-gray-400 animate-spin" />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-gray-800 bg-gray-900/50">
          <div className="flex gap-3 items-end">
            <textarea
              className="input flex-1 resize-none min-h-[44px] max-h-32 py-2.5"
              rows={1}
              placeholder={selectedAgent ? "Type your message..." : "Select an agent first"}
              value={input}
              disabled={!selectedAgent}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <button
              onClick={send}
              disabled={!input.trim() || !selectedAgent || mutation.isPending}
              className="btn-primary py-2.5 px-4 flex-shrink-0"
            >
              {mutation.isPending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
            </button>
          </div>
          <p className="text-xs text-gray-600 mt-2 text-center">Press Enter to send, Shift+Enter for new line</p>
        </div>
      </div>
    </div>
  );
}

export default function ChatPage() {
  return (
    <div className="h-screen flex flex-col">
      <Suspense>
        <ChatContent />
      </Suspense>
    </div>
  );
}
