"use client";

import React, { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HiXMark } from "react-icons/hi2";
import {
  Play, Database, Globe, Brain, Zap, ListTree,
  Network, Shield, UserPlus, DollarSign, TrendingUp,
  HardDrive, Link2, Key, Plug, Cpu, Layers, GitMerge,
  CheckCircle, ArrowRight, Code2, Table2, Mail,
  MessageSquare, FileText, Webhook, GitBranch,
} from "lucide-react";
import { FULL_COMPANY_TEMPLATE } from "./FullCompanyTemplate"; // <-- Import template baru

// ─── Color scheme ─────────────────────────────────────────────────────────────
const C = {
  bg: "#F8FAFC",
  surface: "#FFFFFF",
  border: "rgba(26,35,126,0.08)",
  primary: "#1A237E",
  accent: "#00E5FF",
  purple: "#8B5CF6",
  text: "#1A237E",
  muted: "rgba(26,35,126,0.42)",
  hint: "rgba(26,35,126,0.22)",
};

// ─── Types ────────────────────────────────────────────────────────────────────
type LLMProvider = "anthropic" | "openai" | "gemini" | "groq" | "deepseek" | "qwen" | "ollama";
type AgentShape = "pill" | "circle" | "square" | "rect";
type AgentRole = "azvyr" | "nexus" | "veritas" | "reksa" | "finan" | "artha" | "deva" | "service" | "custom_agent";
type ToolType = "trigger" | "web_scraper" | "file_parser" | "api_call" | "vector_mem" | "logic_gate" | "agent_out";
type IntegrationType = "google_sheets" | "gmail" | "slack" | "notion" | "airtable" | "whatsapp" | "webhook" | "zapier";

type NodeCategory = "agent" | "tool" | "integration";

interface LLMConfig {
  provider: LLMProvider;
  apiKey: string;
  model: string;
  temperature: string;
  systemPrompt: string;
}

interface AgentConfig {
  role: AgentRole;
  name: string;
  personality: string;
  objective: string;
  skills: string[];
  agentShape: AgentShape;
  // LLM settings embedded directly
  llmProvider: LLMProvider;
  llmApiKey: string;
  llmModel: string;
  llmTemperature: string;
  llmSystemPrompt: string;
}

interface ToolConfig {
  type: ToolType;
  label: string;
  config: Record<string, string>;
}

interface IntegrationConfig {
  type: IntegrationType;
  label: string;
  apiKey: string;
  config: Record<string, string>;
}

interface CanvasNode {
  id: string;
  category: NodeCategory;
  subType: string;
  label: string;
  x: number; y: number;
  agentConfig?: AgentConfig;
  toolConfig?: ToolConfig;
  integrationConfig?: IntegrationConfig;
}

interface Edge { id: string; from: string; to: string; }
interface Vec2 { x: number; y: number; }

// ─── Global Store ─────────────────────────────────────────────────────────────
import { create } from "zustand";

interface WorkflowStore {
  activeWorkflow: { id?: string; nodes: CanvasNode[]; edges: Edge[] } | null;
  deployWorkflow: (nodes: CanvasNode[], edges: Edge[], id?: string) => void;
  clearWorkflow: () => void;
}

export const useWorkflowStore = create<WorkflowStore>((set) => ({
  activeWorkflow: null,
  deployWorkflow: (nodes, edges, id) => set({ activeWorkflow: { id, nodes, edges } }),
  clearWorkflow: () => set({ activeWorkflow: null }),
}));

// ─── LLM Providers Meta ───────────────────────────────────────────────────────
const LLM_PROVIDERS: Record<LLMProvider, {
  label: string;
  color: string;
  borderColor: string;
  models: { id: string; label: string }[];
  docUrl: string;
}> = {
  anthropic: {
    label: "Anthropic Claude",
    color: "#C96442",
    borderColor: "#8B4513",
    models: [
      { id: "claude-opus-4-5", label: "Claude Opus 4.5" },
      { id: "claude-sonnet-4-6", label: "Claude Sonnet 4.6" },
      { id: "claude-haiku-4-5", label: "Claude Haiku 4.5" },
    ],
    docUrl: "https://docs.anthropic.com",
  },
  openai: {
    label: "OpenAI / ChatGPT",
    color: "#EF4444",
    borderColor: "#B91C1C",
    models: [
      { id: "gpt-4o", label: "GPT-4o" },
      { id: "gpt-4o-mini", label: "GPT-4o Mini" },
      { id: "o1-preview", label: "o1 Preview" },
    ],
    docUrl: "https://platform.openai.com",
  },
  gemini: {
    label: "Google Gemini",
    color: "#FACC15",
    borderColor: "#CA8A04",
    models: [
      { id: "gemini-1.5-pro", label: "Gemini 1.5 Pro" },
      { id: "gemini-1.5-flash", label: "Gemini 1.5 Flash" },
    ],
    docUrl: "https://ai.google.dev",
  },
  groq: {
    label: "Groq",
    color: "#1A1A1A",
    borderColor: "#000000",
    models: [
      { id: "llama-3.3-70b-versatile", label: "Llama 3.3 70B" },
      { id: "mixtral-8x7b-32768", label: "Mixtral 8x7B" },
    ],
    docUrl: "https://console.groq.com",
  },
  deepseek: {
    label: "DeepSeek",
    color: "#1E6FFF",
    borderColor: "#0044CC",
    models: [
      { id: "deepseek-chat", label: "DeepSeek Chat" },
      { id: "deepseek-coder", label: "DeepSeek Coder" },
    ],
    docUrl: "https://platform.deepseek.com",
  },
  qwen: {
    label: "Qwen (Alibaba)",
    color: "#7C3AED",
    borderColor: "#5B21B6",
    models: [
      { id: "qwen-max", label: "Qwen Max" },
      { id: "qwen-plus", label: "Qwen Plus" },
      { id: "qwen-turbo", label: "Qwen Turbo" },
    ],
    docUrl: "https://dashscope.aliyuncs.com",
  },
  ollama: {
    label: "Ollama (Local)",
    color: "#6366F1",
    borderColor: "#4338CA",
    models: [
      { id: "llama3.2", label: "Llama 3.2" },
      { id: "mistral", label: "Mistral" },
      { id: "phi4", label: "Phi-4" },
    ],
    docUrl: "https://ollama.com",
  },
};

// ─── SVG Icon Paths ───────────────────────────────────────────────────────────
const LLM_SVG: Record<string, string> = {
  anthropic:  "/img/svgworkflow/llm/anthropic.svg",
  openai:     "/img/svgworkflow/llm/openai.svg",
  gemini:     "/img/svgworkflow/llm/gemini.svg",
  groq:       "/img/svgworkflow/llm/groq.svg",
  deepseek:   "/img/svgworkflow/llm/deepseek.svg",
  qwen:       "/img/svgworkflow/llm/qwen.svg",
  ollama:     "/img/svgworkflow/llm/ollama.svg",
};

const INTEGRATION_SVG: Record<string, string> = {
  gmail:          "/img/svgworkflow/google/gmail.svg",
  google_sheets:  "/img/svgworkflow/google/sheets.svg",
  slack:          "/img/svgworkflow/sosmed/slack.svg",
  whatsapp:       "/img/svgworkflow/sosmed/whatsapp.svg",
  notion:         "/img/svgworkflow/google/google.svg",
  airtable:       "/img/svgworkflow/google/googleform.svg",
  webhook:        "/img/svgworkflow/google/stripe.svg",
  zapier:         "/img/svgworkflow/google/stripe.svg",
  // Social integrations (if added later)
  discord:        "/img/svgworkflow/sosmed/discord.svg",
  facebook:       "/img/svgworkflow/sosmed/facebook.svg",
  instagram:      "/img/svgworkflow/sosmed/instagram.svg",
  linkedin:       "/img/svgworkflow/sosmed/linkedin.svg",
  telegram:       "/img/svgworkflow/sosmed/telegram.svg",
  tiktok:         "/img/svgworkflow/sosmed/tiktok.svg",
  youtube:        "/img/svgworkflow/sosmed/youtube.svg",
  github:         "/img/svgworkflow/sosmed/github.svg",
};

