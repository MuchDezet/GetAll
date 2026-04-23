// AgentOfficeView.tsx — Full Screen Dark Edition + Realistic Office
"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useWorkflowStore } from "./WorkflowCanvas";

// ─── Types ────────────────────────────────────────────────────────────────────
type AgentState = "idle" | "working" | "walking" | "sleeping" | "talking";

interface OfficeAgent {
  id: string;
  name: string;
  role: string;
  color: string;
  glowColor: string;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  state: AgentState;
  stateTimer: number;
  direction: "left" | "right";
  currentTask: string;
  taskProgress: number;
  speechBubble: string | null;
  speechTimer: number;
  workDeskX: number;
  workDeskY: number;
  sleepOffset: number;
}

interface FloatingTask {
  id: string;
  text: string;
  x: number;
  y: number;
  opacity: number;
  color: string;
}

// ─── Role Colors ──────────────────────────────────────────────────────────────
const ROLE_COLORS: Record<string, string> = {
  azvyr:        "#F59E0B",
  nexus:        "#00E5FF",
  veritas:      "#8B5CF6",
  reksa:        "#10B981",
  finan:        "#F97316",
  artha:        "#EF4444",
  deva:         "#3B82F6",
  service:      "#14B8A6",
  custom_agent: "#6366F1",
};

const ROLE_GLOW: Record<string, string> = {
  azvyr:        "rgba(245,158,11,0.4)",
  nexus:        "rgba(0,229,255,0.4)",
  veritas:      "rgba(139,92,246,0.4)",
  reksa:        "rgba(16,185,129,0.4)",
  finan:        "rgba(249,115,22,0.4)",
  artha:        "rgba(239,68,68,0.4)",
  deva:         "rgba(59,130,246,0.4)",
  service:      "rgba(20,184,166,0.4)",
  custom_agent: "rgba(99,102,241,0.4)",
};

const ROLE_TASKS: Record<string, string[]> = {
  azvyr:        ["Reviewing executive report…", "Approving strategy…", "Calling board meeting…", "Setting Q4 targets…", "Analyzing company KPIs…"],
  nexus:        ["Routing incoming tasks…", "Balancing workload…", "Optimizing pipeline…", "Monitoring operations…", "Coordinating departments…"],
  veritas:      ["Auditing payroll data…", "Detecting anomalies…", "Validating reports…", "Checking compliance…", "Reviewing bias flags…"],
  reksa:        ["Screening CVs…", "Scheduling interviews…", "Onboarding new hire…", "Reviewing performance…", "Updating HRIS…"],
  finan:        ["Processing payroll…", "Calculating PPh21…", "Computing BPJS…", "Checking budget…", "Approving invoices…"],
  artha:        ["Analyzing market data…", "Running risk models…", "Optimizing portfolio…", "Checking P&L…", "Reviewing trades…"],
  deva:         ["Validating data entries…", "Deduplicating records…", "Updating database…", "Processing leave requests…", "Generating reports…"],
  service:      ["Delivering service…", "Managing SLA…", "Processing request…", "Updating status…", "Notifying client…"],
  custom_agent: ["Processing task…", "Analyzing input…", "Generating output…", "Reviewing results…"],
};

const IDLE_SPEECHES: Record<string, string[]> = {
  azvyr:        ["Where's my report? 📊", "Waiting for updates…", "Coffee break ☕", "All systems nominal"],
  nexus:        ["Queue is empty 🙄", "Standby mode…", "All tasks routed!", "Monitoring…"],
  veritas:      ["No anomalies found 🔍", "Everything checks out!", "Idle… but vigilant", "Zero flags 👌"],
  reksa:        ["No new candidates 📝", "HRIS up to date!", "Everyone's happy 😊", "Waiting for JD…"],
  finan:        ["Payroll's done! 💰", "Budget balanced ✅", "No invoices pending", "All zeroes check out"],
  artha:        ["Market's stable 📈", "Portfolio balanced", "Risk level: low", "Waiting for signals"],
  deva:         ["No new data 📂", "All records clean!", "Database synced ✅", "Waiting for input…"],
  service:      ["All deliveries done!", "SLA met! 🎯", "On standby", "Client happy ✅"],
  custom_agent: ["Waiting…", "Ready for tasks!", "Idle mode", "Standing by"],
};

// ─── Realistic Office Rooms ────────────────────────────────────────────────────
// Canvas: 1200 x 680
const ROOMS = [
  { id: "ceo",     label: "CEO Office",         x: 16,  y: 16,  w: 240, h: 190, color: "rgba(245,158,11,0.06)", border: "rgba(245,158,11,0.55)" },
  { id: "hr",      label: "HR Department",      x: 276, y: 16,  w: 230, h: 190, color: "rgba(16,185,129,0.06)", border: "rgba(16,185,129,0.55)" },
  { id: "finance", label: "Finance",            x: 526, y: 16,  w: 230, h: 190, color: "rgba(249,115,22,0.06)", border: "rgba(249,115,22,0.55)" },
  { id: "ops",     label: "Operations",         x: 776, y: 16,  w: 408, h: 190, color: "rgba(0,229,255,0.05)",  border: "rgba(0,180,220,0.55)" },
  { id: "data",    label: "Data & Systems",     x: 16,  y: 226, w: 240, h: 190, color: "rgba(59,130,246,0.06)", border: "rgba(59,130,246,0.55)" },
  { id: "audit",   label: "Audit & Compliance", x: 276, y: 226, w: 230, h: 190, color: "rgba(139,92,246,0.06)", border: "rgba(139,92,246,0.55)" },
  { id: "trading", label: "Trading Room",       x: 526, y: 226, w: 230, h: 190, color: "rgba(239,68,68,0.06)",  border: "rgba(239,68,68,0.55)" },
  { id: "meeting", label: "Boardroom",          x: 776, y: 226, w: 408, h: 190, color: "rgba(100,116,139,0.06)",border: "rgba(100,116,139,0.45)" },
  { id: "break",   label: "Break Room",         x: 16,  y: 436, w: 350, h: 228, color: "rgba(249,115,22,0.04)", border: "rgba(249,115,22,0.4)" },
  { id: "server",  label: "Server Room",        x: 386, y: 436, w: 200, h: 228, color: "rgba(14,165,233,0.05)", border: "rgba(14,165,233,0.5)" },
  { id: "hall",    label: "Reception & Lobby",  x: 606, y: 436, w: 578, h: 228, color: "rgba(100,116,139,0.03)",border: "rgba(100,116,139,0.3)" },
];

const DESK_SPOTS = [
  { room: "ceo",     x: 136, y: 105 },
  { room: "hr",      x: 391, y: 105 },
  { room: "finance", x: 641, y: 105 },
  { room: "ops",     x: 900, y: 105 },
  { room: "data",    x: 136, y: 320 },
  { room: "audit",   x: 391, y: 320 },
  { room: "trading", x: 641, y: 320 },
  { room: "meeting", x: 900, y: 320 },
];

const ROLE_ROOM: Record<string, string> = {
  azvyr: "ceo", reksa: "hr", finan: "finance", nexus: "ops",
  deva: "data", veritas: "audit", artha: "trading", service: "meeting",
  custom_agent: "hall",
};

