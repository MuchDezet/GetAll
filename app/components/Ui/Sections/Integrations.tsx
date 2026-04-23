// Integrations.tsx
"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { HiPlus, HiXMark } from "react-icons/hi2";
import { RiPlugLine } from "react-icons/ri";

interface Integration {
  id: string;
  name: string;
  category: string;
  description: string;
  connected: boolean;
  logo: string; // emoji placeholder
  docsUrl: string;
  status?: "syncing" | "error" | "ok";
}

const ALL_INTEGRATIONS: Integration[] = [
  {
    id: "int-slack",
    name: "Slack",
    category: "Communication",
    description: "Send meeting summaries, AI agent notifications, and conversation updates directly to Slack channels.",
    connected: true,
    logo: "💬",
    docsUrl: "#",
    status: "ok",
  },
  {
    id: "int-gcal",
    name: "Google Calendar",
    category: "Scheduling",
    description: "Automatically create and sync meetings scheduled through the platform with your Google Calendar.",
    connected: true,
    logo: "📅",
    docsUrl: "#",
    status: "syncing",
  },
  {
    id: "int-notion",
    name: "Notion",
    category: "Knowledge",
    description: "Export conversation logs, meeting notes, and AI summaries into Notion pages automatically.",
    connected: false,
    logo: "📝",
    docsUrl: "#",
  },
  {
    id: "int-zapier",
    name: "Zapier",
    category: "Automation",
    description: "Trigger Zaps from workflow events — new conversation, meeting ended, agent escalation, and more.",
    connected: false,
    logo: "⚡",
    docsUrl: "#",
  },
  {
    id: "int-hubspot",
    name: "HubSpot",
    category: "CRM",
    description: "Sync contacts and conversation history with HubSpot CRM. Track AI-handled interactions as activities.",
    connected: true,
    logo: "🟠",
    docsUrl: "#",
    status: "error",
  },
  {
    id: "int-zoom",
    name: "Zoom",
    category: "Video",
    description: "Auto-generate Zoom links for scheduled meetings and attach recordings to conversation threads.",
    connected: false,
    logo: "📹",
    docsUrl: "#",
  },
  {
    id: "int-gmail",
    name: "Gmail",
    category: "Communication",
    description: "Send AI-generated follow-up emails and conversation summaries through your Gmail account.",
    connected: false,
    logo: "✉️",
    docsUrl: "#",
  },
  {
    id: "int-linear",
    name: "Linear",
    category: "Project",
    description: "Create Linear issues from flagged support conversations or failed agent workflows automatically.",
    connected: false,
    logo: "▲",
    docsUrl: "#",
  },
];

const CATEGORIES = ["All", ...Array.from(new Set(ALL_INTEGRATIONS.map(i => i.category)))];

const statusConfig = {
  ok:      { label: "Connected",  dot: "bg-emerald-500", text: "text-emerald-600" },
  syncing: { label: "Syncing…",   dot: "bg-amber-400 animate-pulse", text: "text-amber-600" },
  error:   { label: "Auth error", dot: "bg-red-500",     text: "text-red-500" },
};

