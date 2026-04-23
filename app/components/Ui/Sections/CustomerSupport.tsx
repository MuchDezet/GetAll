"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TrialExhaustedWall } from "./TrialComponents";
import { useWorkflowStore } from "./WorkflowCanvas";

/* ─── Trial helpers ─────────────────────────────────────────────────────────── */
const TRIAL_KEY = "trial_support";
const TRIAL_DATE_KEY = "trial_support_date";
const MAX_TRIALS = 10;
function getTodayKey() { return new Date().toISOString().slice(0, 10); }
function getStoredUsed(): number {
  try {
    const d = localStorage.getItem(TRIAL_DATE_KEY);
    if (d !== getTodayKey()) {
      localStorage.setItem(TRIAL_DATE_KEY, getTodayKey());
      localStorage.setItem(TRIAL_KEY, "0");
      return 0;
    }
    return parseInt(localStorage.getItem(TRIAL_KEY) || "0", 10);
  } catch { return 0; }
}
function getNextMidnight(): Date { const d = new Date(); d.setHours(24, 0, 0, 0); return d; }

/* ─── Types ─────────────────────────────────────────────────────────────────── */
interface Message {
  id: string;
  role: "ai" | "user" | "divider";
  agentId?: string;
  agentName?: string;
  agentColor?: string;
  agentAvatar?: string;
  content: string;
  timestamp: Date;
  replyToId?: string;
  replyToName?: string;
  replyToColor?: string;
  isDone?: boolean;
}

interface AgentFromWorkflow {
  id: string;
  name: string;
  role: string;
  personality: string;
  objective: string;
  llmConfig: any;
  color: string;
  avatar: string;
}

/* ─── Colors ─────────────────────────────────────────────────────────────────── */
const ROLE_COLORS: Record<string, string> = {
  azvyr: "#E07B39", nexus: "#2A9D8F", veritas: "#7C3AED",
  reksa: "#059669", finan: "#D97706", artha: "#DC2626",
  deva: "#4F46E5", service: "#0891B2", custom_agent: "#6B7280",
};
const FALLBACK_COLORS = ["#E07B39", "#2A9D8F", "#7C3AED", "#059669", "#D97706", "#DC2626", "#4F46E5", "#0891B2", "#8B5CF6", "#EC4899"];
function agentColor(role: string, idx: number) {
  return ROLE_COLORS[role] || FALLBACK_COLORS[idx % FALLBACK_COLORS.length];
}

/* ─── Parse reply ────────────────────────────────────────────────────────────── */
function parseReply(raw: string): { text: string; done: boolean } {
  const done = /\[DONE\]/gi.test(raw);
  const text = raw.replace(/\[DONE\]/gi, "").trim();
  return { text, done };
}

function isConversationEnding(text: string): boolean {
  const endings = [
    /\b(selesai|sudah selesai|done|completed?|finished?|that('s| is) all|no further|nothing else|task complete|mission complete|wrap(ping)? up|all set|good to go|oke|ok|siap)\b/i,
    /\b(tidak ada (lagi|pertanyaan)|no more (questions?|tasks?|actions?))\b/i,
    /\b(summary:|ringkasan:|conclusion:|kesimpulan:)/i,
  ];
  return endings.some(r => r.test(text));
}

/* ─── @mention parser ─────────────────────────────────────────────────────── */
function parseMentions(text: string, agents: AgentFromWorkflow[]): {
  mentionAll: boolean;
  mentionedAgents: AgentFromWorkflow[];
} {
  const lower = text.toLowerCase();
  const mentionAll = lower.includes("@all") || lower.includes("@ all");
  if (mentionAll) return { mentionAll: true, mentionedAgents: agents };

  const mentionedAgents = agents.filter(a =>
    lower.includes(`@${a.name.toLowerCase()}`)
  );
  return { mentionAll: false, mentionedAgents };
}

/* ─── Icons ──────────────────────────────────────────────────────────────────── */
const SendIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
    <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const CheckIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
    <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const AtIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" />
    <path d="M20 12c0 4.418-3.582 8-8 8s-8-3.582-8-8 3.582-8 8-8c2.21 0 4.21.895 5.657 2.343" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <path d="M20 8v4h-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* ─── Gradient blobs ─────────────────────────────────────────────────────────── */
const Blobs = () => (
  <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none", zIndex: 0 }}>
    <div style={{ position: "absolute", top: "-15%", left: "-22%", width: "54vw", height: "54vw", maxWidth: 640, maxHeight: 640, borderRadius: "50%", background: "radial-gradient(circle, rgba(0,229,255,0.28) 0%, rgba(0,229,255,0.10) 45%, transparent 72%)", filter: "blur(52px)" }} />
    <div style={{ position: "absolute", top: "55%", right: "-20%", width: "48vw", height: "48vw", maxWidth: 580, maxHeight: 580, borderRadius: "50%", background: "radial-gradient(circle, rgba(0,229,255,0.22) 0%, rgba(0,184,255,0.08) 48%, transparent 72%)", filter: "blur(46px)" }} />

  </div>
);

/* ─── Typing dots ─────────────────────────────────────────────────────────────── */
const TypingDots = ({ color }: { color: string }) => (
  <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
    {[0, 0.2, 0.4].map((delay, i) => (
      <motion.div key={i}
        animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
        transition={{ repeat: Infinity, duration: 0.9, delay, ease: "easeInOut" }}
        style={{ width: 5, height: 5, borderRadius: "50%", background: color }} />
    ))}
  </div>
);

/* ─── Mention Dropdown ───────────────────────────────────────────────────────── */
interface MentionDropdownProps {
  agents: AgentFromWorkflow[];
  query: string;
  onSelect: (name: string) => void;
  visible: boolean;
}

const MentionDropdown: React.FC<MentionDropdownProps> = ({ agents, query, onSelect, visible }) => {
  const lower = query.toLowerCase();
  const filtered = [
    { id: "__all__", name: "all", color: "#7C3AED", avatar: "ALL", role: "Mention everyone" },
    ...agents,
  ].filter(a => a.name.toLowerCase().startsWith(lower));

  if (!visible || filtered.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 6, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 6, scale: 0.97 }}
      transition={{ duration: 0.15 }}
      style={{
        position: "absolute", bottom: "100%", left: 0, right: 0, marginBottom: 8,
        background: "rgba(255,255,255,0.96)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
        border: "1px solid rgba(255,255,255,0.95)", borderRadius: 14,
        boxShadow: "0 8px 40px rgba(0,0,0,0.12), 0 2px 8px rgba(0,0,0,0.06)",
        overflow: "hidden", zIndex: 100, maxHeight: 220, overflowY: "auto",
      }}>
      <div style={{ padding: "6px 0" }}>
        {filtered.map((a, i) => (
          <button key={a.id}
            onClick={() => onSelect(a.name)}
            style={{
              width: "100%", display: "flex", alignItems: "center", gap: 10,
              padding: "8px 14px", background: "none", border: "none", cursor: "pointer",
              textAlign: "left", transition: "background 0.12s",
            }}
            onMouseEnter={e => (e.currentTarget.style.background = "rgba(0,0,0,0.04)")}
            onMouseLeave={e => (e.currentTarget.style.background = "none")}
          >
            <div style={{
              width: 26, height: 26, borderRadius: 8, background: a.color,
              display: "flex", alignItems: "center", justifyContent: "center",
              flexShrink: 0, boxShadow: `0 2px 6px ${a.color}44`,
            }}>
              <span style={{ fontSize: 7, fontWeight: 700, color: "#fff" }}>{a.avatar}</span>
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: a.color }}>@{a.name}</div>
              <div style={{ fontSize: 10, color: "#A8A29E" }}>{(a as any).role || a.role}</div>
            </div>
          </button>
        ))}
      </div>
    </motion.div>
  );
};