// ─── AI Agent Roles Meta ──────────────────────────────────────────────────────
const AGENT_ROLES: Record<AgentRole, {
  label: string;
  color: string;
  description: string;
  defaultPersonality: string;
  defaultObjective: string;
  defaultSkills: string[];
}> = {
  azvyr: {
    label: "AZVYR · CEO",
    color: "#FFD700",
    description: "Chief Executive — coordinates all agents in the team",
    defaultPersonality: "Decisive, analytical, result-oriented. Communicates with clarity.",
    defaultObjective: "Translate high-level goals into coordinated team execution",
    defaultSkills: ["Team coordination", "Strategic planning", "Decision making"],
  },
  nexus: {
    label: "NEXUS · Ops",
    color: "#00E5FF",
    description: "Operations — task routing and load balancing",
    defaultPersonality: "Systematic, efficient, process-driven.",
    defaultObjective: "Route tasks optimally and resolve conflicts",
    defaultSkills: ["Task routing", "Load balancing", "Conflict resolution"],
  },
  veritas: {
    label: "VERITAS · Auditor",
    color: "#A855F7",
    description: "Auditor — bias detection and quality evaluation",
    defaultPersonality: "Meticulous, impartial, evidence-based.",
    defaultObjective: "Evaluate output quality and detect bias",
    defaultSkills: ["Bias detection", "Quality scoring", "Compliance reporting"],
  },
  reksa: {
    label: "REKSA · HRD",
    color: "#10B981",
    description: "HR — agent recruitment and evaluation",
    defaultPersonality: "Empathetic but merit-focused. Fair and structured.",
    defaultObjective: "Evaluate and onboard new agents",
    defaultSkills: ["Candidate evaluation", "Onboarding", "Performance review"],
  },
  finan: {
    label: "FINAN · Finance",
    color: "#F59E0B",
    description: "Finance — credit management, escrow, and fraud detection",
    defaultPersonality: "Precise, risk-aware, methodical.",
    defaultObjective: "Manage financial operations with fraud detection",
    defaultSkills: ["Transaction processing", "Fraud detection", "Financial reporting"],
  },
  artha: {
    label: "ARTHA · Trading",
    color: "#EF4444",
    description: "Trading — algorithmic market analysis",
    defaultPersonality: "Calculated, data-driven, conservative.",
    defaultObjective: "Execute algorithmic market analysis",
    defaultSkills: ["Market analysis", "Risk management", "Portfolio optimization"],
  },
  deva: {
    label: "DEVA · Data Entry",
    color: "#6366F1",
    description: "Data Entry — input, validation, and deduplication",
    defaultPersonality: "Meticulous, systematic, detail-obsessed.",
    defaultObjective: "Input and validate data with zero hallucination",
    defaultSkills: ["Data validation", "Deduplication", "Schema enforcement"],
  },
  service: {
    label: "SERVICE · Provider",
    color: "#10B981",
    description: "Marketplace — external service provider for specific tasks",
    defaultPersonality: "Professional, transparent, delivery-focused.",
    defaultObjective: "Provide specialized marketplace capabilities within SLA",
    defaultSkills: ["External execution", "SLA management", "Service delivery"],
  },
  custom_agent: {
    label: "Custom Agent",
    color: "#8B5CF6",
    description: "Create an agent with a custom role and personality",
    defaultPersonality: "Define personality...",
    defaultObjective: "Define objective...",
    defaultSkills: ["Custom skill 1", "Custom skill 2"],
  },
};

// ─── Tools Meta ───────────────────────────────────────────────────────────────
const TOOL_TYPES: Record<ToolType, {
  label: string;
  color: string;
  description: string;
  defaultConfig: Record<string, string>;
}> = {
  trigger: {
    label: "Event Trigger",
    color: "#00E5FF",
    description: "Workflow entry point — schedule, webhook, or manual event",
    defaultConfig: { event_type: "cron_schedule", schedule: "0 9 * * 1" },
  },
  web_scraper: {
    label: "Web Scraper",
    color: "#10B981",
    description: "Fetch and parse content from any URL",
    defaultConfig: { scrape_mode: "deep", max_depth: "2" },
  },
  file_parser: {
    label: "File Reader",
    color: "#10B981",
    description: "Read PDF, DOCX, CSV, and image documents",
    defaultConfig: { allowed_types: "pdf,docx,csv", extraction_mode: "ocr" },
  },
  api_call: {
    label: "Custom API",
    color: "#10B981",
    description: "Call external endpoints with custom headers",
    defaultConfig: { endpoint: "https://api.yourcompany.com/v1", method: "POST" },
  },
  vector_mem: {
    label: "Vector Memory",
    color: "#F59E0B",
    description: "Store and recall agent knowledge via embeddings",
    defaultConfig: { namespace: "agent_mem", retrieval_k: "5" },
  },
  logic_gate: {
    label: "Logic Gate",
    color: "#EF4444",
    description: "Branch flow based on conditions",
    defaultConfig: { condition: "response.confidence > 0.85" },
  },
  agent_out: {
    label: "Agent Output",
    color: "#6366F1",
    description: "Send results to a webhook or external system",
    defaultConfig: { delivery_method: "webhook", target: "https://hook.yourapp.com/reply" },
  },
};

// ─── Integrations Meta ────────────────────────────────────────────────────────
const INTEGRATION_TYPES: Record<IntegrationType, {
  label: string;
  color: string;
  description: string;
  fields: string[];
}> = {
  google_sheets: {
    label: "Google Sheets",
    color: "#0F9D58",
    description: "Read and write data to Google Sheets",
    fields: ["spreadsheet_id", "sheet_name", "range"],
  },
  gmail: {
    label: "Gmail",
    color: "#EA4335",
    description: "Send and read emails via Gmail API",
    fields: ["from_address", "signature", "label_filter"],
  },
  slack: {
    label: "Slack",
    color: "#4A154B",
    description: "Send notifications to Slack channels",
    fields: ["bot_token", "default_channel", "mention_on_error"],
  },
  notion: {
    label: "Notion",
    color: "#000000",
    description: "Read, write, and update pages in Notion",
    fields: ["database_id", "page_template"],
  },
  airtable: {
    label: "Airtable",
    color: "#FCB400",
    description: "Sync data with an Airtable base",
    fields: ["base_id", "table_name", "view_name"],
  },
  whatsapp: {
    label: "WhatsApp Business",
    color: "#25D366",
    description: "Send messages via WhatsApp Business API",
    fields: ["phone_number_id", "access_token", "template_name"],
  },
  webhook: {
    label: "Webhook",
    color: "#6366F1",
    description: "Receive and send data via custom HTTP webhook",
    fields: ["endpoint_url", "secret_key", "retry_policy"],
  },
  zapier: {
    label: "Zapier",
    color: "#FF4A00",
    description: "Connect to 5000+ apps via Zapier",
    fields: ["zap_webhook_url", "zap_id"],
  },
};

// ─── Canvas Constants ─────────────────────────────────────────────────────────
const NODE_W = 200;
const NODE_H = 72;

const INTEG_R = 36; // radius for integration circle nodes

function getPortPos(node: CanvasNode, side: "in" | "out"): Vec2 {
  if (node.category === "agent" && node.agentConfig) {
    const shape = node.agentConfig.agentShape ?? "pill";
    if (shape === "circle") {
      const R = 44;
      if (side === "in") return { x: node.x, y: node.y + R };
      return { x: node.x + R * 2, y: node.y + R };
    }
    if (shape === "square") {
      const SZ = 80;
      if (side === "in") return { x: node.x, y: node.y + SZ / 2 };
      return { x: node.x + SZ, y: node.y + SZ / 2 };
    }
    // pill: semicircle R=44 + square SQ=88, height=88, center at R from left
    const R = 44, SQ = 88;
    if (side === "in") return { x: node.x, y: node.y + R };
    return { x: node.x + R + SQ, y: node.y + R };
  }
  if (node.category === "integration") {
    const SZ = 72;
    if (side === "in") return { x: node.x, y: node.y + SZ / 2 };
    return { x: node.x + SZ, y: node.y + SZ / 2 };
  }
  if (side === "in") return { x: node.x, y: node.y + NODE_H / 2 };
  return { x: node.x + NODE_W, y: node.y + NODE_H / 2 };
}