// ============================================================
// DETAIL MODAL
// ============================================================
const DetailModal = ({
  integration,
  onClose,
  onToggle,
}: {
  integration: Integration;
  onClose: () => void;
  onToggle: (id: string) => void;
}) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-[#1A237E]/25 backdrop-blur-[2px] p-4"
    onClick={onClose}
  >
    <motion.div
      initial={{ y: 60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 60, opacity: 0 }}
      transition={{ type: "spring", damping: 28, stiffness: 300 }}
      className="bg-white w-full max-w-md shadow-2xl"
      onClick={e => e.stopPropagation()}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-8 py-7 border-b border-[#1A237E]/[0.06]">
        <div className="flex items-center gap-4">
          <span className="text-2xl">{integration.logo}</span>
          <div className="flex flex-col gap-1">
            <span className="text-[8px] font-black uppercase tracking-[0.4em] text-[#1A237E]/25">{integration.category}</span>
            <h3 className="text-2xl font-medium tracking-tighter">{integration.name}</h3>
          </div>
        </div>
        <button onClick={onClose} className="w-8 h-8 flex items-center justify-center text-[#1A237E]/20 hover:text-[#1A237E] transition-colors">
          <HiXMark className="text-base" />
        </button>
      </div>

      {/* Body */}
      <div className="px-8 py-8 flex flex-col gap-7">
        <p className="text-sm text-[#1A237E]/50 font-light leading-relaxed">{integration.description}</p>

        {integration.connected && integration.status && (
          <div className="flex items-center gap-3 border border-[#1A237E]/[0.06] px-5 py-3.5 bg-white/40">
            <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${statusConfig[integration.status].dot}`} />
            <span className={`text-[9px] font-black uppercase tracking-[0.3em] ${statusConfig[integration.status].text}`}>
              {statusConfig[integration.status].label}
            </span>
          </div>
        )}

        {/* Fake config fields */}
        {integration.connected && (
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <label className="text-[8px] font-black uppercase tracking-[0.35em] text-[#1A237E]/25">Webhook / API Key</label>
              <div className="bg-[#1A237E]/[0.04] px-4 py-3 border border-[#1A237E]/[0.06] font-mono text-[10px] text-[#1A237E]/30 tracking-widest">
                ••••••••••••••••••••••••••••••••
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-[8px] font-black uppercase tracking-[0.35em] text-[#1A237E]/25">Sync frequency</label>
              <div className="bg-[#1A237E]/[0.04] px-4 py-3 border border-[#1A237E]/[0.06] text-[11px] text-[#1A237E]/40 font-medium">
                Every 15 minutes
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between px-8 py-6 border-t border-[#1A237E]/[0.06]">
        <button onClick={onClose} className="text-[9px] font-black uppercase tracking-[0.3em] text-[#1A237E]/25 hover:text-[#1A237E] transition-colors">
          Close
        </button>
        <button
          onClick={() => { onToggle(integration.id); onClose(); }}
          className={`px-10 py-4 text-[9px] font-black uppercase tracking-[0.3em] transition-all hover:opacity-70 active:scale-95 ${
            integration.connected
              ? "bg-[#1A237E]/[0.08] text-[#1A237E]/50"
              : "bg-[#1A237E] text-[white]"
          }`}
        >
          {integration.connected ? "Disconnect" : "Connect →"}
        </button>
      </div>
    </motion.div>
  </motion.div>
);

// ============================================================
// INTEGRATION CARD
// ============================================================
const IntegrationCard = ({
  integration,
  index,
  onClick,
}: {
  integration: Integration;
  index: number;
  onClick: () => void;
}) => {
  const cfg = integration.connected && integration.status ? statusConfig[integration.status] : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      onClick={onClick}
      className="group flex flex-col border border-[#1A237E]/[0.06] bg-white/20 hover:bg-white/50 hover:border-[#1A237E]/15 cursor-pointer transition-all duration-400 overflow-hidden"
    >
      <div className={`h-[1.5px] w-full transition-all duration-700 ${integration.connected ? "bg-[#1A237E]" : "bg-transparent group-hover:bg-[#1A237E]/10"}`} />

      <div className="p-7 flex flex-col gap-5">
        {/* Top row */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl leading-none">{integration.logo}</span>
            <div className="flex flex-col gap-0.5">
              <span className="text-[8px] font-black uppercase tracking-[0.4em] text-[#1A237E]/20">{integration.category}</span>
              <h3 className="text-[17px] font-medium tracking-tight text-[#1A237E] leading-none group-hover:translate-x-0.5 transition-transform duration-300">
                {integration.name}
              </h3>
            </div>
          </div>

          {/* Status badge */}
          {cfg ? (
            <div className="flex items-center gap-1.5">
              <div className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
              <span className={`text-[8px] font-black uppercase tracking-[0.3em] ${cfg.text}`}>{cfg.label}</span>
            </div>
          ) : (
            <span className="text-[8px] font-black uppercase tracking-[0.3em] text-[#1A237E]/15">Not connected</span>
          )}
        </div>

        {/* Description */}
        <p className="text-[12px] text-[#1A237E]/40 font-light leading-relaxed line-clamp-2">{integration.description}</p>

        {/* Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-[#1A237E]/[0.05]">
          <span className="text-[8px] font-black uppercase tracking-[0.35em] text-[#1A237E]/15 group-hover:text-[#1A237E]/30 transition-colors duration-300">
            {integration.connected ? "Manage →" : "Set up →"}
          </span>
          {integration.connected && (
            <div className="flex items-center gap-1.5">
              <div className="w-1 h-1 rounded-full bg-[#1A237E]/20" />
              <span className="text-[7px] font-mono text-[#1A237E]/15">Active</span>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

// ============================================================
// MAIN
// ============================================================
const Integrations: React.FC = () => {
  const [integrations, setIntegrations] = useState<Integration[]>(ALL_INTEGRATIONS);
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState<Integration | null>(null);

  const toggle = (id: string) => {
    setIntegrations(prev =>
      prev.map(i =>
        i.id === id
          ? { ...i, connected: !i.connected, status: !i.connected ? "ok" : undefined }
          : i
      )
    );
  };

  const visible = filter === "All" ? integrations : integrations.filter(i => i.category === filter);
  const connectedCount = integrations.filter(i => i.connected).length;

  return (
    <div
      className="relative min-h-screen overflow-hidden"
      style={{ background: "rgba(255,255,255,0.35)", backdropFilter: "blur(2px)" }}
    >
      <div className="relative z-10 p-8 md:p-10">
        <div className="flex flex-col gap-12 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-24">

          {/* Header */}
          <header className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <span className="w-12 h-[1px] bg-[#1A237E]/20" />
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-[#1A237E]/35 font-mono">
                Meetings · 0.03 · Integrations
              </span>
            </div>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
              <div>
                <h1 className="text-6xl font-medium tracking-tighter leading-none">
                  Integra<span className="italic text-[#1A237E]/15">tions</span>.
                </h1>
                <p className="text-sm text-[#1A237E]/35 font-light tracking-wide mt-3 max-w-sm leading-relaxed">
                  Connect your existing tools. Every integration updates your workflows automatically.
                </p>
              </div>

              {/* Stats */}
              <div className="flex items-center gap-6">
                {[
                  { label: "Available", value: integrations.length },
                  { label: "Connected", value: connectedCount },
                ].map((s, i) => (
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
          </header>

          {/* Category filter + connected section */}
          <div className="flex items-center justify-between border-y border-[#1A237E]/[0.05] py-4">
            <div className="flex items-center gap-1 flex-wrap">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  onClick={() => setFilter(cat)}
                  className={`px-4 py-2 text-[8px] font-black uppercase tracking-[0.35em] transition-all duration-200 ${
                    filter === cat
                      ? "bg-[#1A237E] text-[white]"
                      : "text-[#1A237E]/25 hover:text-[#1A237E]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <RiPlugLine className="text-[#1A237E]/15 text-sm" />
              <span className="text-[8px] font-black uppercase tracking-[0.35em] text-[#1A237E]/15 hidden md:block">
                {connectedCount} connected
              </span>
            </div>
          </div>

          {/* Connected section */}
          {filter === "All" && connectedCount > 0 && (
            <div className="flex flex-col gap-5">
              <div className="flex items-center gap-3">
                <span className="text-[9px] font-black uppercase tracking-[0.4em] text-[#1A237E]/25">Connected</span>
                <div className="flex-1 h-[1px] bg-[#1A237E]/[0.05]" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {integrations
                  .filter(i => i.connected)
                  .map((intg, idx) => (
                    <IntegrationCard
                      key={intg.id}
                      integration={intg}
                      index={idx}
                      onClick={() => setSelected(intg)}
                    />
                  ))}
              </div>
            </div>
          )}

          {/* Available section */}
          <div className="flex flex-col gap-5">
            {filter === "All" && (
              <div className="flex items-center gap-3">
                <span className="text-[9px] font-black uppercase tracking-[0.4em] text-[#1A237E]/25">Available</span>
                <div className="flex-1 h-[1px] bg-[#1A237E]/[0.05]" />
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {visible
                .filter(i => filter !== "All" || !i.connected)
                .map((intg, idx) => (
                  <IntegrationCard
                    key={intg.id}
                    integration={intg}
                    index={idx}
                    onClick={() => setSelected(intg)}
                  />
                ))}
            </div>
          </div>

          {/* Request new integration CTA */}
          <div className="flex items-center justify-center py-10 border border-dashed border-[#1A237E]/[0.08]">
            <div className="flex flex-col items-center gap-3">
              <p className="text-[9px] font-black uppercase tracking-[0.4em] text-[#1A237E]/15">Don't see your tool?</p>
              <button className="flex items-center gap-2 text-[9px] font-black uppercase tracking-[0.3em] text-[#1A237E]/25 hover:text-[#1A237E] underline underline-offset-4 transition-colors">
                <HiPlus className="text-xs" />
                Request an integration
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Modal */}
      {selected && (
        <DetailModal
          integration={selected}
          onClose={() => setSelected(null)}
          onToggle={toggle}
        />
      )}
    </div>
  );
};

export default Integrations;