// ─── Agent Character ──────────────────────────────────────────────────────────
const AgentCharacter: React.FC<{
  agent: OfficeAgent;
  scale?: number;
  onClick?: () => void;
}> = ({ agent, scale = 1, onClick }) => {
  const bodyColor = agent.color;
  const glowColor = agent.glowColor;
  const visorColor = "rgba(180,240,255,0.92)";
  const isAsleep = agent.state === "sleeping";
  const isWorking = agent.state === "working";
  const legAnim = agent.state === "walking";
  const filterId = `glow-${agent.id}`;

  return (
    <g
      transform={`translate(${agent.x}, ${agent.y}) scale(${scale * (agent.direction === "left" ? -1 : 1)}, ${scale})`}
      style={{ cursor: "pointer" }}
      onClick={onClick}
    >
      <defs>
        <filter id={filterId} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feFlood floodColor={glowColor} floodOpacity="0.8" result="color" />
          <feComposite in="color" in2="blur" operator="in" result="glow" />
          <feMerge><feMergeNode in="glow" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <ellipse cx={0} cy={46} rx={16} ry={5} fill={glowColor} opacity={0.5} />
      {legAnim ? (
        <>
          <rect x={-8} y={34} width={7} height={13} rx={3.5} fill={bodyColor}>
            <animateTransform attributeName="transform" type="rotate" from="18 -4 34" to="-18 -4 34" dur="0.38s" repeatCount="indefinite" />
          </rect>
          <rect x={1} y={34} width={7} height={13} rx={3.5} fill={bodyColor}>
            <animateTransform attributeName="transform" type="rotate" from="-18 4 34" to="18 4 34" dur="0.38s" repeatCount="indefinite" />
          </rect>
        </>
      ) : (
        <>
          <rect x={-8} y={34} width={7} height={13} rx={3.5} fill={bodyColor} opacity={0.9} />
          <rect x={1} y={34} width={7} height={13} rx={3.5} fill={bodyColor} opacity={0.9} />
        </>
      )}
      <g filter={isWorking ? `url(#${filterId})` : undefined}>
        <ellipse cx={0} cy={19} rx={15} ry={18} fill={bodyColor} />
        <rect x={-15} y={17} width={30} height={20} rx={4} fill={bodyColor} />
      </g>
      <rect x={10} y={9} width={8} height={17} rx={3.5} fill={bodyColor} opacity={0.55} />
      <ellipse cx={-2} cy={13} rx={10} ry={8} fill={visorColor} />
      <ellipse cx={-4} cy={11} rx={3} ry={2.5} fill="rgba(255,255,255,0.6)" />
      {isAsleep ? (
        <>
          <line x1={-6} y1={13} x2={-3} y2={13} stroke="#1A237E" strokeWidth={1.5} strokeLinecap="round" />
          <line x1={0} y1={13} x2={3} y2={13} stroke="#1A237E" strokeWidth={1.5} strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx={-5} cy={13} r={2.5} fill="#1A237E" />
          <circle cx={0} cy={13} r={2.5} fill="#1A237E" />
          {isWorking && (
            <>
              <circle cx={-5} cy={13} r={1.3} fill="#00E5FF">
                <animate attributeName="r" values="1.3;1.8;1.3" dur="1.2s" repeatCount="indefinite" />
              </circle>
              <circle cx={0} cy={13} r={1.3} fill="#00E5FF">
                <animate attributeName="r" values="1.3;1.8;1.3" dur="1.2s" repeatCount="indefinite" />
              </circle>
            </>
          )}
        </>
      )}
      {isAsleep && (
        <g transform="translate(13, -9)" opacity={0.7}>
          <text fontSize={6} fill="#94A3B8" fontWeight={700}>z</text>
          <text fontSize={8} fill="#94A3B8" fontWeight={700} transform="translate(5,-5)">z</text>
          <text fontSize={10} fill="#94A3B8" fontWeight={700} transform="translate(11,-11)">Z</text>
        </g>
      )}
    </g>
  );
};

// ─── Desk ─────────────────────────────────────────────────────────────────────
const Desk: React.FC<{ x: number; y: number; color: string; hasAgent: boolean; taskProgress?: number }> = ({ x, y, color, hasAgent, taskProgress }) => (
  <g transform={`translate(${x}, ${y})`}>
    {/* Desk surface — wooden brown tint */}
    <rect x={-34} y={-4} width={68} height={32} rx={5} fill="rgba(180,130,70,0.2)" stroke="rgba(160,120,60,0.35)" strokeWidth={1} />
    {/* Desk top */}
    <rect x={-34} y={-8} width={68} height={8} rx={4} fill="rgba(180,140,80,0.35)" stroke="rgba(180,140,80,0.3)" strokeWidth={0.8} />
    {/* Monitor stand */}
    <rect x={-2} y={-1} width={4} height={9} fill="rgba(180,180,200,0.4)" />
    {/* Monitor */}
    <rect x={-17} y={-22} width={34} height={22} rx={4} fill="rgba(30,35,60,0.9)" stroke="rgba(0,0,0,0.12)" strokeWidth={0.5} />
    {/* Screen */}
    <rect x={-14} y={-20} width={28} height={17} rx={2.5} fill={hasAgent ? color : "rgba(26,35,126,0.3)"} opacity={hasAgent ? 0.25 : 0.12}>
      {hasAgent && <animate attributeName="opacity" values="0.18;0.35;0.18" dur="2.5s" repeatCount="indefinite" />}
    </rect>
    {hasAgent && (
      <>
        <rect x={-10} y={-17} width={14} height={1.5} rx={0.75} fill={color} opacity={0.6} />
        <rect x={-10} y={-13} width={20} height={1.5} rx={0.75} fill={color} opacity={0.4} />
        <rect x={-10} y={-9} width={9} height={1.5} rx={0.75} fill={color} opacity={0.5} />
      </>
    )}
    {/* Keyboard */}
    <rect x={-13} y={9} width={26} height={9} rx={2} fill="rgba(80,90,120,0.35)" stroke="rgba(255,255,255,0.07)" strokeWidth={0.5} />
    {/* Mouse */}
    <ellipse cx={20} cy={13} rx={5} ry={7} fill="rgba(80,90,120,0.3)" stroke="rgba(255,255,255,0.07)" strokeWidth={0.5} />
    {/* Coffee cup */}
    <rect x={-30} y={5} width={10} height={12} rx={2} fill="rgba(180,100,60,0.3)" stroke="rgba(200,120,80,0.25)" strokeWidth={0.5} />
    {/* Progress bar */}
    {hasAgent && taskProgress !== undefined && (
      <g transform="translate(-34, 25)">
        <rect width={68} height={3} rx={1.5} fill="rgba(255,255,255,0.07)" />
        <rect width={68 * taskProgress} height={3} rx={1.5} fill={color} opacity={0.75} />
      </g>
    )}
  </g>
);

// ─── Speech Bubble ────────────────────────────────────────────────────────────
const SpeechBubble: React.FC<{ text: string; x: number; y: number; color: string }> = ({ text, x, y, color }) => {
  const words = text.slice(0, 28);
  const w = Math.min(160, words.length * 6 + 28);
  const h = 26;
  return (
    <g transform={`translate(${x - w / 2}, ${y - h - 12})`} style={{ pointerEvents: "none" }}>
      <rect width={w} height={h} rx={13} fill="rgba(255,255,255,0.97)" stroke={color} strokeWidth={0.8} strokeOpacity={0.6}
        style={{ filter: `drop-shadow(0 4px 12px ${color}30)` }} />
      <polygon points={`${w / 2 - 5},${h} ${w / 2 + 5},${h} ${w / 2},${h + 7}`} fill="rgba(255,255,255,0.97)" />
      <text x={w / 2} y={16} textAnchor="middle" fontSize={9.5} fill="rgba(0,0,0,0.75)" fontWeight={500}
        fontFamily="'JetBrains Mono', 'Fira Code', monospace" letterSpacing="0.01em">{words}</text>
    </g>
  );
};

