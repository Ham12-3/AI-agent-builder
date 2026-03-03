"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface Message {
  id: string;
  role: "user" | "agent";
  content: string;
  timestamp: string;
}

const initialMessages: Message[] = [
  {
    id: "1",
    role: "agent",
    content: "Hello! Thank you for calling. How can I assist you today?",
    timestamp: "10:00 AM",
  },
  {
    id: "2",
    role: "user",
    content: "Hi, I'm interested in learning about your enterprise plan.",
    timestamp: "10:00 AM",
  },
  {
    id: "3",
    role: "agent",
    content:
      "Great! I'd be happy to help you learn about our enterprise plan. Could you tell me a bit about your company size and current needs?",
    timestamp: "10:01 AM",
  },
];

export default function TestPage() {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState("");
  const [selectedAgent, setSelectedAgent] = useState("Customer Support Agent");

  const handleSend = () => {
    if (!input.trim()) return;
    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");

    // Simulate agent response
    setTimeout(() => {
      const agentMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "agent",
        content:
          "Thank you for that information. Let me check what options would work best for your needs.",
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
      setMessages((prev) => [...prev, agentMsg]);
    }, 1000);
  };

  return (
    <div className="flex-1 flex overflow-hidden bg-background-light">
      {/* Sidebar */}
      <aside className="w-72 bg-white border-r border-slate-200 flex flex-col shrink-0">
        <div className="p-4 border-b border-slate-100">
          <h2 className="text-sm font-bold text-slate-900 mb-3">
            Test Configuration
          </h2>
          <label className="text-xs font-medium text-neutral-custom mb-1.5 block">
            Select Agent
          </label>
          <select
            value={selectedAgent}
            onChange={(e) => setSelectedAgent(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white text-sm px-3 py-2 text-slate-900 focus:ring-primary focus:border-primary"
          >
            <option>Customer Support Agent</option>
            <option>Sales Qualification Bot</option>
            <option>IT Helpdesk Agent</option>
          </select>
        </div>
        <div className="p-4 flex flex-col gap-3">
          <h3 className="text-xs font-bold text-neutral-custom uppercase tracking-wider">
            Test Scenarios
          </h3>
          {[
            "New Customer Inquiry",
            "Billing Issue",
            "Technical Support",
            "Product Demo Request",
          ].map((scenario) => (
            <button
              key={scenario}
              className="text-left px-3 py-2.5 rounded-lg text-sm font-medium text-neutral-custom hover:bg-slate-50 hover:text-slate-900 transition-colors"
            >
              {scenario}
            </button>
          ))}
        </div>
      </aside>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Chat Header */}
        <div className="px-6 py-4 border-b border-slate-200 bg-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="size-8 rounded-full bg-primary/10 text-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]">
                smart_toy
              </span>
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                {selectedAgent}
              </h3>
              <p className="text-xs text-neutral-custom">Test Conversation</p>
            </div>
          </div>
          <button
            onClick={() => setMessages(initialMessages)}
            className="text-sm font-medium text-neutral-custom hover:text-slate-900 flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-[18px]">
              refresh
            </span>
            Reset
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-md px-4 py-3 rounded-2xl text-sm ${
                  msg.role === "user"
                    ? "bg-primary text-white rounded-br-md"
                    : "bg-white border border-slate-200 text-slate-900 rounded-bl-md"
                }`}
              >
                <p>{msg.content}</p>
                <p
                  className={`text-[10px] mt-1 ${
                    msg.role === "user"
                      ? "text-white/70"
                      : "text-neutral-custom"
                  }`}
                >
                  {msg.timestamp}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Input */}
        <div className="p-4 border-t border-slate-200 bg-white">
          <div className="flex gap-3">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="Type a test message..."
              className="flex-1 rounded-xl border-slate-200 h-11"
            />
            <Button
              onClick={handleSend}
              className="bg-primary hover:bg-primary-dark text-white h-11 px-5 rounded-xl font-bold"
            >
              <span className="material-symbols-outlined text-[20px]">
                send
              </span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
