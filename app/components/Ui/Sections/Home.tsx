"use client";

import React from "react";
import { MoveRight } from "lucide-react";

/**
 * Enhanced Home section focusing on "100% AI Workforce" theme.
 */
const Home: React.FC = () => {
  return (
    <div className="relative min-h-full rounded-none overflow-hidden bg-white">
      {/* Background gradients for premium feel */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] right-[-5%] w-[800px] h-[800px] rounded-full bg-[radial-gradient(circle,rgba(0,229,255,0.03)_0%,transparent_70%)] blur-3xl opacity-50" />
        <div className="absolute bottom-[-10%] left-[-5%] w-[600px] h-[600px] rounded-full bg-[radial-gradient(circle,rgba(139,92,246,0.03)_0%,transparent_70%)] blur-3xl opacity-50" />
      </div>

      <div className="relative z-10 p-10 md:p-14">
        <div className="flex flex-col gap-32 animate-in fade-in duration-1000 slide-in-from-bottom-4">
          
          <section className="max-w-5xl flex flex-col gap-14">
            <div className="flex flex-col gap-8">
              <div className="flex items-center gap-4">
                <div className="w-10 h-[1px] bg-[#1A237E]/20" />
                <span className="text-[11px] font-bold uppercase tracking-[0.4em] text-[#1A237E]/50 font-mono">
                  Your Distributed AI Workforce
                </span>
              </div>
              <h1 
                className="text-6xl md:text-[5.5rem] font-medium text-[#1A237E] tracking-tighter leading-[0.95]" 
                style={{ fontFamily: "'Georgia', serif" }}
              >
                Run your entire company.<br />
                <span 
                  className="italic"
                  style={{
                    background: "linear-gradient(90deg, #00E5FF, #8B5CF6)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent"
                  }}
                >
                  Staffed by AI.
                </span>
              </h1>
            </div>
            <p className="text-xl md:text-2xl text-[#1A237E]/70 leading-relaxed max-w-3xl font-light tracking-wide">
              Create an entire organization driven by specialized AI agents. From HR and Digital Marketing to TikTok automation and Executive Assistance, let your AI team handle 100% of the execution autonomously.
            </p>

            <div className="flex items-center gap-4 mt-4">
              <button className="h-12 px-8 bg-[#00E5FF] text-[#1A237E] font-bold text-sm tracking-wide rounded hover:bg-[#00E5FF]/90 transition-all shadow-[0_10px_30px_rgba(0,229,255,0.2)]">
                Deploy AI Department
              </button>
              <button className="h-12 px-8 bg-transparent text-[#1A237E] font-medium text-sm border border-[#1A237E]/10 rounded hover:bg-[#1A237E]/5 transition-all">
                View Active Agents
              </button>
            </div>
          </section>

          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-12 gap-y-24">
            <HomeDetail 
              num="01" 
              title="AI HR Manager" 
              desc="Automatically screens resumes, conducts interviews via voice/text, manages onboarding, and handles payroll without human intervention."
            />
            <HomeDetail 
              num="02" 
              title="Digital Marketing" 
              desc="Generates full-funnel campaigns, runs A/B tests, and schedules cross-platform content natively for high conversion."
            />
            <HomeDetail 
              num="03" 
              title="Executive PA" 
              desc="Tireless Personal Assistant. Schedules meetings, manages your inbox, books flights, and summarizes key documents instantly."
            />
            <HomeDetail 
              num="04" 
              title="TikTok Automation" 
              desc="Upload raw footage and let the agent cut, caption, and add effects optimized for short-form virality across social media."
            />
          </section>

          <section className="pt-24 border-t border-[#1A237E]/10 flex flex-col md:flex-row justify-between items-start md:items-end gap-10">
            <div className="flex flex-col gap-3">
              <span className="text-[11px] font-black uppercase tracking-[0.3em] text-[#1A237E]">
                AI Enterprise Platform
              </span>
              <span className="text-[10px] font-medium text-[#1A237E]/40 uppercase tracking-widest font-mono">
                System Status: All Agents Nominal
              </span>
            </div>
            
            <div className="flex items-center gap-4 text-[#1A237E]/50 group cursor-pointer hover:text-[#00E5FF] transition-colors">
              <span className="text-sm font-semibold tracking-wide">Enter Control Center</span>
              <MoveRight className="w-4 h-4 translate-x-0 group-hover:translate-x-2 transition-transform" />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

const HomeDetail = ({ num, title, desc }: { num: string; title: string; desc: string }) => (
  <div className="flex flex-col gap-8 group cursor-default">
    <div className="flex items-center justify-between border-b border-[#1A237E]/10 pb-5">
      <span className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#1A237E]/40 group-hover:text-[#00E5FF] transition-colors font-mono">
        {num} // Department
      </span>
      <div className="w-2 h-2 rounded-full bg-[#1A237E]/10 group-hover:bg-[#00E5FF] shadow-[0_0_15px_rgba(0,229,255,0)] group-hover:shadow-[0_0_15px_rgba(0,229,255,0.6)] transition-all duration-500" />
    </div>
    <div className="flex flex-col gap-4">
      <h3 className="text-2xl font-semibold tracking-tight text-[#1A237E] group-hover:translate-x-2 transition-transform duration-500">
        {title}
      </h3>
      <p className="text-[15px] text-[#1A237E]/60 leading-relaxed font-light">
        {desc}
      </p>
    </div>
    
    <div className="mt-4 flex items-center gap-2 opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-500">
      <span className="text-xs font-bold uppercase tracking-wider text-[#00E5FF]">Assign Task</span>
      <MoveRight className="w-3 h-3 text-[#00E5FF]" />
    </div>
  </div>
);

export default Home;