// ─── Realistic Office Furniture ───────────────────────────────────────────────
const OfficeFurniture: React.FC = () => (
  <g>
    {/* === CEO OFFICE === */}
    {/* Executive desk - large L-shape */}
    <rect x={50} y={55} width={120} height={60} rx={6} fill="rgba(100,65,30,0.28)" stroke="rgba(160,120,60,0.3)" strokeWidth={1} />
    <rect x={50} y={55} width={120} height={8} rx={4} fill="rgba(140,95,45,0.35)" />
    <rect x={140} y={55} width={60} height={100} rx={6} fill="rgba(100,65,30,0.22)" stroke="rgba(160,120,60,0.25)" strokeWidth={1} />
    {/* Bookshelf CEO */}
    <rect x={30} y={30} width={18} height={90} rx={3} fill="rgba(80,55,30,0.35)" stroke="rgba(120,85,45,0.25)" strokeWidth={0.7} />
    <rect x={32} y={35} width={14} height={4} rx={1} fill="rgba(220,80,60,0.5)" />
    <rect x={32} y={42} width={14} height={4} rx={1} fill="rgba(60,130,200,0.5)" />
    <rect x={32} y={49} width={14} height={4} rx={1} fill="rgba(60,180,100,0.5)" />
    <rect x={32} y={56} width={14} height={4} rx={1} fill="rgba(200,160,40,0.5)" />
    <rect x={32} y={63} width={14} height={4} rx={1} fill="rgba(150,60,200,0.5)" />
    {/* CEO plant */}
    <rect x={222} y={150} width={10} height={20} rx={2} fill="rgba(80,55,30,0.5)" />
    <circle cx={227} cy={145} r={18} fill="rgba(30,120,50,0.35)" />
    <circle cx={220} cy={140} r={12} fill="rgba(40,140,60,0.3)" />
    <circle cx={235} cy={138} r={14} fill="rgba(35,130,55,0.28)" />

    {/* === HR DEPT === */}
    {/* HR - two desks facing */}
    <rect x={295} y={55} width={80} height={48} rx={5} fill="rgba(100,65,30,0.2)" stroke="rgba(160,120,60,0.22)" strokeWidth={0.8} />
    <rect x={295} y={55} width={80} height={7} rx={3.5} fill="rgba(140,95,45,0.3)" />
    <rect x={390} y={55} width={80} height={48} rx={5} fill="rgba(100,65,30,0.2)" stroke="rgba(160,120,60,0.22)" strokeWidth={0.8} />
    <rect x={390} y={55} width={80} height={7} rx={3.5} fill="rgba(140,95,45,0.3)" />
    {/* HR filing cabinet */}
    <rect x={486} y={60} width={18} height={60} rx={3} fill="rgba(70,90,120,0.3)" stroke="rgba(100,120,160,0.2)" strokeWidth={0.7} />
    <line x1={487} y1={80} x2={503} y2={80} stroke="rgba(255,255,255,0.08)" strokeWidth={0.5} />
    <line x1={487} y1={100} x2={503} y2={100} stroke="rgba(255,255,255,0.08)" strokeWidth={0.5} />
    <rect x={491} y={75} width={6} height={3} rx={1} fill="rgba(200,200,220,0.3)" />
    <rect x={491} y={95} width={6} height={3} rx={1} fill="rgba(200,200,220,0.3)" />
    {/* HR plant */}
    <rect x={478} y={168} width={8} height={14} rx={2} fill="rgba(80,55,30,0.45)" />
    <circle cx={482} cy={162} r={14} fill="rgba(30,120,50,0.3)" />

    {/* === FINANCE === */}
    {/* Finance - cluster of 3 desks */}
    <rect x={545} y={50} width={70} height={45} rx={5} fill="rgba(100,65,30,0.2)" stroke="rgba(160,120,60,0.22)" strokeWidth={0.8} />
    <rect x={545} y={50} width={70} height={7} rx={3.5} fill="rgba(140,95,45,0.28)" />
    <rect x={630} y={50} width={70} height={45} rx={5} fill="rgba(100,65,30,0.2)" stroke="rgba(160,120,60,0.22)" strokeWidth={0.8} />
    <rect x={630} y={50} width={70} height={7} rx={3.5} fill="rgba(140,95,45,0.28)" />
    {/* Finance whiteboard */}
    <rect x={545} y={130} width={80} height={50} rx={4} fill="rgba(240,245,255,0.06)" stroke="rgba(100,140,255,0.2)" strokeWidth={0.8} />
    <line x1={555} y1={145} x2={615} y2={145} stroke="rgba(100,200,255,0.2)" strokeWidth={1} />
    <line x1={555} y1={155} x2={600} y2={155} stroke="rgba(100,200,255,0.15)" strokeWidth={1} />
    <text x={565} y={143} fontSize={7} fill="rgba(100,200,255,0.4)" fontFamily="monospace">Q4 BUDGET ↑</text>

    {/* === OPERATIONS (wide) === */}
    {/* Ops - 3 desks in row */}
    <rect x={800} y={45} width={75} height={48} rx={5} fill="rgba(100,65,30,0.2)" stroke="rgba(160,120,60,0.22)" strokeWidth={0.8} />
    <rect x={800} y={45} width={75} height={7} rx={3.5} fill="rgba(140,95,45,0.28)" />
    <rect x={890} y={45} width={75} height={48} rx={5} fill="rgba(100,65,30,0.2)" stroke="rgba(160,120,60,0.22)" strokeWidth={0.8} />
    <rect x={890} y={45} width={75} height={7} rx={3.5} fill="rgba(140,95,45,0.28)" />
    <rect x={980} y={45} width={75} height={48} rx={5} fill="rgba(100,65,30,0.2)" stroke="rgba(160,120,60,0.22)" strokeWidth={0.8} />
    <rect x={980} y={45} width={75} height={7} rx={3.5} fill="rgba(140,95,45,0.28)" />
    {/* Ops wall monitor */}
    <rect x={800} y={155} width={175} height={42} rx={4} fill="rgba(10,15,30,0.85)" stroke="rgba(0,229,255,0.2)" strokeWidth={0.8} />
    <rect x={803} y={158} width={169} height={36} rx={2} fill="rgba(0,229,255,0.05)">
      <animate attributeName="opacity" values="0.6;1;0.6" dur="3s" repeatCount="indefinite" />
    </rect>
    <text x={888} y={178} textAnchor="middle" fontSize={8} fill="rgba(0,229,255,0.5)" fontFamily="monospace" letterSpacing="0.1em">LIVE OPERATIONS DASHBOARD</text>
    <line x1={810} y1={184} x2={860} y2={184} stroke="rgba(0,229,255,0.25)" strokeWidth={1} />
    <line x1={870} y1={184} x2={965} y2={184} stroke="rgba(0,229,255,0.15)" strokeWidth={1} />

    {/* === DATA & SYSTEMS === */}
    <rect x={35} y={265} width={80} height={48} rx={5} fill="rgba(100,65,30,0.2)" stroke="rgba(160,120,60,0.22)" strokeWidth={0.8} />
    <rect x={35} y={265} width={80} height={7} rx={3.5} fill="rgba(140,95,45,0.28)" />
    <rect x={130} y={265} width={80} height={48} rx={5} fill="rgba(100,65,30,0.2)" stroke="rgba(160,120,60,0.22)" strokeWidth={0.8} />
    <rect x={130} y={265} width={80} height={7} rx={3.5} fill="rgba(140,95,45,0.28)" />
    {/* Server mini */}
    <rect x={228} y={268} width={16} height={80} rx={3} fill="rgba(14,165,233,0.1)" stroke="rgba(14,165,233,0.2)" strokeWidth={0.7} />
    <circle cx={234} cy={278} r={1.5} fill="#14B8A6"><animate attributeName="opacity" values="1;0.2;1" dur="1.6s" repeatCount="indefinite" /></circle>
    <circle cx={234} cy={286} r={1.5} fill="#00E5FF"><animate attributeName="opacity" values="1;0.2;1" dur="2.1s" repeatCount="indefinite" /></circle>
    <circle cx={234} cy={294} r={1.5} fill="#3B82F6"><animate attributeName="opacity" values="1;0.2;1" dur="1.3s" repeatCount="indefinite" /></circle>

    {/* === AUDIT & COMPLIANCE === */}
    <rect x={295} y={265} width={80} height={48} rx={5} fill="rgba(100,65,30,0.2)" stroke="rgba(160,120,60,0.22)" strokeWidth={0.8} />
    <rect x={295} y={265} width={80} height={7} rx={3.5} fill="rgba(140,95,45,0.28)" />
    <rect x={390} y={265} width={80} height={48} rx={5} fill="rgba(100,65,30,0.2)" stroke="rgba(160,120,60,0.22)" strokeWidth={0.8} />
    <rect x={390} y={265} width={80} height={7} rx={3.5} fill="rgba(140,95,45,0.28)" />
    {/* Audit filing */}
    <rect x={480} y={265} width={16} height={70} rx={2} fill="rgba(139,92,246,0.12)" stroke="rgba(139,92,246,0.2)" strokeWidth={0.7} />
    <line x1={481} y1={280} x2={495} y2={280} stroke="rgba(255,255,255,0.07)" strokeWidth={0.5} />
    <line x1={481} y1={295} x2={495} y2={295} stroke="rgba(255,255,255,0.07)" strokeWidth={0.5} />
    <line x1={481} y1={310} x2={495} y2={310} stroke="rgba(255,255,255,0.07)" strokeWidth={0.5} />

    {/* === TRADING ROOM === */}
    <rect x={545} y={260} width={70} height={45} rx={5} fill="rgba(100,65,30,0.2)" stroke="rgba(160,120,60,0.22)" strokeWidth={0.8} />
    <rect x={545} y={260} width={70} height={7} rx={3.5} fill="rgba(140,95,45,0.28)" />
    <rect x={630} y={260} width={70} height={45} rx={5} fill="rgba(100,65,30,0.2)" stroke="rgba(160,120,60,0.22)" strokeWidth={0.8} />
    <rect x={630} y={260} width={70} height={7} rx={3.5} fill="rgba(140,95,45,0.28)" />
    {/* Trading ticker */}
    <rect x={545} y={358} width={200} height={40} rx={3} fill="rgba(10,15,30,0.8)" stroke="rgba(239,68,68,0.25)" strokeWidth={0.7} />
    <text x={555} y={373} fontSize={7} fill="rgba(16,185,129,0.7)" fontFamily="monospace">▲ BBCA 9,250  ▲ TLKM 4,120</text>
    <text x={555} y={385} fontSize={7} fill="rgba(239,68,68,0.7)" fontFamily="monospace">▼ GOTO 52  ▲ BMRI 7,600</text>

    {/* === BOARDROOM (wide) === */}
    {/* Big conference table */}
    <ellipse cx={980} cy={321} rx={125} ry={55} fill="rgba(80,55,25,0.22)" stroke="rgba(160,120,60,0.28)" strokeWidth={1.2} />
    <ellipse cx={980} cy={321} rx={118} ry={48} fill="rgba(100,70,30,0.14)" stroke="rgba(160,120,60,0.15)" strokeWidth={0.5} />
    {/* Chairs around table */}
    {[0,1,2,3,4,5].map(i => {
      const angle = (i / 6) * Math.PI * 2;
      const cx2 = 980 + Math.cos(angle) * 135;
      const cy2 = 321 + Math.sin(angle) * 63;
      return <rect key={i} x={cx2 - 8} y={cy2 - 8} width={16} height={16} rx={8} fill="rgba(60,70,100,0.3)" stroke="rgba(100,120,160,0.2)" strokeWidth={0.7} />;
    })}
    {/* Projector screen */}
    <rect x={788} y={234} width={80} height={50} rx={3} fill="rgba(240,245,255,0.07)" stroke="rgba(148,163,184,0.2)" strokeWidth={0.8} />
    <rect x={791} y={237} width={74} height={44} rx={2} fill="rgba(100,150,255,0.05)" />
    <text x={828} y={260} textAnchor="middle" fontSize={8} fill="rgba(148,163,184,0.4)" fontFamily="monospace">SLIDE 3/12</text>

    {/* === BREAK ROOM === */}
    {/* Coffee machine */}
    <rect x={35} y={460} width={45} height={65} rx={5} fill="rgba(50,55,70,0.4)" stroke="rgba(100,110,140,0.25)" strokeWidth={0.8} />
    <rect x={38} y={464} width={39} height={22} rx={3} fill="rgba(80,90,120,0.4)" />
    <circle cx={57} cy={475} r={8} fill="rgba(30,35,50,0.8)" stroke="rgba(249,115,22,0.3)" strokeWidth={0.8} />
    <circle cx={57} cy={475} r={5} fill="rgba(249,115,22,0.15)" />
    <text x={57} y={478} textAnchor="middle" fontSize={8}>☕</text>
    {/* Counter / kitchen */}
    <rect x={90} y={455} width={120} height={40} rx={4} fill="rgba(60,65,80,0.35)" stroke="rgba(100,110,140,0.2)" strokeWidth={0.8} />
    <rect x={92} y={455} width={116} height={8} rx={3} fill="rgba(80,90,110,0.4)" />
    {/* Sink */}
    <ellipse cx={135} cy={474} rx={12} ry={8} fill="rgba(30,35,50,0.6)" stroke="rgba(100,120,160,0.2)" strokeWidth={0.5} />
    {/* Fridge */}
    <rect x={220} y={445} width={40} height={75} rx={4} fill="rgba(60,70,90,0.35)" stroke="rgba(100,120,150,0.2)" strokeWidth={0.8} />
    <line x1={221} y1={485} x2={259} y2={485} stroke="rgba(255,255,255,0.06)" strokeWidth={0.5} />
    <rect x={228} y={465} width={8} height={3} rx={1} fill="rgba(200,210,230,0.2)" />
    <rect x={228} y={497} width={8} height={3} rx={1} fill="rgba(200,210,230,0.2)" />
    {/* Break room table */}
    <rect x={50} y={545} width={120} height={65} rx={8} fill="rgba(80,55,30,0.22)" stroke="rgba(140,100,50,0.22)" strokeWidth={0.9} />
    <rect x={50} y={545} width={120} height={9} rx={4.5} fill="rgba(120,85,40,0.3)" />
    {/* Chairs at table */}
    <rect x={55} y={540} width={22} height={14} rx={7} fill="rgba(60,70,100,0.3)" stroke="rgba(100,120,160,0.2)" strokeWidth={0.6} />
    <rect x={85} y={540} width={22} height={14} rx={7} fill="rgba(60,70,100,0.3)" stroke="rgba(100,120,160,0.2)" strokeWidth={0.6} />
    <rect x={115} y={540} width={22} height={14} rx={7} fill="rgba(60,70,100,0.3)" stroke="rgba(100,120,160,0.2)" strokeWidth={0.6} />
    <rect x={55} y={617} width={22} height={14} rx={7} fill="rgba(60,70,100,0.3)" stroke="rgba(100,120,160,0.2)" strokeWidth={0.6} />
    <rect x={85} y={617} width={22} height={14} rx={7} fill="rgba(60,70,100,0.3)" stroke="rgba(100,120,160,0.2)" strokeWidth={0.6} />
    <rect x={115} y={617} width={22} height={14} rx={7} fill="rgba(60,70,100,0.3)" stroke="rgba(100,120,160,0.2)" strokeWidth={0.6} />
    {/* Plant in break room */}
    <rect x={330} y={598} width={10} height={24} rx={2} fill="rgba(80,55,30,0.5)" />
    <circle cx={335} cy={592} r={22} fill="rgba(30,120,50,0.3)" />
    <circle cx={325} cy={586} r={14} fill="rgba(40,140,60,0.25)" />
    <circle cx={348} cy={584} r={16} fill="rgba(35,130,55,0.22)" />

    {/* === SERVER ROOM === */}
    {/* Server racks */}
    {[0,1,2].map(i => (
      <g key={i} transform={`translate(${400 + i * 55}, 452)`}>
        <rect x={0} y={0} width={48} height={190} rx={4} fill="rgba(14,165,233,0.08)" stroke="rgba(14,165,233,0.22)" strokeWidth={0.8} />
        {[0,1,2,3,4,5,6,7].map(j => (
          <rect key={j} x={3} y={8 + j * 22} width={42} height={16} rx={2} fill="rgba(14,165,233,0.1)" stroke="rgba(14,165,233,0.12)" strokeWidth={0.4} />
        ))}
        {[0,1,2,3].map(j => (
          <circle key={j} cx={41} cy={17 + j * 44} r={2} fill={j % 2 === 0 ? "#14B8A6" : "#00E5FF"}>
            <animate attributeName="opacity" values="1;0.2;1" dur={`${1.5 + j * 0.4}s`} repeatCount="indefinite" />
          </circle>
        ))}
      </g>
    ))}
    {/* Cooling unit */}
    <rect x={558} y={452} width={22} height={80} rx={3} fill="rgba(100,180,255,0.08)" stroke="rgba(100,180,255,0.15)" strokeWidth={0.7} />
    <text x={569} y={496} textAnchor="middle" fontSize={6} fill="rgba(100,180,255,0.3)" fontFamily="monospace" transform="rotate(-90,569,496)">COOLING</text>

    {/* === LOBBY / RECEPTION === */}
    {/* Reception desk */}
    <rect x={625} y={480} width={130} height={55} rx={6} fill="rgba(80,90,120,0.25)" stroke="rgba(120,140,180,0.22)" strokeWidth={1} />
    <rect x={625} y={480} width={130} height={8} rx={4} fill="rgba(100,120,160,0.3)" />
    {/* Reception sign */}
    <rect x={650} y={462} width={80} height={14} rx={4} fill="rgba(0,229,255,0.08)" stroke="rgba(0,229,255,0.2)" strokeWidth={0.7} />
    <text x={690} y={472} textAnchor="middle" fontSize={7} fill="rgba(0,229,255,0.55)" fontFamily="monospace" letterSpacing="0.12em">RECEPTION</text>
    {/* Lobby sofas */}
    <rect x={780} y={470} width={80} height={35} rx={8} fill="rgba(60,70,100,0.3)" stroke="rgba(100,120,160,0.2)" strokeWidth={0.8} />
    <rect x={780} y={468} width={80} height={10} rx={5} fill="rgba(80,90,120,0.35)" />
    <rect x={875} y={470} width={80} height={35} rx={8} fill="rgba(60,70,100,0.3)" stroke="rgba(100,120,160,0.2)" strokeWidth={0.8} />
    <rect x={875} y={468} width={80} height={10} rx={5} fill="rgba(80,90,120,0.35)" />
    {/* Coffee table lobby */}
    <rect x={808} y={516} width={45} height={28} rx={4} fill="rgba(80,55,25,0.2)" stroke="rgba(130,100,50,0.2)" strokeWidth={0.7} />
    {/* Lobby plants */}
    <rect x={1148} y={608} width={10} height={28} rx={2} fill="rgba(80,55,30,0.5)" />
    <circle cx={1153} cy={600} r={24} fill="rgba(30,120,50,0.28)" />
    <circle cx={1142} cy={594} r={15} fill="rgba(40,140,60,0.22)" />
    <circle cx={1168} cy={592} r={18} fill="rgba(35,130,55,0.2)" />
    <rect x={618} y={618} width={10} height={26} rx={2} fill="rgba(80,55,30,0.5)" />
    <circle cx={623} cy={611} r={20} fill="rgba(30,120,50,0.28)" />
    {/* Lobby artwork on wall */}
    <rect x={960} y={445} width={50} height={35} rx={3} fill="rgba(139,92,246,0.1)" stroke="rgba(139,92,246,0.15)" strokeWidth={0.7} />
    <rect x={1025} y={445} width={50} height={35} rx={3} fill="rgba(0,229,255,0.08)" stroke="rgba(0,229,255,0.12)" strokeWidth={0.7} />
    <rect x={1090} y={445} width={50} height={35} rx={3} fill="rgba(249,115,22,0.08)" stroke="rgba(249,115,22,0.12)" strokeWidth={0.7} />
    {/* Elevator doors */}
    <rect x={1145} y={448} width={28} height={60} rx={2} fill="rgba(80,90,110,0.25)" stroke="rgba(120,140,170,0.2)" strokeWidth={0.8} />
    <line x1={1159} y1={449} x2={1159} y2={507} stroke="rgba(200,210,230,0.1)" strokeWidth={0.5} />
    <rect x={1155} y={466} width={8} height={8} rx={4} fill="rgba(200,210,230,0.12)" />
    <text x={1180} y={475} fontSize={7} fill="rgba(148,163,184,0.35)" fontFamily="monospace">▲▼</text>
  </g>
);

