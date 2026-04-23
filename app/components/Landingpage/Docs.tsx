// Docs.tsx
"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiSearch,
  FiMenu,
  FiX,
  FiCopy,
  FiCheck,
  FiExternalLink,
  FiEdit,
  FiAlertCircle,
  FiChevronRight,
  FiChevronDown,
  FiGithub,
  FiTwitter,
  FiMessageCircle,
  FiBookOpen,
  FiZap,
  FiSmartphone,
  FiCalendar,
  FiWebhook,
  FiSettings,
  FiArrowRight,
  FiArrowLeft,
  FiInfo,
  FiAlertTriangle,
  FiThumbsUp,
  FiLayers,
  FiGrid,
  FiUsers,
  FiCheckSquare,
} from "react-icons/fi";
import { FaDiscord } from "react-icons/fa";
import { SiTypescript, SiJavascript } from "react-icons/si";

// ─── Types ────────────────────────────────────────────────────────────────────
interface NavItem {
  id: string;
  label: string;
  children?: NavItem[];
}

interface DocsProps {
  onNavigateHome?: () => void;
}

// ─── Sidebar Navigation Data ─────────────────────────────────────────────────
const navData: { group: string; items: NavItem[]; icon?: React.ReactNode }[] = [
  {
    group: "Guide",
    icon: <FiBookOpen className="w-3.5 h-3.5" />,
    items: [
      { id: "introduction", label: "Introduction" },
      { id: "quickstart", label: "Quick Start" },
      { id: "core-concepts", label: "Core Concepts" },
      { id: "agents", label: "Building Agents" },
      { id: "workflows", label: "Workflows" },
      { id: "integrations", label: "Integrations" },
      { id: "deployment", label: "Deployment" },
      { id: "migration", label: "Migration Guide" },
    ],
  },
  {
    group: "APIs",
    icon: <FiZap className="w-3.5 h-3.5" />,
    items: [
      { id: "agent-api", label: "Agent API" },
      { id: "voice-api", label: "Voice API" },
      { id: "scheduler-api", label: "Scheduler API" },
      { id: "webhook-api", label: "Webhook API" },
      { id: "config-reference", label: "Config Reference" },
    ],
  },
  {
    group: "Components",
    icon: <FiLayers className="w-3.5 h-3.5" />,
    items: [
      { id: "comp-overview", label: "Overview" },
      // { id: "comp-docs", label: "Docs" }, // DIHAPUS sesuai permintaan
      { id: "comp-agentoffice", label: "AgentOfficeView" },
      { id: "comp-customersupport", label: "CustomerSupport" },
      { id: "comp-mytask", label: "MyTask" },
      { id: "comp-meetings", label: "Meetings" },
      { id: "comp-integration", label: "Integrasi Antar Komponen" },
    ],
  },
];

// ─── TOC per section ──────────────────────────────────────────────────────────
const tocMap: Record<string, { id: string; label: string }[]> = {
  introduction: [
    { id: "overview", label: "Overview" },
    { id: "how-it-works", label: "How It Works" },
    { id: "getting-started", label: "Getting Started" },
    { id: "your-first-agent", label: "Your First Agent" },
    { id: "configuration", label: "Configuration" },
  ],
  "comp-overview": [
    { id: "co-stack", label: "Tech Stack" },
    { id: "co-colors", label: "Design System" },
    { id: "co-list", label: "Daftar Komponen" },
  ],
  // "comp-docs" dihapus dari tocMap
  "comp-agentoffice": [
    { id: "ca-desc", label: "Deskripsi" },
    { id: "ca-types", label: "Tipe Data" },
    { id: "ca-rooms", label: "Peta Ruangan" },
    { id: "ca-loop", label: "Game Loop" },
    { id: "ca-states", label: "State Machine" },
  ],
  "comp-customersupport": [
    { id: "cs-desc", label: "Deskripsi" },
    { id: "cs-types", label: "Tipe Data" },
    { id: "cs-mention", label: "Sistem @Mention" },
    { id: "cs-api", label: "AI Response" },
    { id: "cs-features", label: "Fitur Tambahan" },
  ],
  "comp-mytask": [
    { id: "mt-desc", label: "Deskripsi" },
    { id: "mt-types", label: "Tipe Data" },
    { id: "mt-views", label: "View Modes" },
    { id: "mt-modal", label: "Task Modal" },
    { id: "mt-persist", label: "Persistensi" },
  ],
  "comp-meetings": [
    { id: "me-desc", label: "Deskripsi" },
    { id: "me-types", label: "Tipe Data" },
    { id: "me-views", label: "View Modes" },
    { id: "me-modal", label: "Meeting Modal" },
    { id: "me-diff", label: "vs MyTask" },
  ],
  "comp-integration": [
    { id: "ci-store", label: "WorkflowStore" },
    { id: "ci-flow", label: "Alur Data" },
    { id: "ci-persist", label: "Persistensi" },
  ],
};

