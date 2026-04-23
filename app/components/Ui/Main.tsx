"use client";

import React, { useState, useRef } from "react";
import { motion, useAnimation } from "framer-motion";
import Sidebar from "./Sidebar";
import Home from "./Sections/Home";
import MyTask from "./Sections/MyTask";
import AIAgent from "./Sections/AIAgent";
import CustomerSupport from "./Sections/CustomerSupport";
import Meetings from "./Sections/Meetings";
import Conversations from "./Sections/Conversations";
import Integrations from "./Sections/Integrations";
import WorkflowCanvas from "./Sections/WorkflowCanvas";

const EASE = [0.76, 0, 0.24, 1] as const;
const DUR  = 0.52;

const Main: React.FC = () => {
  const [activeTab, setActiveTab] = useState("home");

  const agentRef = useRef<{ id: string; name: string } | null>(null);
  const [wfMounted, setWfMounted] = useState(false);
  const [inWorkflow, setInWorkflow] = useState(false);

  const pageCtrl     = useAnimation();
  const workflowCtrl = useAnimation();

  const openWorkflow = (id: string, name: string) => {
    agentRef.current = { id, name };
    setInWorkflow(true);   // hide sidebar instantly via display:none
    setWfMounted(true);

    requestAnimationFrame(() => {
      pageCtrl.start({ x: "-6%", opacity: 0, transition: { duration: DUR, ease: EASE } });
      workflowCtrl.start({ x: "0%", transition: { duration: DUR, ease: EASE } });
    });
  };

  const closeWorkflow = async () => {
    await Promise.all([
      pageCtrl.start({ x: "0%", opacity: 1, transition: { duration: DUR, ease: EASE } }),
      workflowCtrl.start({ x: "100%", transition: { duration: DUR, ease: EASE } }),
    ]);
    agentRef.current = null;
    setWfMounted(false);
    setInWorkflow(false);
  };

  const renderPageContent = () => {
    switch (activeTab) {
      case "home":          return <Home />;
      case "aiagent":       return <AIAgent onEditAgent={openWorkflow} />;
      case "mytask":        return <MyTask />;
      case "meetings":      return <Meetings />;
      case "conversations": return <Conversations />;
      case "integrations":  return <Integrations />;
      case "support":
        return (
          <CustomerSupport
            onNavigateToBuilder={() => {
              setActiveTab("aiagent");
              openWorkflow("new", "Support Workflow");
            }}
          />
        );
      default: return <Home />;
    }
  };

  return (
    <div data-lenis-prevent className="h-screen bg-[#F8FAFC] flex font-sans selection:bg-[#00E5FF]/20 selection:text-[#1A237E] overflow-hidden">

      {/* SIDEBAR — hidden instantly when inside workflow */}
      {!inWorkflow && (
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      )}

      {/* CONTENT LAYER */}
      <div className="relative flex-1 h-full overflow-hidden">

        {/* Page content */}
        <motion.main
          animate={pageCtrl}
          initial={{ x: "0%", opacity: 1 }}
          className="absolute inset-0 overflow-y-auto bg-[#F8FAFC]"
        >
          <div className="w-full min-h-full">
            {renderPageContent()}
          </div>
        </motion.main>

        {/* Workflow Canvas */}
        {wfMounted && (
          <motion.div
            animate={workflowCtrl}
            initial={{ x: "100%" }}
            className="absolute inset-0"
            style={{ zIndex: 20, willChange: "transform" }}
          >
            <WorkflowCanvas
              workflow={{
                name: agentRef.current!.name,
                nodeCount: agentRef.current!.id === "new" ? 0 : 5,
              }}
              onBack={closeWorkflow}
            />
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Main;