// ─── Hallway / Corridor ────────────────────────────────────────────────────────
const Corridors: React.FC = () => (
  <g>
    {/* Horizontal corridor between row 1 and 2 */}
    <rect x={16} y={206} width={1168} height={20} rx={0} fill="rgba(0,0,0,0.025)" />
    {/* Horizontal corridor between row 2 and 3 */}
    <rect x={16} y={416} width={1168} height={20} rx={0} fill="rgba(0,0,0,0.025)" />
    {/* Vertical corridor left zone */}
    <rect x={256} y={16} width={20} height={648} rx={0} fill="rgba(0,0,0,0.015)" />
    <rect x={506} y={16} width={20} height={648} rx={0} fill="rgba(0,0,0,0.015)" />
    <rect x={756} y={16} width={20} height={420} rx={0} fill="rgba(0,0,0,0.015)" />
    {/* Emergency exit signs */}
    <rect x={20} y={408} width={22} height={9} rx={2} fill="rgba(239,68,68,0.25)" />
    <text x={31} y={415} textAnchor="middle" fontSize={5} fill="rgba(239,68,68,0.7)" fontFamily="monospace">EXIT</text>
    <rect x={1145} y={408} width={22} height={9} rx={2} fill="rgba(239,68,68,0.25)" />
    <text x={1156} y={415} textAnchor="middle" fontSize={5} fill="rgba(239,68,68,0.7)" fontFamily="monospace">EXIT</text>
    {/* Ceiling lights */}
    {[136,391,641,900,136,391,641,900].map((lx, i) => {
      const ly = i < 4 ? 22 : 232;
      return (
        <g key={i}>
          <ellipse cx={lx} cy={ly} rx={20} ry={6} fill="rgba(255,255,200,0.04)" />
          <rect x={lx - 14} y={ly - 2} width={28} height={4} rx={2} fill="rgba(255,255,200,0.12)" />
        </g>
      );
    })}
  </g>
);