// ─── Code Block Component ─────────────────────────────────────────────────────
const CodeBlock: React.FC<{ code: string; language?: string; filename?: string }> = ({
  code,
  language = "bash",
  filename,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative my-4 rounded-lg overflow-hidden border border-[#1A237E]/10 group">
      {filename && (
        <div
          className="flex items-center justify-between px-3 py-1.5 border-b border-[#1A237E]/10"
          style={{ background: "rgba(26,35,126,0.04)" }}
        >
          <span className="text-[11px] font-mono text-[#1A237E]/60">{filename}</span>
          <button
            onClick={handleCopy}
            className="text-[#1A237E]/40 hover:text-[#00E5FF] transition-colors"
          >
            {copied ? <FiCheck size={12} /> : <FiCopy size={12} />}
          </button>
        </div>
      )}
      <div className="relative" style={{ background: "#0d1117" }}>
        {!filename && (
          <button
            onClick={handleCopy}
            className="absolute top-2 right-2 text-white/40 hover:text-[#00E5FF] transition-colors z-10"
          >
            {copied ? <FiCheck size={12} /> : <FiCopy size={12} />}
          </button>
        )}
        <pre className="p-3 overflow-x-auto text-[12px] leading-relaxed">
          <code style={{ color: "#e6edf3", fontFamily: "'JetBrains Mono', 'Fira Code', monospace" }}>
            {code}
          </code>
        </pre>
      </div>
    </div>
  );
};

// ─── Info Box ─────────────────────────────────────────────────────────────────
const InfoBox: React.FC<{ type?: "info" | "warning" | "tip"; children: React.ReactNode }> = ({
  type = "info",
  children,
}) => {
  const styles = {
    info: { bg: "rgba(0,229,255,0.05)", border: "#00E5FF", Icon: FiInfo },
    warning: { bg: "rgba(254,188,46,0.06)", border: "#FEBC2E", Icon: FiAlertTriangle },
    tip: { bg: "rgba(139,92,246,0.06)", border: "#8B5CF6", Icon: FiThumbsUp },
  };
  const { bg, border, Icon } = styles[type];

  return (
    <div
      className="my-4 rounded-lg p-3 border-l-4 text-[13px]"
      style={{ background: bg, borderLeftColor: border }}
    >
      <div className="flex items-start gap-2">
        <Icon size={14} style={{ color: border, marginTop: 2 }} />
        <div className="text-[#1A237E]/75 leading-relaxed">{children}</div>
      </div>
    </div>
  );
};

// ─── Badge ────────────────────────────────────────────────────────────────────
const Badge: React.FC<{ children: React.ReactNode; variant?: "cyan" | "violet" | "navy" | "green" | "orange" }> = ({
  children,
  variant = "cyan",
}) => {
  const v = {
    cyan: "bg-[#00E5FF]/10 text-[#00B8CC] border-[#00E5FF]/30",
    violet: "bg-[#8B5CF6]/10 text-[#7C3AED] border-[#8B5CF6]/30",
    navy: "bg-[#1A237E]/08 text-[#1A237E] border-[#1A237E]/20",
    green: "bg-[#10B981]/10 text-[#059669] border-[#10B981]/30",
    orange: "bg-[#F97316]/10 text-[#EA580C] border-[#F97316]/30",
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${v[variant]}`}>
      {children}
    </span>
  );
};

// ─── PropTable ────────────────────────────────────────────────────────────────
const PropTable: React.FC<{ headers?: string[]; rows: string[][] }> = ({
  headers = ["Prop / Field", "Type", "Keterangan"],
  rows,
}) => (
  <div className="overflow-hidden rounded-lg border border-[#1A237E]/10 my-4">
    <table className="w-full text-[12px]">
      <thead>
        <tr style={{ background: "rgba(26,35,126,0.04)" }}>
          {headers.map((h) => (
            <th key={h} className="text-left px-3 py-2 font-semibold text-[#1A237E] border-b border-[#1A237E]/10 text-[11px] tracking-wide">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i} style={{ background: i % 2 === 0 ? "white" : "rgba(26,35,126,0.01)" }}>
            {row.map((cell, j) => (
              <td key={j} className="px-3 py-2 border-b border-[#1A237E]/06 text-[#1A237E]/70">
                {j === 0 ? <code className="doc-code">{cell}</code> : cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

// ─── Section Header ───────────────────────────────────────────────────────────
const SectionHeader: React.FC<{
  id: string;
  number: string;
  title: string;
  subtitle: string;
  badges?: React.ReactNode;
}> = ({ id, number, title, subtitle, badges }) => (
  <div id={id} className="mb-8 scroll-mt-20 pb-6 border-b border-[#1A237E]/08">
    <span className="text-[10px] font-mono text-[#1A237E]/25 tracking-widest">{number}</span>
    <h1
      style={{
        fontFamily: "'Georgia', 'Times New Roman', serif",
        fontSize: "clamp(1.6rem, 3vw, 2.2rem)",
        fontWeight: 700,
        color: "#1A237E",
        lineHeight: 1.15,
        marginBottom: "0.4rem",
        marginTop: "0.2rem",
      }}
    >
      {title}
    </h1>
    <p style={{ color: "#1A237E", opacity: 0.5, fontSize: "0.95rem", lineHeight: 1.6, marginBottom: "0.6rem" }}>
      {subtitle}
    </p>
    {badges && <div className="flex items-center gap-2 flex-wrap">{badges}</div>}
    <div className="mt-3 h-px" style={{ background: "linear-gradient(90deg, #00E5FF40, transparent)" }} />
  </div>
);

// ─── All Sections Content ─────────────────────────────────────────────────────
const SECTIONS: Record<string, React.ReactNode> = {

  // ── Introduction (tanpa Next Steps dan Previous/Next) ──
  introduction: (
    <div className="prose-custom">
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <Badge variant="cyan">Guide</Badge>
          <Badge variant="violet">v1.0</Badge>
        </div>
        <h1 style={{ fontFamily: "'Georgia', 'Times New Roman', serif", fontSize: "clamp(1.6rem, 3vw, 2.2rem)", fontWeight: 700, color: "#1A237E", lineHeight: 1.15, marginBottom: "0.5rem" }}>
          Introduction
        </h1>
        <p style={{ color: "#1A237E", opacity: 0.55, fontSize: "1rem", lineHeight: 1.6 }}>
          GetAll is an AI-native platform that lets modern teams build, deploy, and manage intelligent agents — no infrastructure headaches required.
        </p>
        <div className="mt-3 h-px" style={{ background: "linear-gradient(90deg, #00E5FF40, transparent)" }} />
      </div>

      <section id="overview" className="mb-8 scroll-mt-20">
        <h2 className="doc-h2">Overview</h2>
        <p className="doc-p">GetAll is built for teams that want to automate repetitive workflows using AI agents. It consists of two core systems:</p>
        <ul className="doc-ul">
          <li><strong>Agent Runtime</strong> — A managed environment where your agents execute with automatic scaling, retries, and observability built in.</li>
          <li><strong>Workflow Engine</strong> — A declarative pipeline system that connects agents, triggers, and external APIs into cohesive automation flows.</li>
        </ul>
        <p className="doc-p">GetAll is opinionated about developer experience and ships with sensible defaults. It is highly extensible via the <a href="#agent-api" className="doc-link">Agent API</a> and <a href="#webhook-api" className="doc-link">Webhook API</a> with full TypeScript support.</p>
      </section>

      <section id="how-it-works" className="mb-8 scroll-mt-20">
        <h2 className="doc-h2">How It Works</h2>
        <p className="doc-p">At its core, GetAll treats agents as first-class citizens. Each agent has a defined goal, a set of tools it can use, and a memory store for context persistence across calls.</p>
        <div className="my-5 rounded-lg p-4 border border-[#1A237E]/10 overflow-x-auto" style={{ background: "rgba(26,35,126,0.02)" }}>
          <div className="flex items-center justify-between gap-2 min-w-max">
            {["Trigger", "→", "Agent", "→", "Tools", "→", "Action", "→", "Memory"].map((item, i) => (
              <div key={i} className="flex items-center">
                {item === "→" ? (
                  <span className="text-[#00E5FF] font-bold mx-1">{item}</span>
                ) : (
                  <div className="px-3 py-1 rounded-md text-[11px] font-semibold border" style={{ background: i === 4 ? "rgba(0,229,255,0.1)" : i === 8 ? "rgba(139,92,246,0.1)" : "white", borderColor: i === 4 ? "#00E5FF40" : i === 8 ? "#8B5CF640" : "#1A237E15", color: i === 4 ? "#00B8CC" : i === 8 ? "#7C3AED" : "#1A237E" }}>
                    {item}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
        <InfoBox type="tip">Agents in GetAll are stateless by default — all context is stored in the memory layer, making them horizontally scalable out of the box.</InfoBox>
      </section>

      <section id="getting-started" className="mb-8 scroll-mt-20">
        <h2 className="doc-h2">Getting Started</h2>
        <p className="doc-p">Install the GetAll CLI to scaffold your first project. You'll need Node.js version 18 or higher.</p>
        <h3 className="doc-h3">With NPM</h3>
        <CodeBlock code="$ npm install -g @getall/cli" language="bash" />
        <h3 className="doc-h3">With Yarn</h3>
        <CodeBlock code="$ yarn global add @getall/cli" language="bash" />
        <h3 className="doc-h3">With PNPM</h3>
        <CodeBlock code="$ pnpm add -g @getall/cli" language="bash" />
        <p className="doc-p">Then follow the prompts:</p>
        <CodeBlock code={`$ getall create my-project\n$ cd my-project\n$ getall dev`} language="bash" />
        <InfoBox type="info">You can also directly specify the project name and template via CLI flags. Run <code className="doc-code">getall create --help</code> to see all available options.</InfoBox>
      </section>

      <section id="your-first-agent" className="mb-8 scroll-mt-20">
        <h2 className="doc-h2">Your First Agent</h2>
        <p className="doc-p">Creating an agent in GetAll is straightforward. Define its goal, assign tools, and deploy.</p>
        <CodeBlock filename="agents/support.agent.ts" language="typescript" code={`import { defineAgent } from "@getall/core";
import { emailTool, schedulerTool } from "@getall/tools";

export default defineAgent({
  name: "support-agent",
  description: "Handles customer support tickets automatically",
  model: "getall-pro-v2",
  tools: [emailTool, schedulerTool],
  memory: { enabled: true, ttl: "7d" },
  instructions: \`
    You are a helpful support agent for GetAll.
    Resolve tickets, escalate when needed,
    and always follow up within 24 hours.
  \`,
});`} />
        <InfoBox type="warning">Agents with <code className="doc-code">memory.enabled: true</code> will persist conversation state across sessions. Make sure your data retention policy aligns with your team's compliance requirements.</InfoBox>
        <h3 className="doc-h3">Available Templates</h3>
        <PropTable
          headers={["Template", "Language", "Use Case"]}
          rows={[
            ["support", "TypeScript", "Customer support automation"],
            ["sales", "TypeScript", "Lead qualification & outreach"],
            ["scheduler", "TypeScript", "Meeting & calendar management"],
            ["voice", "TypeScript", "Inbound/outbound voice calls"],
            ["webhook", "JavaScript", "Event-driven automations"],
          ]}
        />
      </section>

      <section id="configuration" className="mb-8 scroll-mt-20">
        <h2 className="doc-h2">Configuration</h2>
        <p className="doc-p">All project-level settings live in <code className="doc-code">getall.config.ts</code>.</p>
        <CodeBlock filename="getall.config.ts" language="typescript" code={`import { defineConfig } from "@getall/core";

export default defineConfig({
  project: "my-getall-project",
  region: "us-east-1",
  agents: {
    dir: "./agents",
    defaultModel: "getall-pro-v2",
  },
  memory: {
    provider: "redis",
    ttl: "24h",
  },
  integrations: {
    slack: { enabled: true },
    email: { provider: "sendgrid" },
  },
  build: "getall build",
  dev: "getall dev",
  preview: "getall preview",
});`} />
      </section>
    </div>
  ),

  // ── Component Overview (tanpa referensi Docs) ──
  "comp-overview": (
    <div className="prose-custom">
      <SectionHeader
        id="co-title"
        number="Components / 00"
        title="Project Overview"
        subtitle="Arsitektur frontend, tech stack, dan sistem desain yang digunakan di seluruh komponen."
        badges={<><Badge variant="cyan">Next.js 14</Badge><Badge variant="violet">TypeScript</Badge><Badge variant="navy">Tailwind CSS</Badge></>}
      />

      <section id="co-stack" className="mb-8 scroll-mt-20">
        <h2 className="doc-h2">Tech Stack</h2>
        <p className="doc-p">Semua komponen dibangun di atas stack berikut:</p>
        <PropTable
          headers={["Layer", "Teknologi", "Keterangan"]}
          rows={[
            ["Framework", "Next.js 14 App Router", "Server & Client Components"],
            ["Language", "TypeScript (strict)", "Interface eksplisit, full type safety"],
            ["Styling", "Tailwind CSS", "Utility-first, tema navy #1A237E + cyan #00E5FF"],
            ["Animation", "Framer Motion", "AnimatePresence, motion.div, spring transitions"],
            ["State", "React useState / useMemo", "Local state + localStorage untuk persistensi"],
            ["Icons", "react-icons (fi, hi2, ri)", "Feather Icons, Heroicons 2, Remix Icons"],
            ["Date Utils", "date-fns", "format, addDays, isToday — MyTask & Meetings"],
            ["Global Store", "useWorkflowStore", "Shared state dari WorkflowCanvas"],
          ]}
        />
      </section>

      <section id="co-colors" className="mb-8 scroll-mt-20">
        <h2 className="doc-h2">Design System — Warna</h2>
        <p className="doc-p">Seluruh aplikasi menggunakan palet warna yang konsisten:</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 my-4">
          {[
            { name: "Navy", hex: "#1A237E", desc: "Heading, tombol, border utama", bg: "#1A237E", text: "white" },
            { name: "Cyan", hex: "#00E5FF", desc: "Aksen interaktif, highlight", bg: "#00E5FF", text: "#0d2a2f" },
            { name: "Cyan Dark", hex: "#00B8CC", desc: "Tautan & elemen aktif", bg: "#00B8CC", text: "white" },
            { name: "Violet", hex: "#8B5CF6", desc: "Aksen sekunder, badge", bg: "#8B5CF6", text: "white" },
            { name: "Amber", hex: "#F59E0B", desc: "Warning, azvyr/CEO agent", bg: "#F59E0B", text: "white" },
            { name: "Emerald", hex: "#10B981", desc: "Success, reksa/HR agent", bg: "#10B981", text: "white" },
          ].map((c) => (
            <div key={c.name} className="rounded-lg border border-[#1A237E]/10 overflow-hidden">
              <div className="h-10 w-full" style={{ background: c.bg }} />
              <div className="p-2.5">
                <p className="text-[11px] font-semibold text-[#1A237E]">{c.name}</p>
                <code className="doc-code text-[10px]">{c.hex}</code>
                <p className="text-[10px] text-[#1A237E]/50 mt-1">{c.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="co-list" className="mb-8 scroll-mt-20">
        <h2 className="doc-h2">Daftar Komponen</h2>
        <p className="doc-p">Lima komponen utama yang membentuk UI GetAll Platform (Docs tidak termasuk karena dihapus):</p>
        {[
          { icon: <FiGrid size={16} />, name: "AgentOfficeView", id: "comp-agentoffice", desc: "Visualisasi kantor AI agents dengan animasi SVG game-loop real-time.", badge: "Visual" },
          { icon: <FiUsers size={16} />, name: "CustomerSupport", id: "comp-customersupport", desc: "Chat multi-agent dengan sistem @mention dan Claude API.", badge: "Chat" },
          { icon: <FiCheckSquare size={16} />, name: "MyTask", id: "comp-mytask", desc: "Task manager personal dengan Board Kanban dan Timeline Scheduler.", badge: "Productivity" },
          { icon: <FiCalendar size={16} />, name: "Meetings", id: "comp-meetings", desc: "Manajemen jadwal meeting dengan status tracking dan attendees.", badge: "Calendar" },
          // Docs telah dihapus dari daftar
        ].map((c) => (
          <div key={c.id} className="flex items-start gap-3 p-3 rounded-lg border border-[#1A237E]/10 hover:border-[#00E5FF]/40 transition-all mb-2" style={{ background: "white" }}>
            <span className="text-[#00B8CC] mt-0.5">{c.icon}</span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <code className="doc-code text-[11px]">{c.name}</code>
                <Badge variant="cyan">{c.badge}</Badge>
              </div>
              <p className="text-[12px] text-[#1A237E]/60">{c.desc}</p>
            </div>
          </div>
        ))}
      </section>
    </div>
  ),

  // ── comp-docs DIHAPUS ──

  // ── AgentOfficeView.tsx ─────────────────────────────────────────────────────
  "comp-agentoffice": (
    <div className="prose-custom">
      <SectionHeader
        id="ca-title"
        number="Components / 02"
        title="AgentOfficeView"
        subtitle="Visualisasi kantor AI agents dengan animasi SVG game-loop 60fps dan sistem state machine per agent."
        badges={<><Badge variant="cyan">Client Component</Badge><Badge variant="violet">SVG Animation</Badge><Badge variant="orange">requestAnimationFrame</Badge></>}
      />

      <section id="ca-desc" className="mb-8 scroll-mt-20">
        <h2 className="doc-h2">Deskripsi</h2>
        <p className="doc-p">
          <code className="doc-code">AgentOfficeView</code> menampilkan simulasi visual "kantor virtual" berisi
          karakter AI agent bergaya Among-Us yang bergerak, bekerja, tidur, dan berbicara secara otonom.
          Dirender menggunakan SVG murni dengan animasi game loop berbasis{" "}
          <code className="doc-code">requestAnimationFrame</code>.
        </p>
        <InfoBox type="info">
          Membutuhkan <code className="doc-code">useWorkflowStore</code> dari{" "}
          <code className="doc-code">WorkflowCanvas</code> untuk membaca daftar agent aktif dan mengirim
          trigger workflow saat user klik "Assign Task →".
        </InfoBox>
      </section>

      <section id="ca-types" className="mb-8 scroll-mt-20">
        <h2 className="doc-h2">Tipe Data Utama</h2>
        <h3 className="doc-h3">OfficeAgent</h3>
        <PropTable
          rows={[
            ["id / name / role", "string", "Identitas agent"],
            ["color / glowColor", "string", "Warna karakter & efek glow SVG filter"],
            ["x, y", "number", "Posisi saat ini dalam koordinat SVG"],
            ["targetX, targetY", "number", "Posisi tujuan pergerakan (interpolasi linear)"],
            ["state", "AgentState", "idle | working | walking | sleeping | talking"],
            ["stateTimer", "number", "Counter countdown untuk pergantian state otomatis"],
            ["currentTask", "string", "Teks task yang sedang dikerjakan (dari ROLE_TASKS)"],
            ["taskProgress", "number", "Progress 0.0–1.0, digunakan untuk progress bar panel"],
            ["speechBubble", "string | null", "Teks speech bubble di atas kepala agent"],
            ["workDeskX / workDeskY", "number", "Koordinat meja kerja asal agent"],
          ]}
        />
        <h3 className="doc-h3">FloatingTask</h3>
        <PropTable
          rows={[
            ["id / text", "string", "ID unik & teks task yang melayang"],
            ["x, y", "number", "Posisi awal floating task (dekat agent)"],
            ["opacity", "number", "Nilai opacity 0–1, berkurang tiap frame (fade out)"],
            ["color", "string", "Warna teks sesuai warna agent"],
          ]}
        />
      </section>

      <section id="ca-rooms" className="mb-8 scroll-mt-20">
        <h2 className="doc-h2">Peta Ruangan (ROOMS)</h2>
        <p className="doc-p">Office dibagi menjadi 11 ruangan virtual dengan koordinat SVG yang tetap:</p>
        <PropTable
          headers={["Room ID", "Label", "Posisi (x, y)", "Agent"]}
          rows={[
            ["ceo", "CEO Office", "x:20, y:20", "Azvyr"],
            ["hr", "HR Department", "x:260, y:20", "Reksa"],
            ["finance", "Finance", "x:500, y:20", "Finan"],
            ["ops", "Operations", "x:740, y:20", "Nexus"],
            ["data", "Data & Systems", "x:20, y:195", "Deva"],
            ["audit", "Audit & Compliance", "x:260, y:195", "Veritas"],
            ["trading", "Trading Room", "x:500, y:195", "Artha"],
            ["meeting", "Meeting Room", "x:740, y:195", "Service"],
            ["break", "Break Room", "x:20, y:370", "Semua agent"],
            ["server", "Server Room", "x:470, y:370", "Dekorasi"],
            ["hall", "Main Hallway", "x:690, y:370", "Custom agents"],
          ]}
        />
      </section>

      <section id="ca-loop" className="mb-8 scroll-mt-20">
        <h2 className="doc-h2">Cara Kerja — Game Loop</h2>

        <h3 className="doc-h3">1. Inisialisasi Agent</h3>
        <p className="doc-p">
          Saat mount, agent dibuat dari dua sumber: agent bawaan (hardcoded sesuai role) dan agent dari{" "}
          <code className="doc-code">WorkflowStore</code>. Setiap agent ditempatkan di desk masing-masing
          sesuai <code className="doc-code">ROLE_ROOM</code> mapping.
        </p>

        <h3 className="doc-h3">2. Animation Loop</h3>
        <p className="doc-p">Loop berjalan ~60fps via <code className="doc-code">requestAnimationFrame</code>. Setiap tick:</p>
        <CodeBlock language="typescript" code={`// Tiap frame (~16ms):
agents.forEach(agent => {
  agent.stateTimer--;

  // Ganti state jika timer habis
  if (agent.stateTimer <= 0) {
    const newState = pickRandomState(); // idle/working/walking/sleeping/talking
    agent.state = newState;
    agent.stateTimer = randomDuration();
  }

  // Gerak interpolasi jika walking
  if (agent.state === "walking") {
    agent.x += (agent.targetX - agent.x) * 0.05;
    agent.y += (agent.targetY - agent.y) * 0.05;
  }

  // Naikkan progress jika working
  if (agent.state === "working") {
    agent.taskProgress = Math.min(1, agent.taskProgress + 0.002);
    if (agent.taskProgress >= 1) agent.taskProgress = 0;
  }
});`} />

        <h3 className="doc-h3">3. AgentCharacter (SVG)</h3>
        <p className="doc-p">Karakter Among-Us-style dirender sebagai <code className="doc-code">&lt;g&gt;</code> group dalam SVG. Terdiri dari:</p>
        <ul className="doc-ul">
          <li><strong>Body</strong> — Ellipse + rect berwarna sesuai role</li>
          <li><strong>Visor</strong> — Ellipse transparan biru-putih</li>
          <li><strong>Legs</strong> — Dua rect dengan animateTransform rotate saat walking</li>
          <li><strong>Glow</strong> — Ellipse ambient + SVG filter feGaussianBlur</li>
          <li><strong>Speech Bubble</strong> — Rect + text SVG yang muncul saat idle/talking</li>
        </ul>

        <h3 className="doc-h3">4. Panel Detail Agent</h3>
        <p className="doc-p">
          Klik karakter membuka side panel via <code className="doc-code">AnimatePresence</code> menampilkan:
          nama & role, status pill berwarna, task saat ini, progress bar (jika working), daftar capabilities,
          dan tombol "Assign Task →" yang memanggil <code className="doc-code">triggerWorkflow()</code>.
        </p>
      </section>

      <section id="ca-states" className="mb-8 scroll-mt-20">
        <h2 className="doc-h2">State Machine Agent</h2>
        <PropTable
          headers={["State", "Visual", "Behaviour"]}
          rows={[
            ["idle", "Diam di meja, warna hijau", "Kadang tampil speech bubble dari IDLE_SPEECHES"],
            ["working", "Glow aktif, warna cyan", "taskProgress naik, floating task muncul melayang ke atas"],
            ["walking", "Legs animasi rotate", "Bergerak ke targetX/Y random dalam batas office"],
            ["sleeping", "Zzz bubble, warna abu", "Tidak ada aktivitas, stateTimer panjang"],
            ["talking", "Speech bubble aktif", "Tampilkan kalimat dari ROLE_TASKS[role]"],
          ]}
        />
      </section>
    </div>
  ),

  // ── CustomerSupport.tsx ─────────────────────────────────────────────────────
  "comp-customersupport": (
    <div className="prose-custom">
      <SectionHeader
        id="cs-title"
        number="Components / 03"
        title="CustomerSupport"
        subtitle="Chat room multi-agent real-time dengan sistem @mention, Claude API, dan trial limit harian."
        badges={<><Badge variant="cyan">Client Component</Badge><Badge variant="violet">Claude API</Badge><Badge variant="orange">Trial System</Badge></>}
      />

      <section id="cs-desc" className="mb-8 scroll-mt-20">
        <h2 className="doc-h2">Deskripsi</h2>
        <p className="doc-p">
          <code className="doc-code">CustomerSupport</code> adalah interface chat multi-agent. User berbicara
          dengan satu atau beberapa AI agent via sistem <code className="doc-code">@mention</code>. Agent
          menjawab real-time via Claude API. Input tidak pernah dilock — user bisa kirim pesan baru meski
          agent sedang menjawab.
        </p>
        <InfoBox type="warning">
          Trial system menggunakan <code className="doc-code">localStorage</code> untuk melacak jumlah pesan
          harian. Maksimum <strong>10 pesan/hari</strong> (reset tengah malam). Setelah limit tercapai,
          tampil komponen <code className="doc-code">TrialExhaustedWall</code>.
        </InfoBox>
      </section>

      <section id="cs-types" className="mb-8 scroll-mt-20">
        <h2 className="doc-h2">Tipe Data Utama</h2>
        <h3 className="doc-h3">Message</h3>
        <PropTable
          rows={[
            ["id", "string", "ID unik pesan"],
            ["role", "'ai' | 'user' | 'divider'", "Pengirim pesan atau pemisah sesi"],
            ["agentId / agentName", "string (optional)", "Identitas agent pengirim (untuk role 'ai')"],
            ["agentColor / agentAvatar", "string (optional)", "Warna hex & inisial avatar agent"],
            ["content", "string", "Isi teks pesan"],
            ["replyToId / replyToName", "string (optional)", "Data pesan yang dibalas (chain reply)"],
            ["isDone", "boolean (optional)", "Agent menyatakan task selesai (centang hijau)"],
          ]}
        />
        <h3 className="doc-h3">AgentFromWorkflow</h3>
        <PropTable
          rows={[
            ["id / name / role", "string", "Identitas agent dari WorkflowStore"],
            ["personality / objective", "string", "Digunakan sebagai system prompt Claude API"],
            ["llmConfig", "any", "Konfigurasi model (temperature, max_tokens, dll)"],
            ["color / avatar", "string", "Warna hex & inisial untuk tampilan UI"],
          ]}
        />
      </section>

      <section id="cs-mention" className="mb-8 scroll-mt-20">
        <h2 className="doc-h2">Sistem @Mention</h2>
        <p className="doc-p">
          Saat user mengetik <code className="doc-code">@</code>, dropdown{" "}
          <code className="doc-code">MentionDropdown</code> muncul otomatis. Tersedia{" "}
          <code className="doc-code">@all</code> (semua agent merespons) atau{" "}
          <code className="doc-code">@NamaAgent</code> (satu agent spesifik).
        </p>
        <CodeBlock language="typescript" code={`function parseMentions(text: string, agents: AgentFromWorkflow[]) {
  const lower = text.toLowerCase();
  const mentionAll = lower.includes("@all");
  if (mentionAll) return { mentionAll: true, mentionedAgents: agents };

  const mentionedAgents = agents.filter(a =>
    lower.includes(\`@\${a.name.toLowerCase()}\`)
  );
  return { mentionAll: false, mentionedAgents };
}`} />
        <p className="doc-p">
          Quick-chips di atas input area mempercepat mention — klik chip otomatis menyisipkan{" "}
          <code className="doc-code">@NamaAgent </code> ke dalam textarea.
        </p>
        <InfoBox type="tip">
          Keyboard shortcut: <code className="doc-code">Enter</code> untuk kirim,{" "}
          <code className="doc-code">Shift+Enter</code> untuk baris baru. Ketik{" "}
          <code className="doc-code">@</code> kapan saja untuk autocomplete mention.
        </InfoBox>
      </section>

      <section id="cs-api" className="mb-8 scroll-mt-20">
        <h2 className="doc-h2">AI Response — Claude API</h2>
        <p className="doc-p">
          Setelah pesan dikirim, untuk setiap agent yang di-mention, sistem mengirim request ke Claude API
          secara parallel via <code className="doc-code">Promise.all</code>. Setiap agent mendapat system
          prompt berbeda berisi nama, role, personality, dan riwayat percakapan.
        </p>
        <CodeBlock language="typescript" code={`// Kirim ke semua agent yang di-mention secara parallel
await Promise.all(mentionedAgents.map(async (agent) => {
  const response = await fetch("/api/chat", {
    method: "POST",
    body: JSON.stringify({
      agentId: agent.id,
      systemPrompt: buildSystemPrompt(agent),
      messages: conversationHistory,
    }),
  });
  const { text, done } = parseReply(await response.text());
  appendMessage({ role: "ai", agentId: agent.id, content: text, isDone: done });
}));`} />
        <h3 className="doc-h3">Deteksi Akhir Percakapan</h3>
        <p className="doc-p">
          Fungsi <code className="doc-code">isConversationEnding()</code> mendeteksi kata-kata yang
          mengindikasikan task selesai. Jika terdeteksi, pesan ditandai <code className="doc-code">isDone: true</code>{" "}
          dan ditampilkan dengan ikon centang hijau.
        </p>
        <CodeBlock language="typescript" code={`function isConversationEnding(text: string): boolean {
  const endings = [
    /\b(selesai|done|completed?|finished?|all set|siap)\b/i,
    /\b(tidak ada lagi|no more (questions?|tasks?))\b/i,
    /\b(summary:|ringkasan:|conclusion:)/i,
  ];
  return endings.some(r => r.test(text));
}`} />
      </section>

      <section id="cs-features" className="mb-8 scroll-mt-20">
        <h2 className="doc-h2">Fitur Tambahan</h2>
        <ul className="doc-ul">
          <li><strong>Non-blocking input</strong> — User tetap bisa kirim pesan baru saat agent sedang membalas. Banner kuning menunjukkan status processing.</li>
          <li><strong>TypingDots</strong> — Tiga dot animasi bounce per agent yang sedang "berpikir" (state typingAgents: Set&lt;agentId&gt;).</li>
          <li><strong>Auto-scroll</strong> — Setiap pesan baru otomatis scroll ke bawah via scrollToBottom ref.</li>
          <li><strong>Reply chain</strong> — Agent bisa membalas agent lain (replyToId). Tampil sebagai quoted message di bubble.</li>
          <li><strong>Trial persistence</strong> — Counter harian disimpan di localStorage key <code className="doc-code">trial_support</code>, reset otomatis tiap tengah malam.</li>
          <li><strong>Gradient blobs</strong> — Background dekoratif dua ellipse blur besar sebagai visual ambient.</li>
        </ul>
      </section>
    </div>
  ),

  // ── MyTask.tsx ──────────────────────────────────────────────────────────────
  "comp-mytask": (
    <div className="prose-custom">
      <SectionHeader
        id="mt-title"
        number="Components / 04"
        title="MyTask"
        subtitle="Task manager personal bergaya editorial 'DeepWork' dengan Kanban board, timeline scheduler, dan sub-tasks."
        badges={<><Badge variant="cyan">Client Component</Badge><Badge variant="green">localStorage</Badge><Badge variant="navy">date-fns</Badge></>}
      />

      <section id="mt-desc" className="mb-8 scroll-mt-20">
        <h2 className="doc-h2">Deskripsi</h2>
        <p className="doc-p">
          <code className="doc-code">MyTask</code> adalah task manager minimalis dengan estetika editorial
          bold — typography besar, warna navy, dan desain yang terinspirasi layout majalah. User bisa membuat
          task dengan sub-tasks, melihatnya dalam dua mode (Board atau Schedule), dan semua data tersimpan
          otomatis di localStorage.
        </p>
        <InfoBox type="info">
          Data disimpan di <code className="doc-code">localStorage</code> key{" "}
          <code className="doc-code">"dezetech_tasks_v2"</code>. Dimuat saat mount, disimpan setiap kali
          state <code className="doc-code">tasks</code> berubah.
        </InfoBox>
      </section>

      <section id="mt-types" className="mb-8 scroll-mt-20">
        <h2 className="doc-h2">Tipe Data Utama</h2>
        <h3 className="doc-h3">Task</h3>
        <PropTable
          rows={[
            ["id", "string", "ID unik format task-{timestamp}"],
            ["title / description", "string", "Nama dan konteks task"],
            ["dueDate", "string (yyyy-MM-dd)", "Tanggal jatuh tempo — digunakan untuk filter date strip"],
            ["startTime", "string (HH:mm)", "Waktu mulai — digunakan di Timeline view"],
            ["duration", "number (menit)", "Estimasi durasi — tampil di card"],
            ["priority", "'low' | 'medium' | 'high' | 'urgent'", "Level prioritas — warna dot indicator"],
            ["category", "'dev' | 'design' | 'admin' | 'meeting'", "Kategori — label di card"],
            ["status", "'todo' | 'in-progress' | 'done'", "Status — menentukan kolom Kanban"],
            ["subTasks", "SubTask[]", "Array sub-task {id, title, isDone}"],
            ["createdAt", "Date", "Timestamp pembuatan"],
          ]}
        />
      </section>

      <section id="mt-views" className="mb-8 scroll-mt-20">
        <h2 className="doc-h2">View Modes</h2>

        <h3 className="doc-h3">Date Strip Navigation</h3>
        <p className="doc-p">
          Bagian tengah header menampilkan 7 hari ke depan sebagai tombol horizontal. Klik tanggal mengupdate{" "}
          <code className="doc-code">selectedDate</code>. Semua task difilter berdasarkan tanggal ini:
        </p>
        <CodeBlock language="typescript" code={`const filteredTasks = useMemo(() => {
  return tasks.filter(t => t.dueDate === selectedDate);
}, [tasks, selectedDate]);

// Titik indikator muncul jika ada task di tanggal tsb
{tasks.some(t => t.dueDate === dateStr) && (
  <div className="w-1 h-1 rounded-full bg-[#1A237E]/20" />
)}`} />

        <h3 className="doc-h3">Board View (Kanban)</h3>
        <p className="doc-p">
          Tiga kolom: <strong>Active Queue</strong> (todo), <strong>In Progress</strong>, <strong>Archived Done</strong>.
          Setiap <code className="doc-code">BoardColumn</code> menerima tasks sesuai status.{" "}
          <code className="doc-code">TaskCard</code> menampilkan priority dot, sub-task progress bar, waktu & durasi.
        </p>

        <h3 className="doc-h3">Scheduler View (Timeline)</h3>
        <p className="doc-p">
          Menampilkan task sebagai timeline vertikal diurutkan berdasarkan <code className="doc-code">startTime</code>.
          Layout dua kolom: waktu di kiri, detail task di kanan. Mirip tampilan kalender harian.
        </p>

        <h3 className="doc-h3">Sub-task Progress Bar</h3>
        <CodeBlock language="typescript" code={`const progress = subTasks.length > 0
  ? (subTasks.filter(s => s.isDone).length / subTasks.length) * 100
  : 0;
// Dirender sebagai motion.div dengan animate={{ width: \`\${progress}%\` }}`} />
      </section>

      <section id="mt-modal" className="mb-8 scroll-mt-20">
        <h2 className="doc-h2">Task Modal (Create / Edit)</h2>
        <p className="doc-p">
          Modal fullscreen dengan backdrop blur navy. Form memiliki field: nama (h1 large), deskripsi
          (textarea), schedule, durasi, prioritas, kategori, status, dan sub-tasks.
        </p>
        <p className="doc-p">
          Sub-task ditambahkan via input + <code className="doc-code">Enter</code> atau tombol{" "}
          <code className="doc-code">+</code>. Tombol <strong>Commit Task</strong> memanggil{" "}
          <code className="doc-code">onSave(formData)</code> yang dipropagasi ke komponen parent.
        </p>
        <InfoBox type="tip">
          Klik di luar modal (backdrop) menutup modal tanpa menyimpan perubahan — handler{" "}
          <code className="doc-code">onClick</code> pada overlay memanggil <code className="doc-code">onClose</code>,
          sedangkan <code className="doc-code">e.stopPropagation()</code> pada form mencegah close saat klik di dalam.
        </InfoBox>
      </section>

      <section id="mt-persist" className="mb-8 scroll-mt-20">
        <h2 className="doc-h2">Persistensi Data</h2>
        <CodeBlock language="typescript" code={`// Load saat mount
useEffect(() => {
  const stored = localStorage.getItem("dezetech_tasks_v2");
  if (stored) setTasks(JSON.parse(stored));
}, []);

// Save setiap kali tasks berubah
useEffect(() => {
  localStorage.setItem("dezetech_tasks_v2", JSON.stringify(tasks));
}, [tasks]);`} />
      </section>
    </div>
  ),

  // ── Meetings.tsx ────────────────────────────────────────────────────────────
  "comp-meetings": (
    <div className="prose-custom">
      <SectionHeader
        id="me-title"
        number="Components / 05"
        title="Meetings"
        subtitle="Manajemen jadwal meeting dengan status tracking empat kolom, attendees, dan mode online/offline/hybrid."
        badges={<><Badge variant="cyan">Client Component</Badge><Badge variant="green">localStorage</Badge><Badge variant="navy">date-fns</Badge></>}
      />

      <section id="me-desc" className="mb-8 scroll-mt-20">
        <h2 className="doc-h2">Deskripsi</h2>
        <p className="doc-p">
          <code className="doc-code">Meetings</code> adalah modul penjadwalan meeting yang mirip dengan{" "}
          <code className="doc-code">MyTask</code> dalam desain dan pola kode, namun fokus pada manajemen
          pertemuan. Mendukung tipe online/offline/hybrid, tracking status empat tahap, peserta, dan
          link/lokasi meeting.
        </p>
        <InfoBox type="info">
          Data disimpan di <code className="doc-code">localStorage</code> key{" "}
          <code className="doc-code">"dezetech_meetings_v1"</code> — pola persistensi identik dengan MyTask.
        </InfoBox>
      </section>

      <section id="me-types" className="mb-8 scroll-mt-20">
        <h2 className="doc-h2">Tipe Data Utama</h2>
        <h3 className="doc-h3">Meeting</h3>
        <PropTable
          rows={[
            ["id", "string", "ID unik format meeting-{timestamp}"],
            ["title / description", "string", "Nama dan agenda/catatan meeting"],
            ["date", "string (yyyy-MM-dd)", "Tanggal meeting — filter date strip"],
            ["startTime / duration", "string / number", "Waktu mulai (HH:mm) dan durasi (menit)"],
            ["type", "'online' | 'offline' | 'hybrid'", "Jenis meeting — menentukan field lokasi vs link"],
            ["status", "'upcoming' | 'ongoing' | 'done' | 'cancelled'", "Status — menentukan kolom board"],
            ["location", "string", "Lokasi fisik (aktif jika type === 'offline')"],
            ["meetLink", "string", "URL meeting (aktif jika type === 'online' | 'hybrid')"],
            ["attendees", "Attendee[]", "Daftar peserta {id: string, name: string}"],
            ["createdAt", "Date", "Timestamp pembuatan record"],
          ]}
        />
      </section>

      <section id="me-views" className="mb-8 scroll-mt-20">
        <h2 className="doc-h2">View Modes</h2>

        <h3 className="doc-h3">Board View</h3>
        <p className="doc-p">Empat kolom sesuai status meeting:</p>
        <PropTable
          headers={["Kolom", "Status", "Dot Color"]}
          rows={[
            ["Upcoming", "upcoming", "Navy/30 (biru muda redup)"],
            ["Ongoing", "ongoing", "Emerald-500 (hijau terang)"],
            ["Done", "done", "Navy/10 (sangat redup)"],
            ["Cancelled", "cancelled", "Red-400/60 (merah redup)"],
          ]}
        />
        <p className="doc-p">
          Setiap <code className="doc-code">MeetingCard</code> menampilkan: judul, type badge, waktu & durasi,
          lokasi atau link (sesuai type), dan jumlah peserta.
        </p>

        <h3 className="doc-h3">Timeline View</h3>
        <p className="doc-p">
          Meeting ditampilkan sebagai daftar kronologis. Format ringkas: waktu di kiri, detail di kanan.
          Berguna untuk overview semua meeting dalam satu hari berurutan.
        </p>
      </section>

      <section id="me-modal" className="mb-8 scroll-mt-20">
        <h2 className="doc-h2">Meeting Modal — Context-Aware Form</h2>
        <p className="doc-p">
          Form meeting bersifat context-aware: field <strong>Location/Link</strong> berubah secara dinamis
          berdasarkan type yang dipilih:
        </p>
        <CodeBlock language="typescript" code={`// Field Location vs Link berubah sesuai type
<input
  placeholder={formData.type === "offline"
    ? "e.g. Office Room 3"
    : "e.g. meet.google.com/xxx"
  }
  value={formData.type === "offline"
    ? formData.location
    : formData.meetLink
  }
  onChange={e =>
    formData.type === "offline"
      ? set("location", e.target.value)
      : set("meetLink", e.target.value)
  }
/>`} />

        <h3 className="doc-h3">Manajemen Peserta</h3>
        <p className="doc-p">
          Peserta ditambahkan via input + <code className="doc-code">Enter</code>. Setiap peserta tampil
          sebagai chip yang bisa dihapus dengan tombol ✕. Data disimpan sebagai{" "}
          <code className="doc-code">Attendee[]</code> (id + name) di dalam objek Meeting.
        </p>
      </section>

      <section id="me-diff" className="mb-8 scroll-mt-20">
        <h2 className="doc-h2">Meetings vs. MyTask</h2>
        <PropTable
          headers={["Aspek", "MyTask", "Meetings"]}
          rows={[
            ["Storage key", "dezetech_tasks_v2", "dezetech_meetings_v1"],
            ["Board columns", "3 (todo / in-progress / done)", "4 (upcoming / ongoing / done / cancelled)"],
            ["Extra fields", "priority, category, subTasks", "type, location, meetLink, attendees"],
            ["Second view", "Timeline by startTime", "List chronological"],
            ["Status values", "todo | in-progress | done", "upcoming | ongoing | done | cancelled"],
            ["Empty state icon", "RiFocus2Line", "HiOutlineUserGroup"],
          ]}
        />
      </section>
    </div>
  ),

  // ── Integrasi ───────────────────────────────────────────────────────────────
  "comp-integration": (
    <div className="prose-custom">
      <SectionHeader
        id="ci-title"
        number="Components / 06"
        title="Integrasi Antar Komponen"
        subtitle="Bagaimana WorkflowStore menjadi bridge antara semua komponen dan alur data lengkap aplikasi."
        badges={<><Badge variant="violet">WorkflowStore</Badge><Badge variant="cyan">Shared State</Badge></>}
      />

      <section id="ci-store" className="mb-8 scroll-mt-20">
        <h2 className="doc-h2">WorkflowStore (useWorkflowStore)</h2>
        <p className="doc-p">
          <code className="doc-code">AgentOfficeView</code> dan <code className="doc-code">CustomerSupport</code>{" "}
          sama-sama mengimport <code className="doc-code">useWorkflowStore</code> dari{" "}
          <code className="doc-code">WorkflowCanvas</code>. Store ini adalah bridge antara semua komponen:
        </p>
        <ul className="doc-ul">
          <li><strong>WorkflowCanvas</strong> — tempat user membuat dan mengkonfigurasi agent (nama, role, personality, dll)</li>
          <li><strong>AgentOfficeView</strong> — membaca daftar agent untuk ditampilkan sebagai karakter di kantor SVG</li>
          <li><strong>CustomerSupport</strong> — membaca agent untuk populate daftar @mention di chat</li>
        </ul>
        <CodeBlock language="typescript" code={`// Di AgentOfficeView & CustomerSupport:
import { useWorkflowStore } from "./WorkflowCanvas";

const { agents, triggerWorkflow } = useWorkflowStore();

// Saat user klik "Assign Task →" di panel agent:
triggerWorkflow(\`\${selectedAgent.name}: \${task}\`);`} />
      </section>

      <section id="ci-flow" className="mb-8 scroll-mt-20">
        <h2 className="doc-h2">Alur Data Lengkap</h2>
        <div className="my-5 space-y-2">
          {[
            { step: "01", from: "WorkflowCanvas", action: "User membuat & konfigurasi agent", to: "useWorkflowStore" },
            { step: "02", from: "useWorkflowStore", action: "Agent list dibaca", to: "AgentOfficeView" },
            { step: "03", from: "useWorkflowStore", action: "Agent list dibaca", to: "CustomerSupport" },
            { step: "04", from: "AgentOfficeView", action: "User klik Assign Task →", to: "triggerWorkflow()" },
            { step: "05", from: "CustomerSupport", action: "User kirim @mention message", to: "Claude API" },
            { step: "06", from: "Claude API", action: "Streaming response per agent", to: "Chat bubbles" },
            { step: "07", from: "MyTask", action: "CRUD task", to: "localStorage tasks_v2" },
            { step: "08", from: "Meetings", action: "CRUD meeting", to: "localStorage meetings_v1" },
          ].map((item) => (
            <div key={item.step} className="flex items-start gap-3 p-2.5 rounded-lg border border-[#1A237E]/08" style={{ background: "rgba(26,35,126,0.01)" }}>
              <span className="text-[10px] font-mono font-bold text-[#00B8CC] mt-0.5 w-5 flex-shrink-0">{item.step}</span>
              <div className="flex items-center gap-2 flex-wrap flex-1 min-w-0">
                <code className="doc-code text-[10px]">{item.from}</code>
                <span className="text-[#00E5FF] text-[11px]">→</span>
                <span className="text-[11px] text-[#1A237E]/60">{item.action}</span>
                <span className="text-[#00E5FF] text-[11px]">→</span>
                <code className="doc-code text-[10px]">{item.to}</code>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="ci-persist" className="mb-8 scroll-mt-20">
        <h2 className="doc-h2">Ringkasan Persistensi</h2>
        <PropTable
          headers={["Komponen", "localStorage Key", "Data"]}
          rows={[
            ["MyTask.tsx", "dezetech_tasks_v2", "Task[] — semua task dengan sub-tasks"],
            ["Meetings.tsx", "dezetech_meetings_v1", "Meeting[] — semua meeting dengan attendees"],
            ["CustomerSupport.tsx", "trial_support", "Jumlah pesan hari ini (reset tiap tengah malam)"],
            ["CustomerSupport.tsx", "trial_support_date", "Tanggal terakhir trial digunakan (yyyy-MM-dd)"],
          ]}
        />
        <InfoBox type="tip">
          <code className="doc-code">AgentOfficeView</code> tidak menggunakan localStorage — semua state hilang saat refresh (in-memory only).
        </InfoBox>

        <div className="mt-8 h-px" style={{ background: "linear-gradient(90deg, #00E5FF20, #8B5CF620, transparent)" }} />
        <div className="flex items-center justify-between text-[12px] mt-6">
          <div>
            <p className="text-[#1A237E]/40 text-[11px]">Previous</p>
            <span className="doc-link font-medium flex items-center gap-1 cursor-pointer"><FiArrowLeft size={12} /> Meetings</span>
          </div>
          <div className="text-right">
            <p className="text-[#1A237E]/40 text-[11px]">Next</p>
            <span className="doc-link font-medium flex items-center gap-1 cursor-pointer">Agent API <FiArrowRight size={12} /></span>
          </div>
        </div>
      </section>
    </div>
  ),
};

// Fallback untuk section yang belum punya konten
const PlaceholderSection: React.FC<{ id: string }> = ({ id }) => (
  <div className="prose-custom">
    <div className="mb-8">
      <Badge variant="navy">{id}</Badge>
      <h1 style={{ fontFamily: "'Georgia', serif", fontSize: "clamp(1.6rem, 3vw, 2.2rem)", fontWeight: 700, color: "#1A237E", lineHeight: 1.15, marginTop: "0.5rem", marginBottom: "0.5rem" }}>
        {navData.flatMap(g => g.items).find(i => i.id === id)?.label ?? id}
      </h1>
      <div className="mt-3 h-px" style={{ background: "linear-gradient(90deg, #00E5FF40, transparent)" }} />
    </div>
    <InfoBox type="info">Konten untuk section ini sedang dalam pengerjaan.</InfoBox>
  </div>
);

// ─── Main Docs Component ──────────────────────────────────────────────────────
const Docs: React.FC<DocsProps> = ({ onNavigateHome }) => {
  const [activeSection, setActiveSection] = useState("introduction");
  const [activeToc, setActiveToc] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(new Set());
  const contentRef = useRef<HTMLDivElement>(null);

  const currentTocItems = tocMap[activeSection] ?? [];

  const toggleGroup = (group: string) => {
    setCollapsedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(group)) next.delete(group);
      else next.add(group);
      return next;
    });
  };

  // Track scroll for TOC highlight
  useEffect(() => {
    const items = tocMap[activeSection] ?? [];
    if (items.length === 0) return;
    const handleScroll = () => {
      for (let i = items.length - 1; i >= 0; i--) {
        const el = document.getElementById(items[i].id);
        if (el && el.getBoundingClientRect().top <= 120) {
          setActiveToc(items[i].id);
          break;
        }
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [activeSection]);

  const handleNavClick = (id: string) => {
    setActiveSection(id);
    setActiveToc(tocMap[id]?.[0]?.id ?? "");
    window.scrollTo({ top: 0, behavior: "smooth" });
    setSidebarOpen(false);
  };

  const handleTocClick = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      setActiveToc(id);
    }
  };

  const filteredNavData = useMemo(() => {
    if (!searchQuery.trim()) return navData;
    const q = searchQuery.toLowerCase();
    return navData
      .map((group) => ({
        ...group,
        items: group.items.filter(
          (item) => item.label.toLowerCase().includes(q) || item.id.toLowerCase().includes(q)
        ),
      }))
      .filter((group) => group.items.length > 0);
  }, [searchQuery]);

  const sectionContent = SECTIONS[activeSection] ?? <PlaceholderSection id={activeSection} />;

  return (
    <div style={{ fontFamily: "'Georgia', 'Times New Roman', serif", background: "white", minHeight: "100vh" }}>
      {/* ── Top Bar ────────────────────────────────────────────────────────── */}
      <div
        className="sticky top-0 z-50 border-b border-[#1A237E]/08"
        style={{ background: "rgba(255,255,255,0.95)", backdropFilter: "blur(12px)" }}
      >
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-12 flex items-center gap-3">
          {onNavigateHome && (
            <button
              onClick={onNavigateHome}
              className="p-1.5 rounded-md hover:bg-[#1A237E]/05 transition-colors text-[#1A237E]/60 hover:text-[#00B8CC]"
              aria-label="Back to home"
            >
              <FiArrowLeft size={18} />
            </button>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden p-1.5 rounded-md hover:bg-[#1A237E]/05 transition-colors"
          >
            {sidebarOpen ? <FiX size={18} className="text-[#1A237E]" /> : <FiMenu size={18} className="text-[#1A237E]" />}
          </button>
          <div className="flex-1 flex items-center max-w-[320px]">
            <div
              className="flex items-center gap-2 flex-1 rounded-md px-2.5 py-1 border border-[#1A237E]/12 hover:border-[#00E5FF]/40 transition-colors"
              style={{ background: "rgba(26,35,126,0.02)" }}
            >
              <FiSearch size={12} className="text-[#1A237E]/40" />
              <input
                type="text"
                placeholder="Search docs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 text-[12px] bg-transparent outline-none placeholder:text-[#1A237E]/35 text-[#1A237E]"
              />
              <span className="text-[10px] text-[#1A237E]/25 border border-[#1A237E]/15 rounded px-1 py-0.5 font-mono">⌘K</span>
            </div>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden sm:block text-[10px] text-[#1A237E]/35 font-mono">v1.0.0</span>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11px] text-[#1A237E]/45 hover:text-[#1A237E] transition-colors no-underline flex items-center gap-1"
            >
              <FiGithub size={12} /> GitHub
            </a>
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto flex">
        {/* ── Mobile Overlay ─────────────────────────────────────────────────── */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-black/20 z-40 lg:hidden"
            />
          )}
        </AnimatePresence>

        {/* ── Left Sidebar ───────────────────────────────────────────────────── */}
        <motion.aside
          className={`
            fixed top-12 left-0 h-[calc(100vh-48px)] z-50 w-64 overflow-y-auto
            lg:sticky lg:top-12 lg:z-auto lg:block lg:h-[calc(100vh-48px)]
            border-r border-[#1A237E]/08 px-3 py-5
          `}
          style={{ background: "white" }}
          initial={false}
          animate={{ x: sidebarOpen ? 0 : typeof window !== "undefined" && window.innerWidth < 1024 ? -256 : 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        >
          {filteredNavData.map((group) => {
            const isCollapsed = collapsedGroups.has(group.group);
            return (
              <div key={group.group} className="mb-5">
                <button
                  onClick={() => toggleGroup(group.group)}
                  className="w-full flex items-center justify-between px-1 py-1 mb-1 text-left group"
                >
                  <span
                    className="text-[10px] font-bold tracking-[0.12em] uppercase flex items-center gap-1.5"
                    style={{ color: "#1A237E", opacity: 0.45, fontFamily: "'Georgia', serif" }}
                  >
                    {group.icon && <span className="text-[#00B8CC]">{group.icon}</span>}
                    {group.group}
                  </span>
                  <span className="text-[#1A237E]/30 group-hover:text-[#00B8CC] transition-colors">
                    {isCollapsed ? <FiChevronRight size={12} /> : <FiChevronDown size={12} />}
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {!isCollapsed && (
                    <motion.nav
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-0.5 overflow-hidden"
                    >
                      {group.items.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => handleNavClick(item.id)}
                          className={`
                            w-full text-left px-2 py-1.5 rounded-md text-[12px] transition-all duration-150
                            ${activeSection === item.id ? "font-medium" : "hover:bg-[#1A237E]/04"}
                          `}
                          style={{
                            color: activeSection === item.id ? "#00B8CC" : "#1A237E",
                            opacity: activeSection === item.id ? 1 : 0.65,
                            background: activeSection === item.id ? "rgba(0,229,255,0.06)" : undefined,
                            fontFamily: "system-ui, -apple-system, sans-serif",
                          }}
                        >
                          {item.label}
                        </button>
                      ))}
                    </motion.nav>
                  )}
                </AnimatePresence>
              </div>
            );
          })}

          {/* Community section */}
          <div className="mt-4 pt-4 border-t border-[#1A237E]/08">
            <p
              className="text-[10px] font-bold tracking-[0.12em] uppercase mb-2 px-1"
              style={{ color: "#1A237E", opacity: 0.35, fontFamily: "'Georgia', serif" }}
            >
              Community
            </p>
            {[
              { label: "Discord", icon: <FaDiscord size={11} />, href: "#" },
              { label: "GitHub", icon: <FiGithub size={11} />, href: "#" },
              { label: "Twitter", icon: <FiTwitter size={11} />, href: "#" },
              { label: "Changelog", icon: <FiBookOpen size={11} />, href: "#" },
            ].map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="flex items-center gap-2 px-2 py-1.5 rounded-md text-[11.5px] hover:bg-[#1A237E]/04 transition-colors no-underline"
                style={{ color: "#1A237E", opacity: 0.55, fontFamily: "system-ui, sans-serif" }}
              >
                <span className="text-[#00B8CC]">{link.icon}</span>
                {link.label}
              </a>
            ))}
          </div>
        </motion.aside>

        {/* ── Main Content ──────────────────────────────────────────────────── */}
        <main ref={contentRef} className="flex-1 min-w-0 px-6 py-8 lg:px-10">
          <motion.div
            key={activeSection}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            {sectionContent}
          </motion.div>
        </main>

        {/* ── Right TOC ─────────────────────────────────────────────────────── */}
        <aside className="hidden xl:block w-48 flex-shrink-0 sticky top-12 h-[calc(100vh-48px)] overflow-y-auto py-7 pr-3">
          {currentTocItems.length > 0 && (
            <>
              <p
                className="text-[10px] font-bold tracking-[0.12em] uppercase mb-2"
                style={{ color: "#1A237E", opacity: 0.35, fontFamily: "'Georgia', serif" }}
              >
                On This Page
              </p>
              <nav className="space-y-0.5">
                {currentTocItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleTocClick(item.id)}
                    className={`
                      w-full text-left px-2 py-1 rounded text-[11px] transition-all duration-150
                      ${activeToc === item.id ? "font-medium" : ""}
                    `}
                    style={{
                      color: activeToc === item.id ? "#00B8CC" : "#1A237E",
                      opacity: activeToc === item.id ? 1 : 0.5,
                      borderLeft: activeToc === item.id ? "2px solid #00E5FF" : "2px solid transparent",
                      fontFamily: "system-ui, sans-serif",
                    }}
                  >
                    {item.label}
                  </button>
                ))}
              </nav>
            </>
          )}

          <div className="mt-5 pt-4 border-t border-[#1A237E]/08 space-y-1">
            <a
              href="#"
              className="flex items-center gap-1 text-[10.5px] hover:text-[#00B8CC] transition-colors no-underline"
              style={{ color: "#1A237E", opacity: 0.4, fontFamily: "system-ui, sans-serif" }}
            >
              <FiEdit size={10} /> Edit this page
            </a>
            <a
              href="#"
              className="flex items-center gap-1 text-[10.5px] hover:text-[#00B8CC] transition-colors no-underline"
              style={{ color: "#1A237E", opacity: 0.4, fontFamily: "system-ui, sans-serif" }}
            >
              <FiExternalLink size={10} /> Report an issue
            </a>
          </div>
        </aside>
      </div>

      {/* ── Global Styles ─────────────────────────────────────────────────── */}
      <style>{`
        .doc-p {
          color: rgba(26,35,126,0.72);
          font-size: 13px;
          line-height: 1.7;
          margin-bottom: 0.8rem;
          font-family: system-ui, -apple-system, sans-serif;
        }
        .doc-ul {
          margin: 0.3rem 0 0.8rem 1.2rem;
        }
        .doc-ul li {
          color: rgba(26,35,126,0.72);
          font-size: 12.5px;
          line-height: 1.65;
          margin-bottom: 0.35rem;
          font-family: system-ui, sans-serif;
        }
        .doc-ul li strong {
          color: #1A237E;
        }
        .doc-h2 {
          font-family: 'Georgia', serif;
          font-size: 1.3rem;
          font-weight: 700;
          color: #1A237E;
          margin-bottom: 0.6rem;
          margin-top: 0.2rem;
        }
        .doc-h3 {
          font-size: 0.85rem;
          font-weight: 600;
          color: rgba(26,35,126,0.7);
          margin: 1rem 0 0.3rem;
          font-family: system-ui, sans-serif;
          letter-spacing: 0.01em;
        }
        .doc-link {
          color: #00B8CC;
          text-decoration: none;
          border-bottom: 1px solid rgba(0,229,255,0.3);
          transition: border-color 0.15s;
        }
        .doc-link:hover {
          border-color: #00E5FF;
        }
        .doc-code {
          font-family: 'JetBrains Mono', 'Fira Code', monospace;
          font-size: 11px;
          background: rgba(26,35,126,0.05);
          color: #1A237E;
          padding: 1px 4px;
          border-radius: 4px;
          border: 1px solid rgba(26,35,126,0.1);
        }
        /* Thin custom scrollbar */
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(26,35,126,0.12); border-radius: 4px; }
        ::-webkit-scrollbar-thumb:hover { background: rgba(0,229,255,0.3); }
      `}</style>
    </div>
  );
};

export default Docs;