/* ─── Suggestion data ────────────────────────────────────────────────────────── */
const ICONS = ["✦", "○", "◈", "◎"];
const FALLBACK_SUGGESTIONS = [
  "What can I ask you to do?",
  "How does the AI team work?",
  "Which agents are available?",
  "How do agents collaborate?",
];

/* ─── Highlight @mentions in message content ─────────────────────────────────── */
function renderContentWithMentions(
  content: string,
  agents: AgentFromWorkflow[]
): React.ReactNode {
  // Build regex for all agent names + @all
  const names = ["all", ...agents.map(a => a.name)];
  const pattern = new RegExp(`(@(?:${names.join("|")}))`, "gi");
  const parts = content.split(pattern);

  return parts.map((part, i) => {
    if (part.startsWith("@")) {
      const mentionName = part.slice(1).toLowerCase();
      if (mentionName === "all") {
        return (
          <span key={i} style={{
            color: "#7C3AED", fontWeight: 600,
            background: "rgba(124,58,237,0.08)", borderRadius: 4,
            padding: "0 3px",
          }}>{part}</span>
        );
      }
      const agent = agents.find(a => a.name.toLowerCase() === mentionName);
      if (agent) {
        return (
          <span key={i} style={{
            color: agent.color, fontWeight: 600,
            background: agent.color + "14", borderRadius: 4,
            padding: "0 3px",
          }}>{part}</span>
        );
      }
    }
    return <span key={i}>{part}</span>;
  });
}

/* ════════════════════════════════════════════════════════════════════════════════
   COMPONENT
════════════════════════════════════════════════════════════════════════════════ */
interface Props { onNavigateToBuilder?: () => void; }

