// Conversations.tsx
"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { HiOutlineSearch, HiOutlineChevronRight } from "react-icons/hi";
import { RiMessage3Line } from "react-icons/ri";
import { HiOutlineUsers } from "react-icons/hi2";

interface Message {
  role: "user" | "ai";
  text: string;
  time: string;
}

interface Conversation {
  id: string;
  title: string;
  participant: string;
  lastMessage: string;
  time: string;
  date: string;
  unread: number;
  status: "active" | "resolved" | "pending";
  channel: "ai-agent" | "email" | "chat";
  messages: Message[];
}

const SAMPLE_CONVERSATIONS: Conversation[] = [
  {
    id: "cv-001",
    title: "Billing inquiry — Pro plan",
    participant: "Diana Reeves",
    lastMessage: "The invoice has been resent to your registered email address.",
    time: "09:41",
    date: "Today",
    unread: 0,
    status: "resolved",
    channel: "ai-agent",
    messages: [
      { role: "user", text: "Hi, I didn't receive my invoice for last month's Pro plan.", time: "09:32" },
      { role: "ai", text: "I'm pulling up your account now. Can you confirm the email address on file?", time: "09:33" },
      { role: "user", text: "It's diana@example.com", time: "09:35" },
      { role: "ai", text: "Found it. There was a delivery failure on our end. The invoice has been resent to your registered email address.", time: "09:41" },
    ],
  },
  {
    id: "cv-002",
    title: "API rate limit exceeded",
    participant: "Marcus Tan",
    lastMessage: "Our team is reviewing your usage tier upgrade request.",
    time: "Yesterday",
    date: "Yesterday",
    unread: 2,
    status: "pending",
    channel: "chat",
    messages: [
      { role: "user", text: "I keep hitting 429 errors on your API despite being on the Business tier.", time: "14:10" },
      { role: "ai", text: "I can see your current usage metrics. You've exceeded the burst limit 7 times in the last 24 hours. Would you like me to flag this for a tier review?", time: "14:12" },
      { role: "user", text: "Yes please, this is blocking our production deployment.", time: "14:13" },
      { role: "ai", text: "Our team is reviewing your usage tier upgrade request.", time: "14:20" },
    ],
  },
  {
    id: "cv-003",
    title: "Onboarding walkthrough",
    participant: "Selin Kaya",
    lastMessage: "You're all set! Let me know if you need anything else.",
    time: "Mon",
    date: "Monday",
    unread: 0,
    status: "resolved",
    channel: "ai-agent",
    messages: [
      { role: "user", text: "I just signed up and I'm not sure where to start.", time: "11:05" },
      { role: "ai", text: "Welcome! I'll guide you through setup. First, let's connect your first data source.", time: "11:06" },
      { role: "user", text: "Done. What's next?", time: "11:15" },
      { role: "ai", text: "You're all set! Let me know if you need anything else.", time: "11:18" },
    ],
  },
  {
    id: "cv-004",
    title: "Feature request — dark mode",
    participant: "Jonas Weil",
    lastMessage: "We've logged your request and will notify you when it ships.",
    time: "Sun",
    date: "Sunday",
    unread: 0,
    status: "resolved",
    channel: "email",
    messages: [
      { role: "user", text: "Any plans for a dark mode on the dashboard?", time: "16:44" },
      { role: "ai", text: "We've logged your request and will notify you when it ships.", time: "16:47" },
    ],
  },
  {
    id: "cv-005",
    title: "Integration failing — Slack webhook",
    participant: "Priya Nair",
    lastMessage: "The webhook endpoint has been updated. Please redeploy.",
    time: "Sat",
    date: "Saturday",
    unread: 1,
    status: "active",
    channel: "chat",
    messages: [
      { role: "user", text: "Our Slack notifications stopped working after the last update.", time: "10:00" },
      { role: "ai", text: "I can see the webhook is returning 401. Was there a token rotation recently?", time: "10:03" },
      { role: "user", text: "Yes, we rotated tokens two days ago.", time: "10:04" },
      { role: "ai", text: "The webhook endpoint has been updated. Please redeploy.", time: "10:09" },
    ],
  },
];

const statusConfig: Record<string, { label: string; color: string; dot: string }> = {
  active:   { label: "Active",    color: "text-emerald-600",  dot: "bg-emerald-500" },
  pending:  { label: "Pending",   color: "text-amber-600",    dot: "bg-amber-400" },
  resolved: { label: "Resolved",  color: "text-[#1A237E]/25",     dot: "bg-[#1A237E]/15" },
};

const channelLabel: Record<string, string> = {
  "ai-agent": "AI Agent",
  email: "Email",
  chat: "Live Chat",
};