// ─── Main Component ───────────────────────────────────────────────────────────
interface AgentOfficeViewProps {
  externalInput?: string | null;
  onInputHandled?: () => void;
}

const AgentOfficeView: React.FC<AgentOfficeViewProps> = ({ externalInput, onInputHandled }) => {
  const { activeWorkflow } = useWorkflowStore();
  const [agents, setAgents] = useState<OfficeAgent[]>([]);
  const [floatingTasks, setFloatingTasks] = useState<FloatingTask[]>([]);
  const [selectedAgent, setSelectedAgent] = useState<string | null>(null);
  const [inputText, setInputText] = useState("");
  const [showInput, setShowInput] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const animFrame = useRef<number>(0);
  const lastTime = useRef<number>(0);
  const inputHandledRef = useRef(false);

  useEffect(() => {
    if (!activeWorkflow) return;
    const agentNodes = activeWorkflow.nodes.filter(n => n.category === "agent");
    const initialized: OfficeAgent[] = agentNodes.map((n, idx) => {
      const role = n.agentConfig?.role || "custom_agent";
      const desk = DESK_SPOTS[idx % DESK_SPOTS.length];
      const color = ROLE_COLORS[role] || "#6366F1";
      return {
        id: n.id,
        name: n.agentConfig?.name || n.label,
        role,
        color,
        glowColor: ROLE_GLOW[role] || "rgba(99,102,241,0.4)",
        x: desk.x + (Math.random() - 0.5) * 40,
        y: desk.y + 30,
        targetX: desk.x,
        targetY: desk.y + 30,
        state: "idle",
        stateTimer: Math.random() * 300,
        direction: "right",
        currentTask: "Ready",
        taskProgress: 0,
        speechBubble: null,
        speechTimer: 0,
        workDeskX: desk.x,
        workDeskY: desk.y,
        sleepOffset: Math.random() * Math.PI * 2,
      };
    });
    setAgents(initialized);
  }, [activeWorkflow]);

  useEffect(() => {
    if (!externalInput || inputHandledRef.current) return;
    inputHandledRef.current = true;
    triggerWorkflow(externalInput);
    onInputHandled?.();
    setTimeout(() => { inputHandledRef.current = false; }, 500);
  }, [externalInput]);

  const triggerWorkflow = useCallback((input: string) => {
    setIsProcessing(true);
    setAgents(prev => prev.map((ag, i) => ({
      ...ag,
      state: "working",
      currentTask: (ROLE_TASKS[ag.role] || ROLE_TASKS.custom_agent)[i % (ROLE_TASKS[ag.role]?.length || 4)],
      taskProgress: 0,
      targetX: ag.workDeskX,
      targetY: ag.workDeskY + 30,
      stateTimer: 180 + Math.random() * 120,
      speechBubble: null,
      speechTimer: 0,
    })));
    setFloatingTasks(prev => [...prev, {
      id: `task_${Date.now()}`,
      text: input.length > 32 ? input.slice(0, 32) + "…" : input,
      x: 600,
      y: 340,
      opacity: 1,
      color: "#00E5FF",
    }]);
    setTimeout(() => setIsProcessing(false), 8000);
  }, []);

  useEffect(() => {
    const tick = (time: number) => {
      const dt = Math.min((time - lastTime.current) / 16, 3);
      lastTime.current = time;

      setAgents(prev => prev.map(ag => {
        let { x, y, targetX, targetY, state, stateTimer, direction, taskProgress, speechBubble, speechTimer } = ag;
        stateTimer -= dt;
        if (speechTimer > 0) speechTimer -= dt;
        else speechBubble = null;

        const dx = targetX - x;
        const dy = targetY - y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const speed = state === "walking" ? 1.5 : 0.8;
        if (dist > 2) {
          x += (dx / dist) * speed * dt;
          y += (dy / dist) * speed * dt;
          direction = dx > 0 ? "right" : "left";
        }

        if (state === "working") taskProgress = Math.min(1, taskProgress + 0.002 * dt);

        if (stateTimer <= 0) {
          if (state === "working" && taskProgress >= 1) {
            const nextState: AgentState = Math.random() < 0.3 ? "walking" : "idle";
            const speech = (IDLE_SPEECHES[ag.role] || IDLE_SPEECHES.custom_agent)[Math.floor(Math.random() * 4)];
            if (nextState === "walking") {
              // walk to break room or lobby
              targetX = 650 + Math.random() * 450;
              targetY = 480 + Math.random() * 100;
            }
            return { ...ag, x, y, state: nextState, stateTimer: 120 + Math.random() * 200, targetX, targetY, direction, taskProgress: 0, speechBubble: speech, speechTimer: 80 };
          } else if (state === "idle") {
            const roll = Math.random();
            if (roll < 0.2) {
              return { ...ag, x, y, state: "sleeping", stateTimer: 150 + Math.random() * 200, direction, taskProgress: 0, speechBubble: null, speechTimer: 0 };
            } else if (roll < 0.5) {
              const room = ROOMS[Math.floor(Math.random() * ROOMS.length)];
              targetX = room.x + 20 + Math.random() * (room.w - 40);
              targetY = room.y + 20 + Math.random() * (room.h - 40);
              return { ...ag, x, y, state: "walking", stateTimer: 80 + Math.random() * 120, targetX, targetY, direction, taskProgress: 0, speechBubble: null, speechTimer: 0 };
            } else if (roll < 0.65) {
              const speech = (IDLE_SPEECHES[ag.role] || IDLE_SPEECHES.custom_agent)[Math.floor(Math.random() * 4)];
              return { ...ag, x, y, state: "idle", stateTimer: 60 + Math.random() * 100, targetX, targetY, direction, taskProgress: 0, speechBubble: speech, speechTimer: 70 };
            }
            return { ...ag, x, y, state: "idle", stateTimer: 80 + Math.random() * 180, direction, taskProgress: 0, speechBubble, speechTimer };
          } else if (state === "sleeping") {
            return { ...ag, x, y, state: "idle", stateTimer: 80 + Math.random() * 120, direction, taskProgress: 0, speechBubble: "Back to it! ✨", speechTimer: 60 };
          } else if (state === "walking") {
            return { ...ag, x, y, state: "idle", stateTimer: 60 + Math.random() * 200, direction, taskProgress: 0, speechBubble: null, speechTimer: 0 };
          }
        }

        return { ...ag, x, y, direction, stateTimer, taskProgress, speechBubble, speechTimer };
      }));

      setFloatingTasks(prev =>
        prev.map(ft => ({ ...ft, y: ft.y - 0.35, opacity: ft.opacity - 0.003 }))
          .filter(ft => ft.opacity > 0)
      );

      animFrame.current = requestAnimationFrame(tick);
    };
    animFrame.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animFrame.current);
  }, []);

  const selectedAgentData = agents.find(a => a.id === selectedAgent);

  // ─── Empty State ─────────────────────────────────────────────────────────────
  if (!activeWorkflow || agents.length === 0) {
    return (
      <div style={{
        width: "100%", height: "100vh", background: "#ffffff",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: "'JetBrains Mono', monospace",
      }}>
        <div style={{ textAlign: "center", color: "rgba(255,255,255,0.3)" }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🏢</div>
          <div style={{ fontSize: 14, letterSpacing: "0.15em", textTransform: "uppercase", color: "rgba(0,0,0,0.4)" }}>Office awaiting agents</div>
          <div style={{ fontSize: 11, marginTop: 8, color: "rgba(0,0,0,0.2)" }}>Deploy a workflow to activate the office</div>
        </div>
      </div>
    );
  }

  // ─── Full Screen Office ───────────────────────────────────────────────────────
  return (
    <div style={{
      width: "100%",
      height: "100vh",
      background: "#ffffff",
      position: "relative",
      overflow: "hidden",
      display: "flex",
      flexDirection: "column",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&display=swap');

        .ao-fullscreen {
          font-family: 'JetBrains Mono', monospace;
        }

        .ao-canvas-wrap {
          position: relative;
          flex: 1;
          overflow: hidden;
          background:
            radial-gradient(ellipse 50% 35% at 15% 10%, rgba(0,229,255,0.04) 0%, transparent 65%),
            radial-gradient(ellipse 45% 40% at 85% 85%, rgba(139,92,246,0.04) 0%, transparent 65%),
            #ffffff;
        }

        .ao-topbar {
          height: 44px;
          background: rgba(0,0,0,0.03);
          border-bottom: 1px solid rgba(0,0,0,0.07);
          display: flex;
          align-items: center;
          padding: 0 20px;
          gap: 16px;
          flex-shrink: 0;
          z-index: 10;
        }

        .ao-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 3px 10px;
          border-radius: 999px;
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          font-family: 'JetBrains Mono', monospace;
        }

        .ao-send-btn {
          height: 32px;
          padding: 0 16px;
          background: rgba(0,229,255,0.12);
          color: #00E5FF;
          font-size: 11px;
          font-weight: 600;
          border-radius: 999px;
          border: 1px solid rgba(0,229,255,0.25);
          cursor: pointer;
          transition: all 0.2s;
          font-family: 'JetBrains Mono', monospace;
          letter-spacing: 0.05em;
        }

        .ao-send-btn:hover {
          background: rgba(0,229,255,0.2);
          border-color: rgba(0,229,255,0.4);
        }

        .ao-side-panel {
          width: 270px;
          flex-shrink: 0;
          background: rgba(0,0,0,0.02);
          border-left: 1px solid rgba(0,0,0,0.07);
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .ao-legend {
          position: absolute;
          bottom: 14px;
          left: 20px;
          display: flex;
          align-items: center;
          gap: 18px;
          z-index: 5;
        }

        .ao-task-input {
          position: absolute;
          top: 0; left: 0; right: 0;
          background: rgba(255,255,255,0.97);
          border-bottom: 1px solid rgba(0,229,255,0.2);
          padding: 10px 20px;
          display: flex;
          gap: 10px;
          align-items: center;
          z-index: 20;
        }

        .ao-input-field {
          flex: 1;
          height: 36px;
          padding: 0 14px;
          background: rgba(0,0,0,0.03);
          border: 1px solid rgba(0,229,255,0.3);
          border-radius: 999px;
          color: rgba(0,0,0,0.8);
          font-size: 12px;
          font-family: 'JetBrains Mono', monospace;
          outline: none;
        }
        .ao-input-field::placeholder { color: rgba(0,0,0,0.25); }
        .ao-input-field:focus { border-color: rgba(0,229,255,0.5); }

        .ao-close-btn {
          width: 28px; height: 28px;
          background: none;
          border: none;
          color: rgba(0,0,0,0.3);
          cursor: pointer;
          font-size: 13px;
          display: flex; align-items: center; justify-content: center;
          border-radius: 50%;
          transition: all 0.15s;
        }
        .ao-close-btn:hover { background: rgba(0,0,0,0.05); color: rgba(0,0,0,0.7); }
      `}</style>

      <div className="ao-fullscreen" style={{ display: "flex", flexDirection: "column", height: "100%", width: "100%" }}>

        {/* ── Slim Top Bar ─────────────────────────────────────────────────── */}
        <div className="ao-topbar">
          {/* Live dot */}
          <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
            <span className="relative flex" style={{ width: 8, height: 8 }}>
              <span style={{
                position: "absolute", width: "100%", height: "100%",
                borderRadius: "50%", background: "#00E5FF", opacity: 0.6,
                animation: "ping 1.5s cubic-bezier(0,0,0.2,1) infinite",
              }} />
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#00E5FF", display: "block" }} />
            </span>
            <span style={{ fontSize: 10, color: "rgba(0,229,255,0.8)", letterSpacing: "0.15em", textTransform: "uppercase" }}>
              Live Office
            </span>
          </div>

          <div style={{ width: 1, height: 18, background: "rgba(0,0,0,0.1)" }} />
          <span style={{ fontSize: 10, color: "rgba(0,0,0,0.4)", letterSpacing: "0.08em" }}>
            {agents.length} agents active
          </span>

          {isProcessing && (
            <div className="ao-pill" style={{ background: "rgba(0,229,255,0.07)", color: "#00E5FF", border: "1px solid rgba(0,229,255,0.2)" }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#00E5FF", animation: "ping 1s infinite" }} />
              Processing
            </div>
          )}

          <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
            <button className="ao-send-btn" onClick={() => setShowInput(v => !v)}>
              Send Task →
            </button>
          </div>
        </div>

        {/* ── Main Area ────────────────────────────────────────────────────── */}
        <div style={{ flex: 1, display: "flex", overflow: "hidden", position: "relative" }}>

          {/* ── Office Canvas ──────────────────────────────────────────────── */}
          <div className="ao-canvas-wrap" style={{ flex: 1, position: "relative" }}>

            {/* Task input overlay */}
            <AnimatePresence>
              {showInput && (
                <motion.div
                  className="ao-task-input"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.18 }}
                >
                  <input
                    className="ao-input-field"
                    type="text"
                    value={inputText}
                    onChange={e => setInputText(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === "Enter" && inputText.trim()) {
                        triggerWorkflow(inputText.trim());
                        setInputText(""); setShowInput(false);
                      }
                      if (e.key === "Escape") setShowInput(false);
                    }}
                    placeholder="Type a task… e.g. 'Process monthly payroll'"
                    autoFocus
                  />
                  <button className="ao-send-btn" onClick={() => {
                    if (inputText.trim()) { triggerWorkflow(inputText.trim()); setInputText(""); setShowInput(false); }
                  }}>Send</button>
                  <button className="ao-close-btn" onClick={() => setShowInput(false)}>✕</button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* SVG Office */}
            <svg
              width="100%"
              height="100%"
              viewBox="0 0 1200 680"
              preserveAspectRatio="xMidYMid meet"
              style={{ display: "block" }}
            >
              <defs>
                <pattern id="ao-grid" width={32} height={32} patternUnits="userSpaceOnUse">
                  <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(0,0,0,0.045)" strokeWidth={0.5} />
                </pattern>
                <pattern id="ao-grid-major" width={160} height={160} patternUnits="userSpaceOnUse">
                  <path d="M 160 0 L 0 0 0 160" fill="none" stroke="rgba(0,0,0,0.07)" strokeWidth={0.8} />
                </pattern>
                <filter id="ao-task-shadow" x="-30%" y="-30%" width="160%" height="160%">
                  <feDropShadow dx="0" dy="4" stdDeviation="10" floodColor="#00E5FF" floodOpacity="0.4" />
                </filter>
                <style>{`@keyframes ping { 75%, 100% { transform: scale(2); opacity: 0; } }`}</style>
              </defs>

              {/* Floor grid */}
              <rect width={1200} height={680} fill="url(#ao-grid)" />
              <rect width={1200} height={680} fill="url(#ao-grid-major)" />

              {/* Corridors */}
              <Corridors />

              {/* Rooms */}
              {ROOMS.map(room => (
                <g key={room.id}>
                  {/* Glow outer */}
                  <rect x={room.x - 2} y={room.y - 2} width={room.w + 4} height={room.h + 4} rx={19}
                    fill="none" stroke={room.border} strokeWidth={1.5} opacity={0.12}
                    style={{ filter: "blur(6px)" }} />
                  {/* Room fill */}
                  <rect x={room.x} y={room.y} width={room.w} height={room.h} rx={14}
                    fill={room.color} stroke={room.border} strokeWidth={0.9} />
                  {/* Room label */}
                  <text x={room.x + 12} y={room.y + 14} fontSize={7.5} fontWeight={700}
                    fill={room.border} fontFamily="'JetBrains Mono', monospace"
                    style={{ letterSpacing: "0.14em" }}>
                    {room.label.toUpperCase()}
                  </text>
                  {/* Door notch at bottom */}
                  <rect x={room.x + room.w / 2 - 8} y={room.y + room.h - 1} width={16} height={3.5} rx={1.5}
                    fill={room.border} opacity={0.45} />
                </g>
              ))}

              {/* Realistic furniture layer */}
              <OfficeFurniture />

              {/* Desks with agents */}
              {DESK_SPOTS.map((desk, i) => {
                const agent = agents[i];
                const isAtDesk = agent && Math.abs(agent.x - desk.x) < 25 && Math.abs(agent.y - (desk.y + 30)) < 25;
                return (
                  <Desk key={i} x={desk.x} y={desk.y}
                    color={agent?.color || "#CBD5E1"}
                    hasAgent={isAtDesk && agent?.state === "working"}
                    taskProgress={isAtDesk ? agent?.taskProgress : undefined}
                  />
                );
              })}

              {/* Floating task notifications */}
              {floatingTasks.map(ft => (
                <g key={ft.id} opacity={ft.opacity}>
                  <rect x={ft.x - 120} y={ft.y - 15} width={240} height={28} rx={14}
                    fill="rgba(255,255,255,0.97)" stroke={ft.color} strokeWidth={0.8}
                    filter="url(#ao-task-shadow)" />
                  <text x={ft.x} y={ft.y + 3} textAnchor="middle" fontSize={10}
                    fill={ft.color} fontWeight={600}
                    fontFamily="'JetBrains Mono', monospace" letterSpacing="0.03em">
                    {ft.text}
                  </text>
                </g>
              ))}

              {/* Agents */}
              {agents.map(agent => (
                <g key={agent.id}>
                  <text
                    x={agent.x} y={agent.y - 36}
                    textAnchor="middle" fontSize={7.5} fontWeight={700}
                    fill={agent.color} fontFamily="'JetBrains Mono', monospace"
                    letterSpacing="0.13em"
                    style={{ pointerEvents: "none", textTransform: "uppercase" }}
                  >
                    {agent.name}
                  </text>
                  {agent.speechBubble && (
                    <SpeechBubble text={agent.speechBubble} x={agent.x} y={agent.y - 38} color={agent.color} />
                  )}
                  <AgentCharacter
                    agent={agent}
                    scale={1.1}
                    onClick={() => setSelectedAgent(agent.id === selectedAgent ? null : agent.id)}
                  />
                  {selectedAgent === agent.id && (
                    <motion.circle
                      cx={agent.x} cy={agent.y + 20} r={28}
                      fill="none" stroke={agent.color} strokeWidth={1.5}
                      strokeDasharray="5 4" opacity={0.7}
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
                    />
                  )}
                </g>
              ))}
            </svg>

            {/* Status legend */}
            <div className="ao-legend">
              {[
                { color: "#00E5FF", label: "Working" },
                { color: "#10B981", label: "Idle" },
                { color: "#94A3B8", label: "Sleeping" },
                { color: "#F59E0B", label: "Walking" },
              ].map(s => (
                <div key={s.label} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <div style={{ width: 6, height: 6, borderRadius: "50%", background: s.color }} />
                  <span style={{ fontSize: 9, color: "rgba(0,0,0,0.35)", letterSpacing: "0.08em", fontFamily: "'JetBrains Mono', monospace" }}>
                    {s.label}
                  </span>
                </div>
              ))}
              <span style={{ marginLeft: 8, fontSize: 9, color: "rgba(0,0,0,0.2)", fontFamily: "'JetBrains Mono', monospace" }}>
                click agent to inspect
              </span>
            </div>
          </div>

          {/* ── Agent Side Panel ─────────────────────────────────────────────── */}
          <AnimatePresence>
            {selectedAgentData && (
              <motion.div
                className="ao-side-panel"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 30 }}
                transition={{ duration: 0.22 }}
              >
                {/* Panel Header */}
                <div style={{ padding: "20px 20px 16px", borderBottom: "1px solid rgba(0,0,0,0.07)" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                      <div style={{
                        width: 10, height: 10, borderRadius: "50%",
                        background: selectedAgentData.color,
                        boxShadow: `0 0 12px ${selectedAgentData.glowColor}`,
                      }} />
                      <span style={{
                        fontSize: 11, fontWeight: 700, letterSpacing: "0.15em", textTransform: "uppercase",
                        color: selectedAgentData.color, fontFamily: "'JetBrains Mono', monospace",
                      }}>{selectedAgentData.name}</span>
                    </div>
                    <button className="ao-close-btn" onClick={() => setSelectedAgent(null)}>✕</button>
                  </div>
                  <p style={{ fontSize: 9, fontWeight: 600, letterSpacing: "0.1em", color: "rgba(0,0,0,0.3)", textTransform: "uppercase", fontFamily: "'JetBrains Mono', monospace" }}>
                    {selectedAgentData.role.replace("_", " ")}
                  </p>
                  <div style={{ marginTop: 12 }}>
                    <div className="ao-pill" style={{
                      background: selectedAgentData.state === "working" ? "rgba(0,229,255,0.07)"
                        : selectedAgentData.state === "sleeping" ? "rgba(148,163,184,0.07)"
                        : selectedAgentData.state === "walking" ? "rgba(245,158,11,0.07)"
                        : "rgba(16,185,129,0.07)",
                      color: selectedAgentData.state === "working" ? "#00E5FF"
                        : selectedAgentData.state === "sleeping" ? "#94A3B8"
                        : selectedAgentData.state === "walking" ? "#F59E0B"
                        : "#10B981",
                      border: `1px solid currentColor`,
                      opacity: 0.9,
                    }}>
                      <span style={{
                        width: 5, height: 5, borderRadius: "50%",
                        background: "currentColor", display: "inline-block",
                      }} />
                      {selectedAgentData.state}
                    </div>
                  </div>
                </div>

                <div style={{ padding: "16px 20px", flex: 1, display: "flex", flexDirection: "column", gap: 18, overflowY: "auto" }}>
                  {/* Current task */}
                  <div>
                    <p style={{ fontSize: 8, fontWeight: 700, letterSpacing: "0.15em", color: "rgba(0,0,0,0.3)", textTransform: "uppercase", fontFamily: "'JetBrains Mono', monospace", marginBottom: 6 }}>
                      Current Task
                    </p>
                    <p style={{ fontSize: 11, color: "rgba(0,0,0,0.6)", lineHeight: 1.55, fontFamily: "'JetBrains Mono', monospace" }}>
                      {selectedAgentData.currentTask}
                    </p>
                  </div>

                  {/* Progress */}
                  {selectedAgentData.state === "working" && (
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                        <p style={{ fontSize: 8, fontWeight: 700, letterSpacing: "0.15em", color: "rgba(0,0,0,0.3)", textTransform: "uppercase", fontFamily: "'JetBrains Mono', monospace" }}>Progress</p>
                        <span style={{ fontSize: 9, fontWeight: 700, color: selectedAgentData.color, fontFamily: "'JetBrains Mono', monospace" }}>
                          {Math.round(selectedAgentData.taskProgress * 100)}%
                        </span>
                      </div>
                      <div style={{ height: 3, background: "rgba(0,0,0,0.08)", borderRadius: 999, overflow: "hidden" }}>
                        <motion.div
                          style={{ height: "100%", borderRadius: 999, background: selectedAgentData.color }}
                          initial={{ width: 0 }}
                          animate={{ width: `${selectedAgentData.taskProgress * 100}%` }}
                          transition={{ duration: 0.3 }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Capabilities */}
                  <div>
                    <p style={{ fontSize: 8, fontWeight: 700, letterSpacing: "0.15em", color: "rgba(0,0,0,0.3)", textTransform: "uppercase", fontFamily: "'JetBrains Mono', monospace", marginBottom: 10 }}>
                      Capabilities
                    </p>
                    <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                      {(ROLE_TASKS[selectedAgentData.role] || ROLE_TASKS.custom_agent).map((task, i) => (
                        <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
                          <div style={{
                            width: 4, height: 4, borderRadius: "50%",
                            background: selectedAgentData.color, marginTop: 4, flexShrink: 0,
                          }} />
                          <span style={{ fontSize: 10, color: "rgba(0,0,0,0.45)", fontFamily: "'JetBrains Mono', monospace", lineHeight: 1.4 }}>
                            {task.replace("…", "")}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    className="ao-send-btn"
                    style={{ marginTop: "auto", width: "100%", height: 38, fontSize: 11 }}
                    onClick={() => {
                      const tasks = ROLE_TASKS[selectedAgentData.role] || ROLE_TASKS.custom_agent;
                      const task = tasks[Math.floor(Math.random() * tasks.length)];
                      triggerWorkflow(`${selectedAgentData.name}: ${task}`);
                      setSelectedAgent(null);
                    }}
                  >
                    Assign Task →
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default AgentOfficeView;