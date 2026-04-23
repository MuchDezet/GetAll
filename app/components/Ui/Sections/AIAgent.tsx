"use client";

import React, { useState } from "react";
import { useWorkflowStore } from "./WorkflowCanvas";
import { Plus, Bot, Search, ArrowRight, Activity, Users, Video, Briefcase } from "lucide-react";
import AgentOfficeView from "./AgentOfficeView";

type AgentStatus = "active" | "training" | "idle";

// Define a unified Agent interface that maps from WorkflowCanvas AgentConfig
interface Agent {
  id: string;
  name: string;
  role: string;
  status: AgentStatus;
  tasksCompleted: number;
  lastActive: string;
  model: string;
  description: string;
}

const getRoleIcon = (role: string) => {
  switch (role) {
    case "reksa": return <Users className="w-5 h-5" />;
    case "finan": return <Activity className="w-5 h-5" />;
    case "nexus": return <Briefcase className="w-5 h-5" />;
    case "azvyr": return <Users className="w-5 h-5" />;
    default: return <Briefcase className="w-5 h-5" />;
  }
};

const getStatusColor = (status: AgentStatus) => {
  switch (status) {
    case "active": return "text-[#00E5FF] bg-[#00E5FF]/10 border-[#00E5FF]/20";
    case "training": return "text-[#8B5CF6] bg-[#8B5CF6]/10 border-[#8B5CF6]/20";
    case "idle": return "text-[#1A237E]/50 bg-[#1A237E]/5 border-[#1A237E]/10";
  }
};

interface AIAgentProps {
  onEditAgent?: (id: string, name: string) => void;
}