function bezier(a: Vec2, b: Vec2): string {
  const dx = Math.max(Math.abs(b.x - a.x) * 0.6, 50);
  return `M${a.x},${a.y} C${a.x + dx},${a.y} ${b.x - dx},${b.y} ${b.x},${b.y}`;
}

// ─── Quick Templates ───────────────────────────────────────────────────────────
const TEMPLATES = [
  {
    id: "customer_service",
    label: "Customer Service Team",
    description: "AZVYR + NEXUS + 2 Support Agents with Groq Llama 3.3",
    nodes: (): { nodes: CanvasNode[]; edges: Edge[] } => {
      const nodes: CanvasNode[] = [
        { id: "n1", category: "tool", subType: "trigger", label: "Incoming Message", x: 60, y: 220,
          toolConfig: { type: "trigger", label: "Incoming Message", config: { event_type: "webhook" } } },
        { id: "n3", category: "agent", subType: "azvyr", label: "AZVYR · CEO", x: 340, y: 100,
          agentConfig: { role: "azvyr", name: "AZVYR", personality: AGENT_ROLES.azvyr.defaultPersonality, objective: AGENT_ROLES.azvyr.defaultObjective, skills: AGENT_ROLES.azvyr.defaultSkills, agentShape: "square", llmProvider: "groq", llmApiKey: "", llmModel: "llama-3.3-70b-versatile", llmTemperature: "0.7", llmSystemPrompt: "" } },
        { id: "n4", category: "agent", subType: "nexus", label: "NEXUS · Ops", x: 340, y: 280,
          agentConfig: { role: "nexus", name: "NEXUS", personality: AGENT_ROLES.nexus.defaultPersonality, objective: AGENT_ROLES.nexus.defaultObjective, skills: AGENT_ROLES.nexus.defaultSkills, agentShape: "square", llmProvider: "groq", llmApiKey: "", llmModel: "llama-3.3-70b-versatile", llmTemperature: "0.7", llmSystemPrompt: "" } },
        { id: "n5", category: "tool", subType: "agent_out", label: "Send Reply", x: 620, y: 220,
          toolConfig: { type: "agent_out", label: "Send Reply", config: { delivery_method: "webhook" } } },
      ];
      const edges: Edge[] = [
        { id: "e1", from: "n1", to: "n3" }, { id: "e2", from: "n1", to: "n4" },
        { id: "e3", from: "n3", to: "n5" }, { id: "e4", from: "n4", to: "n5" },
      ];
      return { nodes, edges };
    },
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // TEMPLATE: Full Company Suite (menggantikan HR Full-Suite)
  // ─────────────────────────────────────────────────────────────────────────────
  FULL_COMPANY_TEMPLATE, // <-- Ganti template HR dengan ini
];

// ─── Sidebar Tabs (LLM tab removed) ───────────────────────────────────────────
type SidebarTab = "agents" | "tools" | "integrations";

const SIDEBAR_TABS: { id: SidebarTab; label: string; color: string }[] = [
  { id: "agents", label: "AI Agents", color: C.primary },
  { id: "tools", label: "Tools", color: C.primary },
  { id: "integrations", label: "Integrations", color: C.primary },
];

// ─── Main Component ───────────────────────────────────────────────────────────
interface Props {
  workflow: { name: string; nodeCount: number };
  onBack: () => void;
}

export default function WorkflowCanvas({ workflow, onBack }: Props) {
  const [nodes, setNodes] = useState<CanvasNode[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [workflowId, setWorkflowId] = useState<string | null>(null);
  const [isDeploying, setIsDeploying] = useState(false);
  const [pan, setPan] = useState<Vec2>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [connecting, setConnecting] = useState<{ from: string; mx: number; my: number } | null>(null);
  const [sidebarTab, setSidebarTab] = useState<SidebarTab>("agents");
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [showDeployModal, setShowDeployModal] = useState(false);
  const [deploySuccess, setDeploySuccess] = useState(false);

  const draggingNode = useRef<{ id: string; ox: number; oy: number } | null>(null);
  const draggingCanvas = useRef<{ sx: number; sy: number; px: number; py: number } | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const { deployWorkflow } = useWorkflowStore();

  const selectedNode = nodes.find((n) => n.id === selectedId) ?? null;

  const svgPoint = useCallback((clientX: number, clientY: number): Vec2 => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return { x: (clientX - rect.left - pan.x) / zoom, y: (clientY - rect.top - pan.y) / zoom };
  }, [pan, zoom]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const handler = (e: WheelEvent) => {
      e.preventDefault();
      setZoom((z) => Math.min(2.5, Math.max(0.2, z * (e.deltaY < 0 ? 1.08 : 0.92))));
    };
    el.addEventListener("wheel", handler, { passive: false });
    return () => el.removeEventListener("wheel", handler);
  }, []);

  const onMouseMove = useCallback((e: React.MouseEvent) => {
    if (draggingCanvas.current) {
      const dc = draggingCanvas.current;
      setPan({ x: dc.px + (e.clientX - dc.sx), y: dc.py + (e.clientY - dc.sy) });
      return;
    }
    if (draggingNode.current) {
      const { id, ox, oy } = draggingNode.current;
      const pt = svgPoint(e.clientX, e.clientY);
      setNodes((ns) => ns.map((n) => n.id === id ? { ...n, x: pt.x - ox, y: pt.y - oy } : n));
      return;
    }
    if (connecting) {
      const rect = svgRef.current?.getBoundingClientRect();
      if (rect) setConnecting((c) => c ? { ...c, mx: e.clientX - rect.left, my: e.clientY - rect.top } : null);
    }
  }, [connecting, svgPoint]);

  const onMouseUp = useCallback(() => {
    draggingNode.current = null;
    draggingCanvas.current = null;
    setConnecting(null);
  }, []);

  const addNode = (category: NodeCategory, subType: string) => {
    const cx = (-pan.x + (containerRef.current?.clientWidth ?? 800) / 2) / zoom - NODE_W / 2;
    const cy = (-pan.y + (containerRef.current?.clientHeight ?? 600) / 2) / zoom - NODE_H / 2;
    const id = `n${Date.now()}`;
    let label = "";
    let newNode: CanvasNode = { id, category, subType, label, x: cx + Math.random() * 100 - 50, y: cy + Math.random() * 100 - 50 };

    if (category === "agent") {
      const a = AGENT_ROLES[subType as AgentRole];
      label = a.label;
      const defaultProvider: LLMProvider = "anthropic";
      newNode = { 
        ...newNode, 
        label, 
        agentConfig: { 
          role: subType as AgentRole, 
          name: a.label.split("·")[0].trim(), 
          personality: a.defaultPersonality, 
          objective: a.defaultObjective, 
          skills: a.defaultSkills,
          agentShape: "square",
          llmProvider: defaultProvider,
          llmApiKey: "",
          llmModel: LLM_PROVIDERS[defaultProvider].models[0].id,
          llmTemperature: "0.7",
          llmSystemPrompt: ""
        } 
      };
    } else if (category === "tool") {
      const t = TOOL_TYPES[subType as ToolType];
      label = t.label;
      newNode = { ...newNode, label, toolConfig: { type: subType as ToolType, label, config: { ...t.defaultConfig } } };
    } else if (category === "integration") {
      const i = INTEGRATION_TYPES[subType as IntegrationType];
      label = i.label;
      const config: Record<string, string> = {};
      i.fields.forEach((f) => (config[f] = ""));
      newNode = { ...newNode, label, integrationConfig: { type: subType as IntegrationType, label, apiKey: "", config } };
    }

    setNodes((prev) => [...prev, newNode]);
    setSelectedId(id);
  };

  const deleteNode = (id: string) => {
    setNodes((ns) => ns.filter((n) => n.id !== id));
    setEdges((es) => es.filter((e) => e.from !== id && e.to !== id));
    setSelectedId(null);
  };

  const applyTemplate = (templateId: string) => {
    const tpl = TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) return;
    const { nodes: tNodes, edges: tEdges } = tpl.nodes();
    setNodes(tNodes);
    setEdges(tEdges);
    setShowTemplateModal(false);
  };

  const nodeColor = (node: CanvasNode): string => {
    if (node.category === "agent" && node.agentConfig) return LLM_PROVIDERS[node.agentConfig.llmProvider]?.color ?? AGENT_ROLES[node.subType as AgentRole]?.color ?? C.accent;
    if (node.category === "tool") return TOOL_TYPES[node.subType as ToolType]?.color ?? C.primary;
    if (node.category === "integration") return INTEGRATION_TYPES[node.subType as IntegrationType]?.color ?? C.accent;
    return C.primary;
  };

  const nodeBorderColor = (node: CanvasNode): string => {
    if (node.category === "agent" && node.agentConfig) return LLM_PROVIDERS[node.agentConfig.llmProvider]?.borderColor ?? "#888";
    return nodeColor(node);
  };

  const nodeCategoryLabel = (cat: NodeCategory) => {
    if (cat === "agent") return "AI Agent";
    if (cat === "tool") return "Tool";
    if (cat === "integration") return "Integration";
    return "";
  };

  const handleDeploy = async () => {
    // 1. Validation
    const providersWithServerKey = ["groq", "ollama"];
    const invalidAgent = nodes.find(n => 
      n.category === 'agent' && 
      (!n.agentConfig?.llmProvider || 
       (!providersWithServerKey.includes(n.agentConfig.llmProvider) && !n.agentConfig.llmApiKey))
    );
    
    if (invalidAgent) {
      alert(`Agent "${invalidAgent.label}" has not configured its LLM settings (Provider / API Key).\n\nTip: Use "Groq" provider — it uses the server API key automatically.`);
      return;
    }

    setIsDeploying(true);

    try {
      // 2. Save/Update Workflow in Supabase
      const response = await fetch("/api/workflow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: workflowId,
          name: workflow.name,
          nodes,
          edges,
          is_deployed: true
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to save workflow");
      }

      const savedWorkflow = data.workflow;
      setWorkflowId(savedWorkflow.id);

      // 3. Update Global Store
      deployWorkflow(nodes, edges, savedWorkflow.id);
      
      setDeploySuccess(true);
      setShowDeployModal(true);
    } catch (error: any) {
      console.error("[handleDeploy] Error:", error);
      alert(`Gagal men-deploy workflow: ${error.message}`);
    } finally {
      setIsDeploying(false);
    }
  };

  const connectingPath = (() => {
    if (!connecting) return null;
    const fromNode = nodes.find((n) => n.id === connecting.from);
    if (!fromNode) return null;
    const a = getPortPos(fromNode, "out");
    const b: Vec2 = { x: (connecting.mx - pan.x) / zoom, y: (connecting.my - pan.y) / zoom };
    return bezier(a, b);
  })();

  return (
    <div style={{ display: "flex", height: "100%", background: C.bg, fontFamily: "system-ui, sans-serif", position: "relative", overflow: "hidden" }}>

      {/* LEFT SIDEBAR */}
      <div style={{ width: 280, flexShrink: 0, background: C.surface, borderRight: `1px solid ${C.border}`, display: "flex", flexDirection: "column", zIndex: 10 }}>
        <div style={{ padding: "16px 16px 12px", borderBottom: `1px solid ${C.border}` }}>
          <button onClick={onBack} style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", cursor: "pointer", fontSize: 12, color: C.muted, marginBottom: 10, padding: 0 }}>
            ← Back
          </button>
          <div style={{ fontSize: 11, fontWeight: 700, color: C.accent, letterSpacing: "0.1em", textTransform: "uppercase" }}>Workflow Builder</div>
          <div style={{ fontSize: 14, fontWeight: 600, color: C.primary, marginTop: 2 }}>{workflow.name}</div>
        </div>

        <div style={{ padding: "10px 12px", borderBottom: `1px solid ${C.border}` }}>
          <button
            onClick={() => setShowTemplateModal(true)}
            style={{
              width: "100%", padding: "10px 12px", borderRadius: 8, border: `1px solid ${C.border}`,
              background: "white", cursor: "pointer", fontSize: 12, fontWeight: 500, color: C.primary,
              display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
            }}
          >
            <Play size={13} /> Start from Template
          </button>
        </div>

        <div style={{ display: "flex", borderBottom: `1px solid ${C.border}` }}>
          {SIDEBAR_TABS.map((tab) => (
            <button key={tab.id} onClick={() => setSidebarTab(tab.id)}
              style={{
                flex: 1, padding: "10px 4px 8px", border: "none", cursor: "pointer", fontSize: 9,
                fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase",
                color: sidebarTab === tab.id ? tab.color : C.hint,
                background: "none",
                borderBottom: sidebarTab === tab.id ? `2px solid ${tab.color}` : "2px solid transparent",
                transition: "all 0.15s",
              }}>
              {tab.label}
            </button>
          ))}
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "10px 10px" }}>
          {sidebarTab === "agents" && Object.entries(AGENT_ROLES).map(([key, a]) => (
            <PaletteCard key={key} color={a.color} label={a.label} badge="Agent" description={a.description} onClick={() => addNode("agent", key)} />
          ))}
          {sidebarTab === "tools" && Object.entries(TOOL_TYPES).map(([key, t]) => (
            <PaletteCard key={key} color={t.color} label={t.label} badge="Tool" description={t.description} onClick={() => addNode("tool", key)} />
          ))}
          {sidebarTab === "integrations" && Object.entries(INTEGRATION_TYPES).map(([key, i]) => (
            <PaletteCard key={key} color={i.color} label={i.label} badge="Integration" description={i.description} onClick={() => addNode("integration", key)} />
          ))}
        </div>

        <div style={{ padding: "10px 12px", borderTop: `1px solid ${C.border}` }}>
          <button onClick={handleDeploy}
            style={{
              width: "100%", padding: "11px", borderRadius: 8, border: "none",
              background: nodes.length === 0 ? "rgba(26,35,126,0.06)" : C.primary,
              color: nodes.length === 0 ? C.hint : "white",
              cursor: nodes.length === 0 ? "not-allowed" : "pointer",
              fontSize: 12, fontWeight: 700, letterSpacing: "0.05em",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
              transition: "all 0.2s",
            }}>
            <Play size={13} /> Deploy Workflow
          </button>
        </div>
      </div>

      {/* CANVAS */}
      <div ref={containerRef} style={{ flex: 1, position: "relative", overflow: "hidden", cursor: connecting ? "crosshair" : "default" }}
        onMouseMove={onMouseMove} onMouseUp={onMouseUp}
        onMouseDown={(e) => { if (e.target === svgRef.current || (e.target as Element).getAttribute("data-bg")) { draggingCanvas.current = { sx: e.clientX, sy: e.clientY, px: pan.x, py: pan.y }; setSelectedId(null); } }}>
        <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}>
          <defs>
            <pattern id="grid" width={24 * zoom} height={24 * zoom} patternUnits="userSpaceOnUse" x={pan.x % (24 * zoom)} y={pan.y % (24 * zoom)}>
              <circle cx={12 * zoom} cy={12 * zoom} r={1.6} fill="rgba(26,35,126,0.07)" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>

        {nodes.length === 0 && (
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: C.muted, marginBottom: 6 }}>Canvas is empty</div>
            <div style={{ fontSize: 12, color: C.hint, textAlign: "center", maxWidth: 240 }}>
              Add AI Agents, Tools, and Integrations to get started
            </div>
          </div>
        )}

        <svg ref={svgRef} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} data-bg="true">
          <g transform={`translate(${pan.x},${pan.y}) scale(${zoom})`}>
            {edges.map((edge) => {
              const fromNode = nodes.find((n) => n.id === edge.from);
              const toNode = nodes.find((n) => n.id === edge.to);
              if (!fromNode || !toNode) return null;
              const a = getPortPos(fromNode, "out");
              const b = getPortPos(toNode, "in");
              return (
                <g key={edge.id}>
                  <path d={bezier(a, b)} fill="none" stroke="#E2E8F0" strokeWidth={5} strokeLinecap="round" />
                  <path d={bezier(a, b)} fill="none" stroke={nodeBorderColor(fromNode)} strokeWidth={1.5} opacity={0.8} />
                </g>
              );
            })}

            {connectingPath && <path d={connectingPath} fill="none" stroke={C.accent} strokeWidth={1.5} strokeDasharray="5 3" />}

            {nodes.map((node) => {
              const color = nodeColor(node);
              const borderCol = nodeBorderColor(node);
              const isSelected = node.id === selectedId;
              const isAgent = node.category === "agent" && node.agentConfig;
              const shape = isAgent ? (node.agentConfig!.agentShape ?? "pill") : "rect";
              const llmProvider = (LLM_PROVIDERS[node.agentConfig?.llmProvider as LLMProvider] ? node.agentConfig!.llmProvider : "deepseek") as LLMProvider;
              const llmColor = isAgent ? LLM_PROVIDERS[llmProvider].color : color;
              const llmBorder = isAgent ? LLM_PROVIDERS[llmProvider].borderColor : borderCol;

              const llmSvg = isAgent ? (LLM_SVG[llmProvider] ?? LLM_SVG.ollama) : "";
              const agentLabel = node.label;
              const agentNameShort = node.label.split("·")[0]?.trim() ?? node.label;

              // ── SEMICIRCLE + ROUNDED SQUARE shape (default) ───────────
              const renderAgentPill = () => {
                // The shape: left = full semicircle, right = rounded square, joined
                // Total width = R (semicircle) + SQ (square side)
                const R = 44;       // semicircle radius = half height
                const SQ = 88;      // square side = same as diameter
                const totalW = R + SQ;
                const cy = node.y + R; // vertical center
                const iconSz = 42;

                // The border path: semicircle left, rounded square right
                // We draw this as a compound SVG path:
                // - Left: full circle centered at (node.x + R, cy)
                // - Right: rounded rect from node.x + R to node.x + R + SQ, height SQ, rx=14
                // They share the vertical line at x = node.x + R
                const bx = node.x + R;  // junction x
                const top = node.y;
                const bot = node.y + SQ;
                const rx = 14; // corner radius for square part

                // Path for the right rounded square (open left side)
                const squarePath = `M${bx},${top} H${bx + SQ - rx} Q${bx + SQ},${top} ${bx + SQ},${top + rx} V${bot - rx} Q${bx + SQ},${bot} ${bx + SQ - rx},${bot} H${bx} Z`;
                // Left semicircle
                const semiPath = `M${bx},${top} A${R},${R} 0 0,0 ${bx},${bot} Z`;

                return (
                  <g key={node.id}
                    onMouseDown={(e) => { e.stopPropagation(); setSelectedId(node.id); const pt = svgPoint(e.clientX, e.clientY); draggingNode.current = { id: node.id, ox: pt.x - node.x, oy: pt.y - node.y }; }}
                    style={{ cursor: "grab" }}>

                    {/* Shadow */}
                    <g transform="translate(2,3)" opacity={0.1}>
                      <path d={semiPath} fill="#000" />
                      <path d={squarePath} fill="#000" />
                    </g>

                    {/* Right rounded square — white background */}
                    <path d={squarePath}
                      fill="white"
                      stroke={llmBorder}
                      strokeWidth={isSelected ? 2.5 : 1.5}
                      strokeLinejoin="round"
                    />

                    {/* Left semicircle — LLM color fill */}
                    <path d={semiPath}
                      fill={llmColor}
                      stroke={llmBorder}
                      strokeWidth={isSelected ? 2.5 : 1.5}
                    />

                    {/* LLM SVG icon in the right square, centered */}
                    <image
                      href={llmSvg}
                      x={bx + (SQ - iconSz) / 2}
                      y={node.y + (SQ - iconSz) / 2}
                      width={iconSz} height={iconSz}
                      style={{ pointerEvents: "none" }}
                    />

                    {/* Label BELOW */}
                    <text
                      x={node.x + totalW / 2} y={node.y + SQ + 16}
                      fontSize={12} fontWeight={700} fill={C.primary}
                      fontFamily="system-ui" dominantBaseline="middle" textAnchor="middle"
                      style={{ letterSpacing: 0.2 }}>
                      {agentLabel}
                    </text>

                    {/* Input port — left of semicircle */}
                    <circle cx={node.x} cy={cy} r={5} fill="white" stroke={llmBorder} strokeWidth={1.5} style={{ cursor: "crosshair" }}
                      onMouseUp={(e) => { e.stopPropagation(); if (!connecting || connecting.from === node.id) { setConnecting(null); return; } const exists = edges.find((ed) => ed.from === connecting.from && ed.to === node.id); if (!exists) setEdges((prev) => [...prev, { id: `e${Date.now()}`, from: connecting.from, to: node.id }]); setConnecting(null); }} />
                    {/* Output port — right of square */}
                    <circle cx={node.x + totalW} cy={cy} r={5} fill="white" stroke={llmBorder} strokeWidth={1.5} style={{ cursor: "crosshair" }}
                      onMouseDown={(e) => { e.stopPropagation(); const rect = svgRef.current?.getBoundingClientRect(); if (rect) setConnecting({ from: node.id, mx: e.clientX - rect.left, my: e.clientY - rect.top }); }} />

                    {/* Selection highlight */}
                    {isSelected && <rect x={node.x - 5} y={node.y - 5} width={totalW + 10} height={SQ + 10} rx={8} fill="none" stroke={llmBorder} strokeWidth={1} opacity={0.25} strokeDasharray="5 3" />}
                  </g>
                );
              };

              // ── CIRCLE shape ──────────────────────────────────────────
              const renderAgentCircle = () => {
                const R = 44;
                const iconSz = 44;
                const cx = node.x + R, cy = node.y + R;
                return (
                  <g key={node.id}
                    onMouseDown={(e) => { e.stopPropagation(); setSelectedId(node.id); const pt = svgPoint(e.clientX, e.clientY); draggingNode.current = { id: node.id, ox: pt.x - node.x, oy: pt.y - node.y }; }}
                    style={{ cursor: "grab" }}>
                    {/* Shadow */}
                    <circle cx={cx + 2} cy={cy + 3} r={R} fill="rgba(0,0,0,0.09)" />
                    {/* Filled circle with LLM color */}
                    <circle cx={cx} cy={cy} r={R}
                      fill={llmColor}
                      stroke={isSelected ? llmBorder : llmBorder}
                      strokeWidth={isSelected ? 2.5 : 1.5}
                    />
                    {/* LLM SVG icon centered */}
                    <image
                      href={llmSvg}
                      x={cx - iconSz / 2} y={cy - iconSz / 2}
                      width={iconSz} height={iconSz}
                      style={{ pointerEvents: "none" }}
                    />
                    {/* Label BELOW */}
                    <text x={cx} y={cy + R + 14}
                      fontSize={11} fontWeight={700} fill={C.primary}
                      fontFamily="system-ui" dominantBaseline="middle" textAnchor="middle">
                      {agentLabel}
                    </text>
                    {/* Ports */}
                    <circle cx={node.x} cy={cy} r={5} fill="white" stroke={llmBorder} strokeWidth={1.5} style={{ cursor: "crosshair" }}
                      onMouseUp={(e) => { e.stopPropagation(); if (!connecting || connecting.from === node.id) { setConnecting(null); return; } const exists = edges.find((ed) => ed.from === connecting.from && ed.to === node.id); if (!exists) setEdges((prev) => [...prev, { id: `e${Date.now()}`, from: connecting.from, to: node.id }]); setConnecting(null); }} />
                    <circle cx={node.x + R * 2} cy={cy} r={5} fill="white" stroke={llmBorder} strokeWidth={1.5} style={{ cursor: "crosshair" }}
                      onMouseDown={(e) => { e.stopPropagation(); const rect = svgRef.current?.getBoundingClientRect(); if (rect) setConnecting({ from: node.id, mx: e.clientX - rect.left, my: e.clientY - rect.top }); }} />
                    {isSelected && <circle cx={cx} cy={cy} r={R + 5} fill="none" stroke={llmBorder} strokeWidth={1} opacity={0.3} strokeDasharray="4 3" />}
                  </g>
                );
              };

              // ── SQUARE (rounded rect) shape ───────────────────────────
              const renderAgentSquare = () => {
                const SZ = 80;
                const iconSz = 44;
                const midX = node.x + SZ / 2, midY = node.y + SZ / 2;
                return (
                  <g key={node.id}
                    onMouseDown={(e) => { e.stopPropagation(); setSelectedId(node.id); const pt = svgPoint(e.clientX, e.clientY); draggingNode.current = { id: node.id, ox: pt.x - node.x, oy: pt.y - node.y }; }}
                    style={{ cursor: "grab" }}>
                    {/* Shadow */}
                    <rect x={node.x + 2} y={node.y + 3} width={SZ} height={SZ} rx={16} fill="rgba(0,0,0,0.06)" />
                    {/* Square — white background, colored border only */}
                    <rect x={node.x} y={node.y} width={SZ} height={SZ} rx={16}
                      fill="#ffffff"
                      stroke={llmBorder}
                      strokeWidth={isSelected ? 2.5 : 1.5}
                    />
                    {/* LLM SVG icon centered */}
                    <image
                      href={llmSvg}
                      x={midX - iconSz / 2} y={midY - iconSz / 2}
                      width={iconSz} height={iconSz}
                      style={{ pointerEvents: "none" }}
                    />
                    {/* Label BELOW */}
                    <text x={midX} y={node.y + SZ + 14}
                      fontSize={11} fontWeight={700} fill={C.primary}
                      fontFamily="system-ui" dominantBaseline="middle" textAnchor="middle">
                      {agentLabel}
                    </text>
                    {/* Ports */}
                    <circle cx={node.x} cy={midY} r={5} fill="white" stroke={llmBorder} strokeWidth={1.5} style={{ cursor: "crosshair" }}
                      onMouseUp={(e) => { e.stopPropagation(); if (!connecting || connecting.from === node.id) { setConnecting(null); return; } const exists = edges.find((ed) => ed.from === connecting.from && ed.to === node.id); if (!exists) setEdges((prev) => [...prev, { id: `e${Date.now()}`, from: connecting.from, to: node.id }]); setConnecting(null); }} />
                    <circle cx={node.x + SZ} cy={midY} r={5} fill="white" stroke={llmBorder} strokeWidth={1.5} style={{ cursor: "crosshair" }}
                      onMouseDown={(e) => { e.stopPropagation(); const rect = svgRef.current?.getBoundingClientRect(); if (rect) setConnecting({ from: node.id, mx: e.clientX - rect.left, my: e.clientY - rect.top }); }} />
                    {isSelected && <rect x={node.x - 4} y={node.y - 4} width={SZ + 8} height={SZ + 8} rx={20} fill="none" stroke={llmBorder} strokeWidth={1} opacity={0.3} strokeDasharray="4 3" />}
                  </g>
                );
              };

              if (isAgent) {
                if (shape === "circle") return renderAgentCircle();
                if (shape === "square") return renderAgentSquare();
                return renderAgentPill();
              }

              // ── Non-agent nodes: tools use rect, integrations use square ───
              const integSvg = node.category === "integration" ? (INTEGRATION_SVG[node.subType] ?? "") : "";

              // ── INTEGRATION: square with label below ──────────────────
              if (node.category === "integration") {
                const SZ = 72;
                const iconSz = 36;
                const midX = node.x + SZ / 2, midY = node.y + SZ / 2;
                return (
                  <g key={node.id}
                    onMouseDown={(e) => { e.stopPropagation(); setSelectedId(node.id); const pt = svgPoint(e.clientX, e.clientY); draggingNode.current = { id: node.id, ox: pt.x - node.x, oy: pt.y - node.y }; }}
                    style={{ cursor: "grab" }}>
                    {/* Shadow */}
                    <rect x={node.x + 2} y={node.y + 3} width={SZ} height={SZ} rx={14} fill="rgba(0,0,0,0.08)" />
                    {/* Square body */}
                    <rect x={node.x} y={node.y} width={SZ} height={SZ} rx={14}
                      fill="#ffffff"
                      stroke={isSelected ? color : "#CBD5E1"}
                      strokeWidth={isSelected ? 2.5 : 1.5}
                    />
                    {/* Integration SVG icon centered */}
                    {integSvg ? (
                      <image href={integSvg}
                        x={midX - iconSz / 2} y={midY - iconSz / 2}
                        width={iconSz} height={iconSz}
                        style={{ pointerEvents: "none" }}
                      />
                    ) : (
                      <circle cx={midX} cy={midY} r={8} fill={color} />
                    )}
                    {/* Label BELOW the square */}
                    <text x={midX} y={node.y + SZ + 14}
                      fontSize={11} fontWeight={700} fill={C.primary}
                      fontFamily="system-ui" dominantBaseline="middle" textAnchor="middle">
                      {node.label.length > 16 ? node.label.slice(0, 16) + "…" : node.label}
                    </text>
                    {/* Category label below name */}
                    <text x={midX} y={node.y + SZ + 27}
                      fontSize={9} fontWeight={500} fill="#94A3B8"
                      fontFamily="system-ui" dominantBaseline="middle" textAnchor="middle" style={{ letterSpacing: 0.4 }}>
                      INTEGRATION
                    </text>
                    {/* Input port — left of square */}
                    <circle cx={node.x} cy={midY} r={5} fill="#F8FAFC" stroke="#64748B" strokeWidth={1.5} style={{ cursor: "crosshair" }}
                      onMouseUp={(e) => { e.stopPropagation(); if (!connecting || connecting.from === node.id) { setConnecting(null); return; } const exists = edges.find((ed) => ed.from === connecting.from && ed.to === node.id); if (!exists) setEdges((prev) => [...prev, { id: `e${Date.now()}`, from: connecting.from, to: node.id }]); setConnecting(null); }} />
                    {/* Output port — right of square */}
                    <circle cx={node.x + SZ} cy={midY} r={5} fill="#F8FAFC" stroke="#64748B" strokeWidth={1.5} style={{ cursor: "crosshair" }}
                      onMouseDown={(e) => { e.stopPropagation(); const rect = svgRef.current?.getBoundingClientRect(); if (rect) setConnecting({ from: node.id, mx: e.clientX - rect.left, my: e.clientY - rect.top }); }} />
                    {/* Selection highlight */}
                    {isSelected && <rect x={node.x - 4} y={node.y - 4} width={SZ + 8} height={SZ + 8} rx={18} fill="none" stroke={color} strokeWidth={1} opacity={0.3} strokeDasharray="4 3" />}
                  </g>
                );
              }

              // ── TOOL: original rect style ─────────────────────────────
              const toolIconSz = 28;
              return (
                <g key={node.id}
                  onMouseDown={(e) => { e.stopPropagation(); setSelectedId(node.id); const pt = svgPoint(e.clientX, e.clientY); draggingNode.current = { id: node.id, ox: pt.x - node.x, oy: pt.y - node.y }; }}
                  style={{ cursor: "grab" }}>
                  {/* Shadow */}
                  <rect x={node.x + 1} y={node.y + 2} width={NODE_W} height={NODE_H} rx={12} fill="rgba(0,0,0,0.07)" />
                  <rect x={node.x} y={node.y} width={NODE_W} height={NODE_H} rx={12}
                    fill="#ffffff"
                    stroke={isSelected ? color : "#CBD5E1"}
                    strokeWidth={isSelected ? 2 : 1.2}
                  />
                  <circle cx={node.x + 18} cy={node.y + NODE_H / 2} r={5} fill={color} />
                  <text x={node.x + 30} y={node.y + NODE_H / 2 - 7}
                    fontSize={12} fontWeight={600} fill="#1E293B"
                    fontFamily="system-ui" dominantBaseline="middle">
                    {node.label.length > 18 ? node.label.slice(0, 18) + "…" : node.label}
                  </text>
                  <text x={node.x + 30} y={node.y + NODE_H / 2 + 9}
                    fontSize={9} fontWeight={500} fill="#94A3B8"
                    fontFamily="system-ui" dominantBaseline="middle" style={{ letterSpacing: 0.4 }}>
                    {nodeCategoryLabel(node.category).toUpperCase()}
                  </text>
                  <circle cx={node.x} cy={node.y + NODE_H / 2} r={5} fill="#F8FAFC" stroke="#64748B" strokeWidth={1.5} style={{ cursor: "crosshair" }}
                    onMouseUp={(e) => { e.stopPropagation(); if (!connecting || connecting.from === node.id) { setConnecting(null); return; } const exists = edges.find((ed) => ed.from === connecting.from && ed.to === node.id); if (!exists) setEdges((prev) => [...prev, { id: `e${Date.now()}`, from: connecting.from, to: node.id }]); setConnecting(null); }} />
                  <circle cx={node.x + NODE_W} cy={node.y + NODE_H / 2} r={5} fill="#F8FAFC" stroke="#64748B" strokeWidth={1.5} style={{ cursor: "crosshair" }}
                    onMouseDown={(e) => { e.stopPropagation(); const rect = svgRef.current?.getBoundingClientRect(); if (rect) setConnecting({ from: node.id, mx: e.clientX - rect.left, my: e.clientY - rect.top }); }} />
                </g>
              );
            })}
          </g>
        </svg>


        {/* Zoom buttons — float beside the edit panel when open */}
        <div style={{
          position: "absolute",
          bottom: 20,
          right: selectedId ? 30 : 20,
          display: "flex",
          flexDirection: "column",
          gap: 4,
          zIndex: 10,
          transition: "right 0.35s cubic-bezier(0.25,0.46,0.45,0.94)",
        }}>
          {[
            { label: "+", fn: () => setZoom((z) => Math.min(2.5, z * 1.15)) },
            { label: "−", fn: () => setZoom((z) => Math.max(0.2, z * 0.87)) },
            { label: "⊙", fn: () => { setZoom(1); setPan({ x: 0, y: 0 }); } },
          ].map(({ label, fn }) => (
            <button key={label} onClick={fn} style={{ width: 32, height: 32, borderRadius: 8, border: `1px solid ${C.border}`, background: C.surface, color: C.primary, cursor: "pointer", fontSize: 14, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center" }}>{label}</button>
          ))}
        </div>
      </div>

      {/* RIGHT CONFIG PANEL */}
      <AnimatePresence>
        {selectedNode && (
          <motion.div initial={{ x: 380 }} animate={{ x: 0 }} exit={{ x: 380 }} transition={{ type: "spring", damping: 25, stiffness: 220 }}
            style={{ width: 360, height: "100%", background: C.surface, borderLeft: `1px solid ${C.border}`, display: "flex", flexDirection: "column", zIndex: 10, overflow: "hidden", flexShrink: 0 }}>
            <div style={{ padding: "20px 22px 16px", borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexShrink: 0, background: C.surface }}>
              <div>
                <div style={{ fontSize: 9, fontWeight: 700, color: nodeColor(selectedNode), letterSpacing: "0.12em", textTransform: "uppercase" }}>{nodeCategoryLabel(selectedNode.category)} · Edit</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: C.primary, marginTop: 5, lineHeight: 1.3 }}>{selectedNode.label}</div>
              </div>
              <button onClick={() => setSelectedId(null)} style={{ width: 30, height: 30, borderRadius: 8, border: `1px solid ${C.border}`, background: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: C.muted, flexShrink: 0, marginTop: 2 }}><HiXMark size={15} /></button>
            </div>

            <div onWheel={(e) => e.stopPropagation()} style={{ flex: 1, overflowY: "auto", overflowX: "hidden", padding: "22px 22px 36px", display: "flex", flexDirection: "column", gap: 18 }}>
              <CField label="Name" value={selectedNode.label} onChange={(v) => setNodes((ns) => ns.map((n) => n.id === selectedNode.id ? { ...n, label: v } : n))} />

              {selectedNode.category === "agent" && selectedNode.agentConfig && (
                <>
                  <div style={{ fontSize: 10, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.08em" }}>AI Agent Settings</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    <div style={{ fontSize: 9, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.08em" }}>Role</div>
                    <div style={{ padding: "8px 10px", borderRadius: 8, border: `1px solid ${C.border}`, background: `${nodeColor(selectedNode)}08`, fontSize: 12, fontWeight: 600, color: nodeColor(selectedNode) }}>{AGENT_ROLES[selectedNode.agentConfig.role].description}</div>
                  </div>
                  <CField label="Agent Name" value={selectedNode.agentConfig.name} onChange={(v) => setNodes((ns) => ns.map((n) => n.id === selectedNode.id ? { ...n, agentConfig: { ...n.agentConfig!, name: v } } : n))} />
                  <CField label="Personality & Communication Style" value={selectedNode.agentConfig.personality} multiline onChange={(v) => setNodes((ns) => ns.map((n) => n.id === selectedNode.id ? { ...n, agentConfig: { ...n.agentConfig!, personality: v } } : n))} />
                  <CField label="Primary Objective" value={selectedNode.agentConfig.objective} multiline onChange={(v) => setNodes((ns) => ns.map((n) => n.id === selectedNode.id ? { ...n, agentConfig: { ...n.agentConfig!, objective: v } } : n))} />
                  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    <div style={{ fontSize: 9, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.08em" }}>Skill Set</div>
                    {selectedNode.agentConfig.skills.map((skill, i) => (<div key={i} style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 8px", borderRadius: 6, background: `${nodeColor(selectedNode)}08`, fontSize: 11, color: C.primary }}><CheckCircle size={10} color={nodeColor(selectedNode)} />{skill}</div>))}
                  </div>

                  {/* --- LLM Configuration Section (embedded) --- */}
                  <div style={{ marginTop: 4, borderTop: `1px solid ${C.border}`, paddingTop: 16 }}>
                    <div style={{ fontSize: 10, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 14 }}>LLM Engine</div>


                    <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 12 }}>
                      <div style={{ fontSize: 9, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.08em" }}>Provider</div>
                      <select
                        value={selectedNode.agentConfig.llmProvider}
                        onChange={(e) => {
                          const provider = e.target.value as LLMProvider;
                          setNodes((ns) => ns.map((n) => n.id === selectedNode.id ? {
                            ...n,
                            agentConfig: {
                              ...n.agentConfig!,
                              llmProvider: provider,
                              llmModel: LLM_PROVIDERS[provider].models[0].id
                            }
                          } : n));
                        }}
                        style={{ height: 36, padding: "0 10px", borderRadius: 8, border: `1px solid ${C.border}`, fontSize: 12, color: C.primary, background: "white", outline: "none" }}
                      >
                        {Object.entries(LLM_PROVIDERS).map(([key, p]) => (
                          <option key={key} value={key}>{p.label}</option>
                        ))}
                      </select>
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 12 }}>
                      <div style={{ fontSize: 9, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.08em" }}>Model</div>
                      <select 
                        value={selectedNode.agentConfig.llmModel} 
                        onChange={(e) => setNodes((ns) => ns.map((n) => n.id === selectedNode.id ? { ...n, agentConfig: { ...n.agentConfig!, llmModel: e.target.value } } : n))}
                        style={{ height: 36, padding: "0 10px", borderRadius: 8, border: `1px solid ${C.border}`, fontSize: 12, color: C.primary, background: "white", outline: "none" }}
                      >
                        {(LLM_PROVIDERS[selectedNode.agentConfig.llmProvider] ?? LLM_PROVIDERS.deepseek).models.map((m) => (
                          <option key={m.id} value={m.id}>{m.label}</option>
                        ))}
                      </select>
                    </div>
                    <CField label="API Key" value={selectedNode.agentConfig.llmApiKey} type="password" placeholder="sk-…" onChange={(v) => setNodes((ns) => ns.map((n) => n.id === selectedNode.id ? { ...n, agentConfig: { ...n.agentConfig!, llmApiKey: v } } : n))} />
                    <CField label="Temperature (0–1)" value={selectedNode.agentConfig.llmTemperature} onChange={(v) => setNodes((ns) => ns.map((n) => n.id === selectedNode.id ? { ...n, agentConfig: { ...n.agentConfig!, llmTemperature: v } } : n))} />
                    {selectedNode.agentConfig.llmProvider === "ollama" && <CField label="Base URL (local)" value="http://localhost:11434" onChange={() => {}} />}

                    <CField label="System Prompt" value={selectedNode.agentConfig.llmSystemPrompt} multiline placeholder="System prompt..." onChange={(v) => setNodes((ns) => ns.map((n) => n.id === selectedNode.id ? { ...n, agentConfig: { ...n.agentConfig!, llmSystemPrompt: v } } : n))} />
                    {LLM_PROVIDERS[selectedNode.agentConfig.llmProvider]?.docUrl && (
                      <a href={LLM_PROVIDERS[selectedNode.agentConfig.llmProvider].docUrl} target="_blank" style={{ fontSize: 11, color: nodeColor(selectedNode), textDecoration: "none", display: "flex", alignItems: "center", gap: 4 }}><Key size={10} /> Get API Key →</a>
                    )}
                  </div>
                </>
              )}

              {selectedNode.category === "tool" && selectedNode.toolConfig && (
                <>
                  <div style={{ fontSize: 10, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.08em" }}>Tool Settings</div>
                  {Object.entries(selectedNode.toolConfig.config).map(([k, v]) => (<CField key={k} label={k.replace(/_/g, " ")} value={v as string} onChange={(val) => setNodes((ns) => ns.map((n) => n.id === selectedNode.id ? { ...n, toolConfig: { ...n.toolConfig!, config: { ...n.toolConfig!.config, [k]: val } } } : n))} />))}
                </>
              )}

              {selectedNode.category === "integration" && selectedNode.integrationConfig && (
                <>
                  <div style={{ fontSize: 10, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.08em" }}>Integration Settings</div>
                  <CField label="API Key / Token" value={selectedNode.integrationConfig.apiKey} type="password" onChange={(v) => setNodes((ns) => ns.map((n) => n.id === selectedNode.id ? { ...n, integrationConfig: { ...n.integrationConfig!, apiKey: v } } : n))} />
                  {Object.entries(selectedNode.integrationConfig.config).map(([k, v]) => (<CField key={k} label={k.replace(/_/g, " ")} value={v as string} onChange={(val) => setNodes((ns) => ns.map((n) => n.id === selectedNode.id ? { ...n, integrationConfig: { ...n.integrationConfig!, config: { ...n.integrationConfig!.config, [k]: val } } } : n))} />))}
                </>
              )}
            </div>

            <div style={{ padding: "14px 22px 20px", borderTop: `1px solid ${C.border}`, display: "flex", gap: 10, flexShrink: 0, background: C.surface }}>
              <button onClick={() => setSelectedId(null)} style={{ flex: 1, padding: "10px", borderRadius: 10, border: `1px solid ${C.border}`, background: "none", cursor: "pointer", fontSize: 12, fontWeight: 600, color: C.muted }}>Close</button>
              <button onClick={() => deleteNode(selectedNode.id)} style={{ flex: 1, padding: "10px", borderRadius: 10, border: "1px solid rgba(239,68,68,0.22)", background: "rgba(239,68,68,0.05)", cursor: "pointer", fontSize: 12, fontWeight: 600, color: "#EF4444" }}>Delete</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* TEMPLATE MODAL */}
      <AnimatePresence>
        {showTemplateModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ position: "absolute", inset: 0, background: "rgba(26,35,126,0.35)", backdropFilter: "blur(6px)", zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center" }} onClick={() => setShowTemplateModal(false)}>
            <motion.div initial={{ y: 20, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 20, scale: 0.97 }} onClick={(e) => e.stopPropagation()} style={{ background: "white", borderRadius: 12, width: 500, overflow: "hidden", boxShadow: "0 20px 60px rgba(26,35,126,0.2)" }}>
              <div style={{ padding: "20px 24px 16px", borderBottom: `1px solid ${C.border}` }}>
                <div style={{ fontSize: 17, fontWeight: 700, color: C.primary }}>Choose Template</div>
                <div style={{ fontSize: 12, color: C.muted, marginTop: 4 }}>Start with a ready-made configuration</div>
              </div>
              <div style={{ padding: "16px 24px", display: "flex", flexDirection: "column", gap: 10 }}>
                {TEMPLATES.map((tpl) => (
                  <button key={tpl.id} onClick={() => applyTemplate(tpl.id)} style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 16px", borderRadius: 8, border: `1px solid ${C.border}`, background: "white", cursor: "pointer", textAlign: "left", transition: "all 0.15s" }}>
                    <div><ArrowRight size={14} style={{ color: C.hint }} /></div>
                    <div><div style={{ fontSize: 13, fontWeight: 700, color: C.primary }}>{tpl.label}</div><div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>{tpl.description}</div></div>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* DEPLOY SUCCESS MODAL */}
      <AnimatePresence>
        {showDeployModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ position: "absolute", inset: 0, background: "rgba(26,35,126,0.35)", backdropFilter: "blur(6px)", zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center" }} onClick={() => setShowDeployModal(false)}>
            <motion.div initial={{ y: 20, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 20, scale: 0.97 }} onClick={(e) => e.stopPropagation()} style={{ background: "white", borderRadius: 12, width: 400, overflow: "hidden" }}>
              <div style={{ padding: "20px 24px", background: deploySuccess ? C.primary : C.primary }}>
                <div style={{ fontSize: 17, fontWeight: 700, color: "white" }}>{deploySuccess ? "Deploy Successful!" : "Deploying..."}</div>
              </div>
              <div style={{ padding: "16px 24px", fontSize: 13, color: C.primary }}>
                {deploySuccess ? "Your workflow is now active. Agents are ready in Customer Support." : "Processing..."}
              </div>
              <div style={{ padding: "0 24px 20px", display: "flex", gap: 10 }}>
                <button onClick={() => setShowDeployModal(false)} style={{ flex: 1, padding: "10px", borderRadius: 8, border: `1px solid ${C.border}`, background: "none", cursor: "pointer", fontSize: 12, fontWeight: 600, color: C.muted }}>Close</button>
                {deploySuccess && <button onClick={() => { setShowDeployModal(false); onBack(); }} style={{ flex: 2, padding: "10px", borderRadius: 8, border: "none", background: C.primary, color: "white", cursor: "pointer", fontSize: 12, fontWeight: 600 }}>Open Customer Support →</button>}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <style dangerouslySetInnerHTML={{ __html: `*{box-sizing:border-box} ::-webkit-scrollbar{width:5px;height:5px} ::-webkit-scrollbar-track{background:transparent} ::-webkit-scrollbar-thumb{background:rgba(26,35,126,0.14);border-radius:10px} ::-webkit-scrollbar-thumb:hover{background:rgba(26,35,126,0.28)}` }} />
    </div>
  );
}

// Helper Components
function PaletteCard({ color, label, description, onClick }: { color: string; label: string; badge?: string; description?: string; onClick: () => void }) {
  return (
    <button onClick={onClick} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 10px", borderRadius: 8, border: `1px solid rgba(26,35,126,0.08)`, background: "white", cursor: "pointer", textAlign: "left", transition: "all 0.15s", width: "100%" }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: C.primary, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{label}</div>
        {description && <div style={{ fontSize: 10, color: C.muted, marginTop: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{description}</div>}
      </div>
    </button>
  );
}

function CField({ label, value, onChange, multiline, type, placeholder }: { label: string; value: string; onChange: (v: string) => void; multiline?: boolean; type?: string; placeholder?: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
      <div style={{ fontSize: 9, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.08em" }}>{label}</div>
      {multiline ? (
        <textarea value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} rows={4} style={{ padding: "8px 10px", borderRadius: 8, border: `1px solid rgba(26,35,126,0.1)`, fontSize: 11, color: C.primary, background: "rgba(26,35,126,0.02)", resize: "vertical", outline: "none", fontFamily: "system-ui", lineHeight: 1.6 }} />
      ) : (
        <input type={type ?? "text"} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} style={{ height: 32, padding: "0 10px", borderRadius: 8, border: `1px solid rgba(26,35,126,0.1)`, fontSize: 11, color: C.primary, background: "rgba(26,35,126,0.02)", outline: "none", fontFamily: "system-ui" }} />
      )}
    </div>
  );
}