const CustomerSupport: React.FC<Props> = ({ onNavigateToBuilder }) => {
  const { activeWorkflow } = useWorkflowStore();
  const [used, setUsed] = useState(0);
  const [resetsAt, setResetsAt] = useState<Date | null>(null);
  const [countdown, setCountdown] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [discussionStatus, setDiscussionStatus] = useState<"idle" | "thinking" | "discussing" | "done">("idle");
  const [chatMode, setChatMode] = useState(false);
  const [respondingAgents, setRespondingAgents] = useState<Set<string>>(new Set());

  // Mention dropdown state
  const [mentionQuery, setMentionQuery] = useState("");
  const [showMentionDropdown, setShowMentionDropdown] = useState(false);
  const [mentionStartIdx, setMentionStartIdx] = useState<number | null>(null);

  // Ref for queuing user interrupts while AI is talking
  const pendingUserMsgRef = useRef<string | null>(null);
  const processingRef = useRef(false);
  const messagesRef = useRef<Message[]>([]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const inputAreaRef = useRef<HTMLDivElement>(null);

  const isExhausted = used >= MAX_TRIALS;

  // Keep messagesRef in sync
  useEffect(() => { messagesRef.current = messages; }, [messages]);
  useEffect(() => { processingRef.current = isProcessing; }, [isProcessing]);

  /* ── Agents from workflow ─────────────────────────────────────────────────── */
  const agents = useMemo<AgentFromWorkflow[]>(() => {
    if (!activeWorkflow) return [];
    return activeWorkflow.nodes
      .filter(n => n.category === "agent" && n.agentConfig)
      .map((n, idx) => {
        const cfg = n.agentConfig!;
        return {
          id: n.id, name: cfg.name, role: cfg.role,
          personality: cfg.personality, objective: cfg.objective,
          llmConfig: {
            provider: cfg.llmProvider, apiKey: cfg.llmApiKey || "",
            model: cfg.llmModel, temperature: cfg.llmTemperature || "0.7",
            systemPrompt: cfg.llmSystemPrompt || "",
          },
          color: agentColor(cfg.role, idx),
          avatar: cfg.name.slice(0, 2).toUpperCase(),
        };
      });
  }, [activeWorkflow]);

  const suggestions = useMemo(() => {
    if (agents.length === 0) return FALLBACK_SUGGESTIONS;
    return [
      "What can the team help me with?",
      agents[0] ? `Introduce me to ${agents[0].name}` : "Who are the agents?",
      agents.length > 1 ? `@all what is your role in the team?` : "How do agents collaborate?",
      "Give me a full team status update",
    ];
  }, [agents]);

  /* ── Scroll ───────────────────────────────────────────────────────────────── */
  useEffect(() => {
    if (scrollRef.current)
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, respondingAgents]);

  /* ── Trial init ───────────────────────────────────────────────────────────── */
  useEffect(() => {
    const n = getStoredUsed(); setUsed(n);
    if (n >= MAX_TRIALS) setResetsAt(getNextMidnight());
  }, []);

  useEffect(() => {
    if (!resetsAt) return;
    const tick = () => {
      const diff = resetsAt.getTime() - Date.now();
      if (diff <= 0) { setUsed(getStoredUsed()); setResetsAt(null); setCountdown(""); return; }
      const h = Math.floor(diff / 3600000), m = Math.floor((diff % 3600000) / 60000), s = Math.floor((diff % 60000) / 1000);
      setCountdown(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`);
    };
    tick(); const id = setInterval(tick, 1000); return () => clearInterval(id);
  }, [resetsAt]);

  const fmt = (d: Date) => d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  /* ── Call a single agent ─────────────────────────────────────────────────── */
  const callAgent = useCallback(async (
    agent: AgentFromWorkflow,
    history: Message[],
    originalUserText: string,
    cascadeFrom?: AgentFromWorkflow,
    depth: number = 0
  ): Promise<{ text: string; done: boolean }> => {
    const teamCtx = agents.map(a => `${a.name} (${a.role}): ${a.objective}`).join("\n");
    const otherAgents = agents.filter(a => a.id !== agent.id).map(a => a.name).join(", ");

    const apiHistory = history
      .filter(m => m.role !== "divider" && !m.id.startsWith("err"))
      .slice(-20)
      .map(m => ({
        role: (m.role === "user" ? "user" : "assistant") as "user" | "assistant",
        content: m.role === "user" ? m.content : `[${m.agentName ?? "AI"}]: ${m.content}`,
      }));

    if (cascadeFrom) {
      const lastMsg = [...history].reverse().find(m => m.agentId === cascadeFrom.id);
      if (lastMsg) {
        apiHistory.push({
          role: "user",
          content: `[Group — ${cascadeFrom.name} said]: "${lastMsg.content}"\n\n${agent.name}, respond to this in the group discussion. If the topic is fully resolved and no further input is needed, append [DONE] at the very end of your message. Otherwise, continue naturally.`,
        });
      }
    } else {
      apiHistory.push({ role: "user", content: originalUserText });
    }

    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (agent.llmConfig?.apiKey) headers["x-agent-api-key"] = agent.llmConfig.apiKey;
      if (agent.llmConfig?.model) headers["x-agent-model"] = agent.llmConfig.model;
      if (agent.llmConfig?.temperature != null) headers["x-agent-temperature"] = String(agent.llmConfig.temperature);

      const res = await fetch("/api/ai/chat", {
        method: "POST", headers,
        body: JSON.stringify({
          messages: apiHistory,
          databaseContext: {
            activeAgent: { name: agent.name, role: agent.role, personality: agent.personality },
            team: teamCtx,
            groupChatContext: [
              `You are ${agent.name} in a live group chat with the user and: ${otherAgents}.`,
              `Respond naturally and in-character. Be concise and professional.`,
              `You may address other agents by @name or address the user directly.`,
              `The user can also join the conversation at any time — acknowledge their messages warmly.`,
              `When the topic is fully resolved and you have nothing more to add, write [DONE] at the very end of your message.`,
              `Current discussion depth: ${depth}/3. ${depth >= 2 ? "Try to wrap up — add [DONE] if appropriate." : ""}`,
            ].join(" "),
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? `HTTP ${res.status}`);
      return parseReply(data.response);
    } catch (e: any) {
      return { text: `[${agent.name}] Error: ${e.message}`, done: true };
    }
  }, [agents]);

  /* ── Detect mentioned agents in text ────────────────────────────────────── */
  const getMentionedAgents = useCallback((text: string, excludeId?: string): AgentFromWorkflow[] => {
    const lower = text.toLowerCase();
    return agents.filter(a => {
      if (a.id === excludeId) return false;
      return lower.includes(`@${a.name.toLowerCase()}`) || lower.includes(a.name.toLowerCase());
    });
  }, [agents]);

  /* ── Core cascade runner ─────────────────────────────────────────────────── */
  const runCascade = useCallback(async (
    queue: AgentFromWorkflow[],
    depth: number,
    cascadeFrom: AgentFromWorkflow | undefined,
    history: Message[],
    trimmed: string
  ): Promise<{ history: Message[]; done: boolean }> => {
    if (queue.length === 0 || depth > 3) return { history, done: true };

    if (depth === 0) setDiscussionStatus("thinking");
    else setDiscussionStatus("discussing");

    let anyDone = false;
    const nextWaves: { agents: AgentFromWorkflow[]; from: AgentFromWorkflow }[] = [];

    for (const agent of queue) {
      // Check if user injected a new message while we were processing
      if (pendingUserMsgRef.current) break;

      setRespondingAgents(s => new Set([...s, agent.id]));

      const delay = depth === 0 ? 400 + Math.random() * 500 : 800 + Math.random() * 700;
      await new Promise(r => setTimeout(r, delay));

      // Check again after delay
      if (pendingUserMsgRef.current) {
        setRespondingAgents(s => { const n = new Set(s); n.delete(agent.id); return n; });
        break;
      }

      try {
        const { text: reply, done } = await callAgent(agent, history, trimmed, cascadeFrom, depth);

        const aiMsg: Message = {
          id: `${Date.now()}_${agent.id}`,
          role: "ai",
          agentId: agent.id,
          agentName: agent.name,
          agentColor: agent.color,
          agentAvatar: agent.avatar,
          content: reply,
          timestamp: new Date(),
          replyToId: cascadeFrom?.id,
          replyToName: cascadeFrom?.name,
          replyToColor: cascadeFrom?.color,
          isDone: done,
        };

        history = [...history, aiMsg];
        setMessages([...history]);
        messagesRef.current = history;

        if (done || isConversationEnding(reply)) {
          anyDone = true;
        } else if (depth < 3) {
          const next = getMentionedAgents(reply, agent.id).slice(0, 1);
          if (next.length > 0) {
            nextWaves.push({ agents: next, from: agent });
          }
        }
      } catch (err) { console.error(err); anyDone = true; }
      finally {
        setRespondingAgents(s => { const n = new Set(s); n.delete(agent.id); return n; });
      }
    }

    if (!anyDone && nextWaves.length > 0 && !pendingUserMsgRef.current) {
      for (const wave of nextWaves) {
        if (pendingUserMsgRef.current) break;
        await new Promise(r => setTimeout(r, 400));
        const result = await runCascade(wave.agents, depth + 1, wave.from, history, trimmed);
        history = result.history;
        if (result.done) { anyDone = true; break; }
      }
    }

    return { history, done: anyDone };
  }, [callAgent, getMentionedAgents]);

  /* ── Main send ───────────────────────────────────────────────────────────── */
  const sendMessage = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    if (!chatMode) setChatMode(true);
    setInputText("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";

    const userMsg: Message = {
      id: Date.now().toString(), role: "user",
      content: trimmed, timestamp: new Date(),
    };

    // If processing, queue the message and let running cascade notice it
    if (processingRef.current) {
      pendingUserMsgRef.current = trimmed;
      const newHistory = [...messagesRef.current, userMsg];
      setMessages(newHistory);
      messagesRef.current = newHistory;
      return;
    }

    // Normal send
    let history: Message[] = [...messagesRef.current, userMsg];
    setMessages(history);
    messagesRef.current = history;
    setIsProcessing(true);
    processingRef.current = true;
    setDiscussionStatus("thinking");

    // Process loop — re-runs if user injects mid-conversation
    const processLoop = async (currentHistory: Message[], currentText: string) => {
      const { mentionAll, mentionedAgents } = parseMentions(currentText, agents);

      let initialQueue: AgentFromWorkflow[];
      if (mentionAll) {
        initialQueue = agents;
      } else if (mentionedAgents.length > 0) {
        initialQueue = mentionedAgents;
      } else {
        // No mention → respond with first 1-2 agents by default
        initialQueue = agents.slice(0, Math.min(2, agents.length));
      }

      const result = await runCascade(initialQueue, 0, undefined, currentHistory, currentText);
      currentHistory = result.history;

      // If user injected a message during processing, handle it now
      if (pendingUserMsgRef.current) {
        const injected = pendingUserMsgRef.current;
        pendingUserMsgRef.current = null;
        setDiscussionStatus("discussing");
        await processLoop(currentHistory, injected);
        return;
      }

      // Mark discussion done
      const divider: Message = {
        id: `div_${Date.now()}`, role: "divider",
        content: "Discussion complete", timestamp: new Date(),
      };
      const finalHistory = [...currentHistory, divider];
      setMessages(finalHistory);
      messagesRef.current = finalHistory;
      setDiscussionStatus("done");
      setIsProcessing(false);
      processingRef.current = false;
      setTimeout(() => setDiscussionStatus("idle"), 3000);
    };

    await processLoop(history, trimmed);
  }, [chatMode, agents, runCascade]);

  const resetChat = () => {
    setMessages([]);
    messagesRef.current = [];
    setChatMode(false);
    setInputText("");
    setDiscussionStatus("idle");
    setIsProcessing(false);
    processingRef.current = false;
    pendingUserMsgRef.current = null;
    if (textareaRef.current) textareaRef.current.style.height = "auto";
  };

  /* ── Mention dropdown logic ──────────────────────────────────────────────── */
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setInputText(val);
    e.target.style.height = "auto";
    e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";

    // Detect @mention typing
    const cursorPos = e.target.selectionStart ?? val.length;
    const textBefore = val.slice(0, cursorPos);
    const atMatch = textBefore.match(/@(\w*)$/);
    if (atMatch) {
      setMentionQuery(atMatch[1]);
      setMentionStartIdx(textBefore.length - atMatch[0].length);
      setShowMentionDropdown(true);
    } else {
      setShowMentionDropdown(false);
      setMentionStartIdx(null);
      setMentionQuery("");
    }
  };

  const handleMentionSelect = (name: string) => {
    if (mentionStartIdx === null) return;
    const before = inputText.slice(0, mentionStartIdx);
    const after = inputText.slice(mentionStartIdx + mentionQuery.length + 1); // +1 for @
    const newText = `${before}@${name} ${after}`;
    setInputText(newText);
    setShowMentionDropdown(false);
    setMentionQuery("");
    setMentionStartIdx(null);
    setTimeout(() => textareaRef.current?.focus(), 0);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (showMentionDropdown && (e.key === "Escape" || e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      if (e.key === "Escape") setShowMentionDropdown(false);
      return;
    }
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (inputText.trim()) sendMessage(inputText);
    }
  };

  /* ─── Trial exhausted ────────────────────────────────────────────────────── */
  if (isExhausted) return (
    <div style={{ position: "relative", width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#FAFAF8", overflow: "hidden" }}>
      <Blobs />
      <div style={{ position: "relative", zIndex: 1, textAlign: "center", padding: 32, display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
        {countdown && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 10, fontWeight: 600, color: "#9CA3AF", textTransform: "uppercase", letterSpacing: "0.1em" }}>Limit reached</span>
            <span style={{ fontSize: 48, fontWeight: 300, color: "#111827", letterSpacing: "-3px", fontVariantNumeric: "tabular-nums" }}>{countdown}</span>
            <span style={{ fontSize: 12, color: "#9CA3AF" }}>Resets at midnight</span>
          </div>
        )}
        <TrialExhaustedWall feature="support" />
      </div>
    </div>
  );

  /* ─── No workflow ─────────────────────────────────────────────────────────── */
  if (!activeWorkflow || agents.length === 0) return (
    <div style={{ position: "relative", width: "100%", height: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#FAFAF8", overflow: "hidden" }}>
      <Blobs />
      <div style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, textAlign: "center", padding: "0 32px" }}>
        <motion.div animate={{ rotate: [0, 14, -9, 0], scale: [1, 1.1, 0.95, 1] }} transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
          style={{ fontSize: 26, color: "#00E5FF", marginBottom: 6, textShadow: "0 0 12px rgba(0,229,255,0.4)" }}>✦</motion.div>
        <h1 style={{ fontSize: 30, fontWeight: 500, color: "#111827", margin: "0 0 6px", letterSpacing: "-0.7px" }}>Ask our AI anything</h1>
        <p style={{ fontSize: 14, color: "#9CA3AF", margin: "0 0 36px", maxWidth: 300, lineHeight: 1.65 }}>
          Deploy a workflow to activate your AI team, then chat with all agents here.
        </p>
        <button onClick={() => onNavigateToBuilder?.()}
          style={{ background: "#111827", color: "#FAFAF8", border: "none", padding: "11px 28px", fontSize: 13, fontWeight: 500, borderRadius: 100, cursor: "pointer", boxShadow: "0 2px 16px rgba(0,0,0,0.14)" }}>
          Open Workflow Builder →
        </button>
      </div>
    </div>
  );

  /* ════════════════════════════════════════════════════════════════════════════
     MAIN UI
  ════════════════════════════════════════════════════════════════════════════ */
  const statusLabel =
    discussionStatus === "thinking" ? "Agents are thinking…" :
      discussionStatus === "discussing" ? "Agents are discussing…" :
        discussionStatus === "done" ? "Discussion complete" : "";

  const isActive = respondingAgents.size > 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: "#FAFAF8", fontFamily: "'Inter',system-ui,sans-serif", position: "relative", overflow: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&display=swap');
        .cs-scroll::-webkit-scrollbar { width: 6px; }
        .cs-scroll::-webkit-scrollbar-track { background: transparent; }
        .cs-scroll::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.15); border-radius: 4px; }
        .cs-scroll::-webkit-scrollbar-thumb:hover { background: rgba(0,0,0,0.25); }
        .cs-input { font-family:inherit }
        .cs-input:focus { outline:none }
        .cs-input::placeholder { color:#C4B5A0 }
        .sug { cursor:pointer; transition:background .16s,transform .16s,box-shadow .16s }
        .sug:hover { background:rgba(255,255,255,.96)!important; transform:translateY(-2px); box-shadow:0 8px 28px rgba(0,0,0,.09)!important }
        .sug:active { transform:translateY(0) }
        .chip { cursor:pointer; transition:filter .14s,transform .1s }
        .chip:hover { filter:brightness(.9) }
        .chip:active { transform:scale(.95) }
        .send-btn { transition:background .15s,transform .12s,opacity .15s }
        .send-btn:not(:disabled):active { transform:scale(.88)!important }
        .mention-scroll::-webkit-scrollbar { width: 4px }
        .mention-scroll::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.1); border-radius: 4px }
      `}</style>

      <Blobs />

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div style={{ position: "relative", zIndex: 10, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "13px 22px", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ display: "flex" }}>
            {agents.slice(0, 5).map((a, i) => (
              <div key={a.id} title={a.name} style={{ width: 28, height: 28, borderRadius: 9, background: a.color, display: "flex", alignItems: "center", justifyContent: "center", border: "2px solid rgba(255,255,255,.88)", marginLeft: i > 0 ? -9 : 0, position: "relative", zIndex: 10 - i, boxShadow: `0 1px 5px ${a.color}44` }}>
                <span style={{ fontSize: 8, fontWeight: 700, color: "#fff" }}>{a.avatar}</span>
              </div>
            ))}
            {agents.length > 5 && (
              <div style={{ width: 28, height: 28, borderRadius: 9, background: "rgba(0,0,0,.08)", display: "flex", alignItems: "center", justifyContent: "center", border: "2px solid rgba(255,255,255,.88)", marginLeft: -9 }}>
                <span style={{ fontSize: 8, fontWeight: 600, color: "#78716C" }}>+{agents.length - 5}</span>
              </div>
            )}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <motion.div
              animate={isActive ? { scale: [1, 1.4, 1], opacity: [1, 0.6, 1] } : {}}
              transition={{ repeat: Infinity, duration: 1.4, ease: "easeInOut" }}
              style={{ width: 6, height: 6, borderRadius: "50%", background: isActive ? "#F59E0B" : "#22C55E", boxShadow: isActive ? "0 0 7px rgba(245,158,11,.7)" : "0 0 7px rgba(34,197,94,.7)" }} />
            <span style={{ fontSize: 12, color: "#78716C", fontWeight: 500 }}>
              {isActive ? statusLabel : `${agents.length} agent${agents.length !== 1 ? "s" : ""} online`}
            </span>
          </div>
        </div>
        {chatMode && (
          <button onClick={resetChat}
            style={{ background: "rgba(255,255,255,.72)", border: "1px solid rgba(0,0,0,.07)", cursor: "pointer", fontSize: 12, color: "#78716C", fontWeight: 500, padding: "5px 14px", borderRadius: 100, backdropFilter: "blur(10px)" }}>
            New chat
          </button>
        )}
      </div>

      {/* ── Body ───────────────────────────────────────────────────────────── */}
      <div style={{ flex: 1, position: "relative", zIndex: 1, minHeight: 0, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <AnimatePresence mode="wait">

          {/* ── Welcome ────────────────────────────────────────────────── */}
          {!chatMode ? (
            <motion.div key="welcome"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.38, ease: [.25, .1, .25, 1] }}
              style={{ flex: 1, minHeight: 0, overflowY: "auto", overflowX: "hidden", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "0 24px 130px" }}>

              <motion.div animate={{ rotate: [0, 14, -9, 0], scale: [1, 1.12, .94, 1] }} transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
                style={{ fontSize: 26, color: "#00E5FF", textShadow: "0 0 12px rgba(0,229,255,0.4)", marginBottom: 18 }}>✦</motion.div>

              <h1 style={{ fontSize: 36, fontWeight: 500, color: "#111827", margin: "0 0 10px", letterSpacing: "-1px", textAlign: "center", lineHeight: 1.15 }}>
                Ask our AI anything
              </h1>

              <div style={{ width: "100%", maxWidth: 660 }}>
                <p style={{ fontSize: 10, fontWeight: 600, color: "#C4B5A0", textTransform: "uppercase", letterSpacing: "0.13em", textAlign: "center", margin: "0 0 14px" }}>
                  Suggestions on what to ask our AI
                </p>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(148px, 1fr))", gap: 10 }}>
                  {suggestions.map((text, i) => (
                    <motion.div key={i} className="sug"
                      initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.08 + i * .07, duration: 0.32 }}
                      onClick={() => { setInputText(text); textareaRef.current?.focus(); }}
                      style={{ background: "rgba(255,255,255,.65)", border: "1px solid rgba(255,255,255,.92)", borderRadius: 14, padding: "14px 15px", boxShadow: "0 1px 8px rgba(0,0,0,.04)", backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)" }}>
                      <div style={{ fontSize: 16, color: "#00C2E0", marginBottom: 9, opacity: .75 }}>{ICONS[i]}</div>
                      <div style={{ fontSize: 13, color: "#44403C", fontWeight: 400, lineHeight: 1.5 }}>{text}</div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>

          ) : (
            /* ── Chat ────────────────────────────────────────────────── */
            <motion.div key="chat" ref={scrollRef} className="cs-scroll"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.28 }}
              style={{ flex: 1, minHeight: 0, overflowY: "auto", overflowX: "hidden", padding: "12px 0 8px" }}>

              <div style={{ maxWidth: 740, width: "100%", margin: "0 auto", padding: "0 20px 8px", display: "flex", flexDirection: "column" }}>

                {/* Session pill */}
                <div style={{ display: "flex", justifyContent: "center", marginBottom: 24 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 16px", background: "rgba(255,255,255,.6)", border: "1px solid rgba(255,255,255,.85)", borderRadius: 100, backdropFilter: "blur(10px)", boxShadow: "0 1px 6px rgba(0,0,0,.04)" }}>
                    <div style={{ width: 5, height: 5, borderRadius: "50%", background: "#22C55E", boxShadow: "0 0 5px rgba(34,197,94,.6)" }} />
                    <span style={{ fontSize: 11, color: "#78716C", fontWeight: 500 }}>
                      {agents.map(a => a.name).join(", ")} · Group session · Ketik @ untuk mention
                    </span>
                  </div>
                </div>

                {/* Messages */}
                <AnimatePresence initial={false}>
                  {messages.map(msg => {

                    /* ── Divider ── */
                    if (msg.role === "divider") return (
                      <motion.div key={msg.id}
                        initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: .3 }}
                        style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, margin: "20px 0 24px" }}>
                        <div style={{ flex: 1, height: 1, background: "linear-gradient(to right, transparent, rgba(0,0,0,.06))" }} />
                        <div style={{ display: "flex", alignItems: "center", gap: 5, padding: "5px 12px", background: "rgba(255,255,255,.72)", border: "1px solid rgba(0,0,0,.06)", borderRadius: 100, backdropFilter: "blur(8px)" }}>
                          <div style={{ width: 14, height: 14, borderRadius: "50%", background: "#22C55E", display: "flex", alignItems: "center", justifyContent: "center" }}>
                            <CheckIcon />
                          </div>
                          <span style={{ fontSize: 11, color: "#78716C", fontWeight: 500 }}>Discussion complete</span>
                        </div>
                        <div style={{ flex: 1, height: 1, background: "linear-gradient(to left, transparent, rgba(0,0,0,.06))" }} />
                      </motion.div>
                    );

                    const isUser = msg.role === "user";
                    return (
                      <motion.div key={msg.id}
                        initial={{ opacity: 0, y: 10, scale: .97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ duration: .25, ease: [.25, .1, .25, 1] }}
                        style={{ display: "flex", gap: 10, marginBottom: 16, flexDirection: isUser ? "row-reverse" : "row", alignItems: "flex-end" }}>

                        {/* Avatar */}
                        {isUser ? (
                          <div style={{ width: 30, height: 30, borderRadius: 10, flexShrink: 0, background: "#1C1917", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 10px rgba(0,0,0,.18)" }}>
                            <span style={{ fontSize: 8, fontWeight: 700, color: "#FAFAF9" }}>YOU</span>
                          </div>
                        ) : (
                          <div style={{ width: 30, height: 30, borderRadius: 10, flexShrink: 0, background: msg.agentColor ?? "#6B7280", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 2px 10px ${msg.agentColor ?? "#6B7280"}50` }}>
                            <span style={{ fontSize: 8, fontWeight: 700, color: "#fff" }}>{msg.agentAvatar}</span>
                          </div>
                        )}

                        <div style={{ display: "flex", flexDirection: "column", gap: 4, maxWidth: "74%", alignItems: isUser ? "flex-end" : "flex-start" }}>

                          {/* Name + reply label */}
                          <div style={{ display: "flex", alignItems: "center", gap: 6, flexDirection: isUser ? "row-reverse" : "row" }}>
                            {!isUser && (
                              <span style={{ fontSize: 11, fontWeight: 600, color: msg.agentColor ?? "#6B7280" }}>{msg.agentName}</span>
                            )}
                            {!isUser && msg.replyToName && (
                              <span style={{ fontSize: 10, color: "#C4B5A0", display: "flex", alignItems: "center", gap: 2 }}>
                                ↩ <span style={{ color: msg.replyToColor ?? "#C4B5A0", fontWeight: 500 }}>{msg.replyToName}</span>
                              </span>
                            )}
                            <span style={{ fontSize: 10, color: "#C4B5A0" }}>{fmt(msg.timestamp)}</span>
                          </div>

                          {/* Bubble */}
                          <div style={{
                            padding: "11px 15px",
                            fontSize: 13.5, lineHeight: 1.68, whiteSpace: "pre-wrap", wordBreak: "break-word",
                            background: isUser ? "#1C1917" : "rgba(255,255,255,.80)",
                            color: isUser ? "#FAFAF9" : "#1C1917",
                            border: isUser ? "none" : "1px solid rgba(255,255,255,.92)",
                            borderRadius: isUser ? "14px 14px 4px 14px" : "4px 14px 14px 14px",
                            backdropFilter: isUser ? "none" : "blur(16px)",
                            WebkitBackdropFilter: isUser ? "none" : "blur(16px)",
                            boxShadow: isUser ? "0 4px 20px rgba(0,0,0,.20)" : "0 2px 12px rgba(0,0,0,.05)",
                            position: "relative", overflow: "hidden",
                          }}>
                            {!isUser && msg.agentColor && (
                              <div style={{ position: "absolute", left: 0, top: 10, bottom: 10, width: 2.5, borderRadius: 4, background: msg.agentColor, opacity: .65 }} />
                            )}
                            <div style={{ paddingLeft: isUser ? 0 : 10 }}>
                              {renderContentWithMentions(msg.content, agents)}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>

                {/* Typing indicators */}
                <AnimatePresence>
                  {Array.from(respondingAgents).map(agentId => {
                    const agent = agents.find(a => a.id === agentId);
                    if (!agent) return null;
                    return (
                      <motion.div key={`t_${agentId}`}
                        initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: .9 }}
                        transition={{ duration: .2 }}
                        style={{ display: "flex", gap: 10, marginBottom: 12, alignItems: "flex-end" }}>
                        <div style={{ width: 30, height: 30, borderRadius: 10, flexShrink: 0, background: agent.color, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 2px 10px ${agent.color}44`, opacity: .88 }}>
                          <span style={{ fontSize: 8, fontWeight: 700, color: "#fff" }}>{agent.avatar}</span>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                          <div style={{ fontSize: 11, fontWeight: 600, color: agent.color }}>
                            {agent.name} <span style={{ color: "#C4B5A0", fontWeight: 400 }}>is thinking…</span>
                          </div>
                          <div style={{ padding: "10px 14px", borderRadius: "4px 14px 14px 14px", background: "rgba(255,255,255,.80)", border: "1px solid rgba(255,255,255,.92)", backdropFilter: "blur(16px)", display: "inline-flex", boxShadow: "0 2px 10px rgba(0,0,0,.04)", position: "relative", overflow: "hidden" }}>
                            <div style={{ position: "absolute", left: 0, top: 8, bottom: 8, width: 2.5, borderRadius: 4, background: agent.color, opacity: .5 }} />
                            <div style={{ paddingLeft: 10 }}><TypingDots color={agent.color} /></div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Input area ─────────────────────────────────────────────────────── */}
      <div style={{ position: "relative", zIndex: 10, padding: "10px 22px 20px", flexShrink: 0 }}>
        <div style={{ maxWidth: 700, margin: "0 auto" }}>

          {/* Quick @mention chips */}
          <AnimatePresence>
            {chatMode && agents.length >= 1 && (
              <motion.div key="chips"
                initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }}
                transition={{ duration: .2 }}
                style={{ display: "flex", gap: 6, marginBottom: 10, flexWrap: "wrap", alignItems: "center" }}>

                {/* @all chip */}
                <button className="chip"
                  onClick={() => {
                    const m = "@all ";
                    setInputText(p => p.endsWith(" ") || p === "" ? p + m : p + " " + m);
                    textareaRef.current?.focus();
                  }}
                  style={{ fontSize: 11, fontWeight: 600, color: "#00C2E0", background: "rgba(0,229,255,0.08)", border: "1px solid rgba(0,229,255,0.22)", padding: "3px 10px", borderRadius: 100, cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}>
                  ✦ @all
                </button>

                {agents.map(a => (
                  <button key={a.id} className="chip"
                    onClick={() => {
                      const m = `@${a.name} `;
                      setInputText(p => p.endsWith(" ") || p === "" ? p + m : p + " " + m);
                      textareaRef.current?.focus();
                    }}
                    style={{ fontSize: 11, fontWeight: 500, color: a.color, background: a.color + "16", border: `1px solid ${a.color}30`, padding: "3px 10px", borderRadius: 100, cursor: "pointer" }}>
                    @{a.name}
                  </button>
                ))}
                <span style={{ fontSize: 10, color: "#D6CBC0" }}>tap to mention · ketik @ untuk autocomplete</span>
              </motion.div>
            )}

            {/* Processing indicator — non-blocking */}
            {isActive && (
              <motion.div key="processing-banner"
                initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}
                transition={{ duration: .22 }}
                style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginBottom: 10, padding: "6px 16px", background: "rgba(245,158,11,.07)", border: "1px solid rgba(245,158,11,.18)", borderRadius: 100, backdropFilter: "blur(8px)" }}>
                <div style={{ display: "flex", gap: 3 }}>
                  {agents.slice(0, 3).map((a, i) => (
                    <motion.div key={a.id}
                      animate={{ scale: [1, 1.3, 1], opacity: [0.5, 1, 0.5] }}
                      transition={{ repeat: Infinity, duration: 1.2, delay: i * 0.2 }}
                      style={{ width: 6, height: 6, borderRadius: "50%", background: a.color }} />
                  ))}
                </div>
                <span style={{ fontSize: 12, color: "#92400E", fontWeight: 500 }}>
                  {statusLabel} — kamu tetap bisa kirim pesan
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Input bar — NEVER locked */}
          <div ref={inputAreaRef} style={{ position: "relative" }}>
            {/* Mention dropdown */}
            <AnimatePresence>
              {showMentionDropdown && (
                <MentionDropdown
                  agents={agents}
                  query={mentionQuery}
                  onSelect={handleMentionSelect}
                  visible={showMentionDropdown}
                />
              )}
            </AnimatePresence>

            <div style={{
              display: "flex", alignItems: "flex-end", gap: 10,
              background: "rgba(255,255,255,.84)",
              backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
              border: "1px solid rgba(255,255,255,.96)",
              borderRadius: 18, padding: "10px 10px 10px 18px",
              boxShadow: "0 4px 40px rgba(0,0,0,.08), 0 1px 2px rgba(0,0,0,.04)",
              transition: "all .3s ease",
            }}
              onFocusCapture={e => { (e.currentTarget as HTMLElement).style.boxShadow = "0 6px 48px rgba(0,229,255,.15), 0 1px 2px rgba(0,0,0,.04)"; }}
              onBlurCapture={e => { (e.currentTarget as HTMLElement).style.boxShadow = "0 4px 40px rgba(0,0,0,.08), 0 1px 2px rgba(0,0,0,.04)"; }}>

              {/* @ button */}
              <button
                onClick={() => {
                  const val = inputText;
                  const newVal = val.endsWith(" ") || val === "" ? val + "@" : val + " @";
                  setInputText(newVal);
                  setShowMentionDropdown(true);
                  setMentionQuery("");
                  setMentionStartIdx(newVal.length - 1);
                  setTimeout(() => textareaRef.current?.focus(), 0);
                }}
                style={{ width: 28, height: 28, borderRadius: 8, border: "1px solid rgba(0,0,0,0.08)", background: "rgba(0,0,0,0.03)", color: "#78716C", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}
                title="Mention someone">
                <AtIcon />
              </button>

              <textarea ref={textareaRef} className="cs-input"
                value={inputText}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
                placeholder={isActive ? "AI sedang menjawab — kamu bisa tetap kirim pesan…" : "Type a message, use @all or @AIName"}
                rows={1}
                style={{
                  flex: 1, background: "none", border: "none",
                  fontSize: 13.5, color: "#1C1917",
                  lineHeight: 1.6, minHeight: 24, maxHeight: 120,
                  resize: "none", padding: "3px 0",
                }}
              />
              <button className="send-btn"
                onClick={() => { if (inputText.trim()) sendMessage(inputText); }}
                disabled={!inputText.trim()}
                style={{
                  width: 36, height: 36, borderRadius: 12, border: "none",
                  background: !inputText.trim() ? "rgba(0,0,0,.05)" : "#1C1917",
                  color: !inputText.trim() ? "#C4B5A0" : "#FAFAF9",
                  cursor: !inputText.trim() ? "not-allowed" : "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                }}>
                <SendIcon />
              </button>
            </div>
          </div>

          <p style={{ textAlign: "center", fontSize: 11, color: "#D6CBC0", margin: "8px 0 0", letterSpacing: "0.02em" }}>
            Enter to send · Shift+Enter for new line · @ untuk mention · @all untuk semua AI
          </p>
        </div>
      </div>
    </div>
  );
};

export default CustomerSupport;