const AIAgent: React.FC<AIAgentProps> = ({ onEditAgent }) => {
  const { activeWorkflow } = useWorkflowStore();
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"grid" | "office">("grid");

  const workflowAgents: Agent[] = React.useMemo(() => {
    if (!activeWorkflow) return [];
    return activeWorkflow.nodes.filter(n => n.category === "agent").map(n => {
      const llmNode = activeWorkflow.nodes.find(x => x.id === n.agentConfig?.llmId);
      return {
        id: n.id,
        name: n.agentConfig!.name,
        role: n.agentConfig!.role,
        status: "active" as AgentStatus,
        tasksCompleted: 0,
        lastActive: "Ready",
        model: llmNode?.llmConfig?.model || "Unassigned",
        description: n.agentConfig!.objective || "No objective defined"
      };
    });
  }, [activeWorkflow]);

  const filteredAgents = workflowAgents.filter(a => {
    const matchesSearch = a.name.toLowerCase().includes(search.toLowerCase());
    const matchesTab = activeTab === "all" || a.role === activeTab;
    return matchesSearch && matchesTab;
  });

  // Jika view mode office dan ada workflow aktif, tampilkan AgentOfficeView
  if (viewMode === "office" && activeWorkflow) {
    return <AgentOfficeView />;
  }

  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* Header */}
      <div className="px-10 py-12 border-b border-[#1A237E]/10 relative overflow-hidden">
          
        {/* Glow Effects */}
        <div className="absolute top-[-50%] right-[-10%] w-[500px] h-[500px] rounded-full bg-[radial-gradient(circle,rgba(0,229,255,0.03)_0%,transparent_70%)] blur-3xl pointer-events-none" />

        <div className="relative z-10 flex justify-between items-end mb-8">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3 mb-2">
              <span className="w-8 h-[1px] bg-[#1A237E]/20" />
              <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-[#1A237E]/50 font-mono">
                System Registry
              </span>
            </div>
            <h1 className="text-4xl font-medium tracking-tight text-[#1A237E]" style={{ fontFamily: "'Georgia', serif" }}>
              Your AI Workforce
            </h1>
            <p className="text-[#1A237E]/60 text-sm font-light max-w-md leading-relaxed mt-1">
              Build, oversee, and configure your specialized AI agents. Let them operate autonomously as your company divisions.
            </p>
          </div>
          <button 
            onClick={() => onEditAgent?.("new", "New Agent Workflow")}
            className="h-11 px-8 bg-[#1A237E] text-white font-bold text-[13px] tracking-wide rounded-md hover:bg-[#1A237E]/90 transition-all shadow-[0_10px_20px_rgba(26,35,126,0.15)] flex items-center gap-2 group"
          >
            <Plus className="w-4 h-4 text-[#00E5FF] group-hover:rotate-90 transition-transform" />
            Recruit New Agent
          </button>
        </div>

        {/* Filters */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-1 bg-[#1A237E]/[0.03] p-1 rounded-lg border border-[#1A237E]/5">
            {["all", ...Array.from(new Set(workflowAgents.map(a => a.role)))].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-5 py-2.5 text-[11px] font-bold uppercase tracking-wider rounded-md transition-all ${
                  activeTab === tab 
                    ? "bg-white text-[#1A237E] shadow-sm border border-[#1A237E]/5" 
                    : "text-[#1A237E]/50 hover:text-[#1A237E] border border-transparent"
                }`}
              >
                {tab === "all" ? "All Departments" : tab}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            {activeWorkflow && workflowAgents.length > 0 && (
              <button
                onClick={() => setViewMode(viewMode === "grid" ? "office" : "grid")}
                className="h-11 px-5 bg-white border border-[#1A237E]/20 text-[#1A237E] font-bold text-[13px] tracking-wide rounded-md hover:bg-[#F8FAFC] hover:border-[#1A237E]/30 transition-all flex items-center gap-2 shadow-sm"
              >
                {viewMode === "grid" ? " View Office" : " View Grid"}
              </button>
            )}
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#1A237E]/40" />
              <input
                type="text"
                placeholder="Search agents..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-72 h-11 pl-10 pr-4 bg-[#F8FAFC] border border-[#1A237E]/10 rounded-lg text-sm text-[#1A237E] placeholder-[#1A237E]/40 focus:outline-none focus:border-[#00E5FF] focus:ring-1 focus:ring-[#00E5FF] focus:bg-white transition-all font-light"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="flex-1 p-10 bg-[#F8FAFC]">
        {workflowAgents.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-20 px-4">
             <div className="w-16 h-16 bg-[#1A237E]/5 border border-[#1A237E]/10 rounded-2xl flex items-center justify-center mb-6">
                <Bot className="w-8 h-8 text-[#1A237E]/40" />
             </div>
             <h3 className="text-xl font-semibold text-[#1A237E] mb-2">No AI Agents Working</h3>
             <p className="text-[#1A237E]/60 text-sm max-w-sm mb-6">Your workflow is currently empty. Recruit a new AI agent and map out their standard operating procedures in the canvas.</p>
             <button onClick={() => onEditAgent?.("new", "New Agent Workflow")} className="h-10 px-6 bg-white border border-[#1A237E]/10 text-[#1A237E] font-medium text-sm rounded hover:bg-[#F8FAFC] hover:border-[#1A237E]/20 transition-all">
               Open Workflow Canvas
             </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredAgents.map(agent => (
              <AgentCard 
                key={agent.id} 
                agent={agent} 
                onEdit={() => onEditAgent?.(agent.id, agent.name)} 
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const AgentCard = ({ agent, onEdit }: { agent: Agent, onEdit: () => void }) => {
  return (
    <div className="group bg-white border border-[#1A237E]/10 rounded-xl p-7 hover:shadow-[0_20px_40px_rgba(26,35,126,0.06)] hover:border-[#1A237E]/20 transition-all duration-300 flex flex-col gap-6 relative overflow-hidden">
      {/* Decorative gradient corner */}
      <div className="absolute -top-10 -right-10 w-32 h-32 bg-[radial-gradient(circle,rgba(0,229,255,0.06)_0%,transparent_70%)] rounded-full group-hover:scale-[2] transition-transform duration-700 pointer-events-none" />

      <div className="flex justify-between items-start relative z-10">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-xl bg-[#F8FAFC] border border-[#1A237E]/5 flex items-center justify-center text-[#1A237E]/70 group-hover:bg-[#1A237E] group-hover:text-[#00E5FF] transition-colors shadow-sm">
            {getRoleIcon(agent.role)}
          </div>
          <div className="flex flex-col gap-0.5">
            <h3 className="font-semibold text-[#1A237E] text-lg leading-tight">{agent.name}</h3>
            <div className="flex items-center gap-2 mt-1">
              <Bot className="w-3.5 h-3.5 text-[#1A237E]/40" />
              <span className="text-[11px] font-bold text-[#1A237E]/50 uppercase tracking-widest font-mono">{agent.model}</span>
            </div>
          </div>
        </div>
        
        <div className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest rounded-full border ${getStatusColor(agent.status)}`}>
          {agent.status}
        </div>
      </div>

      <p className="text-[15px] text-[#1A237E]/60 leading-relaxed font-light relative z-10 mt-2">
        {agent.description}
      </p>

      <div className="flex items-center justify-between pt-5 mt-auto border-t border-[#1A237E]/5 relative z-10">
        <div className="flex gap-8">
          <div className="flex flex-col gap-1">
            <span className="text-[9px] uppercase font-bold tracking-[0.2em] text-[#1A237E]/30">Tasks Done</span>
            <span className="text-sm font-semibold text-[#1A237E] tabular-nums">{agent.tasksCompleted}</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[9px] uppercase font-bold tracking-[0.2em] text-[#1A237E]/30">Last Active</span>
            <span className="text-sm font-semibold text-[#1A237E] tabular-nums">{agent.lastActive}</span>
          </div>
        </div>
        
        <button 
          onClick={onEdit}
          className="w-10 h-10 rounded-full border border-[#1A237E]/10 flex items-center justify-center text-[#1A237E]/40 hover:text-[#00E5FF] hover:border-[#00E5FF]/30 hover:bg-[#00E5FF]/5 transition-all outline-none"
        >
          <ArrowRight className="w-4 h-4 translate-x-0 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>
    </div>
  );
};

export default AIAgent;