const Conversations: React.FC = () => {
  const [selected, setSelected] = useState<Conversation | null>(SAMPLE_CONVERSATIONS[0]);
  const [search, setSearch] = useState("");

  const filtered = SAMPLE_CONVERSATIONS.filter(c =>
    c.title.toLowerCase().includes(search.toLowerCase()) ||
    c.participant.toLowerCase().includes(search.toLowerCase())
  );

  const stats = [
    { label: "Total", value: SAMPLE_CONVERSATIONS.length },
    { label: "Active", value: SAMPLE_CONVERSATIONS.filter(c => c.status === "active").length },
    { label: "Pending", value: SAMPLE_CONVERSATIONS.filter(c => c.status === "pending").length },
    { label: "Resolved", value: SAMPLE_CONVERSATIONS.filter(c => c.status === "resolved").length },
  ];

  return (
    <div
      className="relative min-h-screen overflow-hidden"
      style={{ background: "rgba(255,255,255,0.35)", backdropFilter: "blur(2px)" }}
    >
      <div className="relative z-10 flex flex-col h-screen">

        {/* Header */}
        <div className="px-8 md:px-10 pt-10 pb-6 shrink-0">
          <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex items-center gap-3">
              <span className="w-12 h-[1px] bg-[#1A237E]/20" />
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-[#1A237E]/35 font-mono">
                Meetings · 0.02 · Conversations
              </span>
            </div>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <h1 className="text-6xl font-medium tracking-tighter leading-none">
                  Conver<span className="italic text-[#1A237E]/15">sations</span>.
                </h1>
                <p className="text-sm text-[#1A237E]/35 font-light tracking-wide mt-3 max-w-sm leading-relaxed">
                  Full history of AI-handled and live support threads.
                </p>
              </div>

              {/* Stats strip */}
              <div className="flex items-center gap-6">
                {stats.map((s, i) => (
                  <React.Fragment key={s.label}>
                    {i > 0 && <div className="w-[1px] h-6 bg-[#1A237E]/[0.06]" />}
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[8px] font-black uppercase tracking-[0.35em] text-[#1A237E]/20">{s.label}</span>
                      <span className="text-xl font-medium text-[#1A237E] tabular-nums">{s.value}</span>
                    </div>
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="w-full h-[1px] bg-[#1A237E]/[0.05] shrink-0" />

        {/* Body: list + detail */}
        <div className="flex flex-1 overflow-hidden">

          {/* Conversation list */}
          <div className="w-80 md:w-96 border-r border-[#1A237E]/[0.05] flex flex-col shrink-0">
            {/* Search */}
            <div className="px-5 py-4 border-b border-[#1A237E]/[0.05] shrink-0">
              <div className="flex items-center gap-3 bg-white/40 px-4 py-2.5 border border-[#1A237E]/[0.05]">
                <HiOutlineSearch className="text-[#1A237E]/20 text-sm shrink-0" />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search conversations…"
                  className="bg-transparent text-[11px] font-medium text-[#1A237E] placeholder:text-[#1A237E]/20 focus:outline-none flex-1"
                />
              </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto scrollbar-hide">
              {filtered.map((conv, i) => {
                const cfg = statusConfig[conv.status];
                const isSelected = selected?.id === conv.id;
                return (
                  <motion.button
                    key={conv.id}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    onClick={() => setSelected(conv)}
                    className={`w-full text-left px-5 py-4 border-b border-[#1A237E]/[0.04] transition-all duration-200 flex flex-col gap-2 relative ${
                      isSelected ? "bg-white/60" : "hover:bg-white/30"
                    }`}
                  >
                    {isSelected && (
                      <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-[#1A237E]" />
                    )}

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`w-1 h-1 rounded-full ${cfg.dot}`} />
                        <span className={`text-[8px] font-black uppercase tracking-[0.3em] ${cfg.color}`}>{cfg.label}</span>
                        <span className="text-[8px] text-[#1A237E]/15 font-mono">· {channelLabel[conv.channel]}</span>
                      </div>
                      <span className="text-[8px] text-[#1A237E]/20 font-mono">{conv.time}</span>
                    </div>

                    <div className="flex flex-col gap-1">
                      <p className="text-[12px] font-bold tracking-tight text-[#1A237E] leading-tight">{conv.title}</p>
                      <p className="text-[10px] text-[#1A237E]/35 font-light">{conv.participant}</p>
                    </div>

                    <p className="text-[10px] text-[#1A237E]/30 font-light line-clamp-1 leading-relaxed">
                      {conv.lastMessage}
                    </p>

                    {conv.unread > 0 && (
                      <div className="absolute right-4 bottom-4 w-4 h-4 bg-[#1A237E] rounded-full flex items-center justify-center">
                        <span className="text-[7px] font-black text-[white]">{conv.unread}</span>
                      </div>
                    )}
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Detail pane */}
          <div className="flex-1 flex flex-col overflow-hidden">
            {selected ? (
              <>
                {/* Detail header */}
                <div className="px-8 py-5 border-b border-[#1A237E]/[0.05] shrink-0 flex items-center justify-between">
                  <div className="flex flex-col gap-1.5">
                    <h2 className="text-xl font-medium tracking-tighter text-[#1A237E]">{selected.title}</h2>
                    <div className="flex items-center gap-3">
                      <div className={`w-1 h-1 rounded-full ${statusConfig[selected.status].dot}`} />
                      <span className="text-[9px] font-black uppercase tracking-[0.3em] text-[#1A237E]/25">{selected.participant}</span>
                      <span className="text-[9px] text-[#1A237E]/15 font-mono">· {channelLabel[selected.channel]} · {selected.date}</span>
                    </div>
                  </div>
                  <HiOutlineChevronRight className="text-[#1A237E]/10 text-sm" />
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto scrollbar-hide px-8 py-7 flex flex-col gap-5">
                  {selected.messages.map((msg, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.06 }}
                      className={`flex flex-col gap-1.5 max-w-lg ${msg.role === "user" ? "self-end items-end" : "self-start items-start"}`}
                    >
                      <span className="text-[8px] font-black uppercase tracking-[0.3em] text-[#1A237E]/20">
                        {msg.role === "user" ? selected.participant : "AI Agent"} · {msg.time}
                      </span>
                      <div
                        className={`px-5 py-3.5 text-[12px] font-light leading-relaxed ${
                          msg.role === "user"
                            ? "bg-[#1A237E] text-[white]"
                            : "bg-white/60 border border-[#1A237E]/[0.07] text-[#1A237E]/70"
                        }`}
                      >
                        {msg.text}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center gap-4">
                <RiMessage3Line className="text-4xl text-[#1A237E]/10" />
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-[#1A237E]/15">Select a conversation</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Conversations;
