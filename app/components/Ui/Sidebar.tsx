import React, { useState, useEffect, useRef } from "react";
import { HiOutlineHome, HiOutlineUsers } from "react-icons/hi2";
import { RiLogoutBoxLine, RiHistoryLine, RiRobot2Line, RiListCheck3 } from "react-icons/ri";
import { MdOutlineSupportAgent } from "react-icons/md";
import { HiSparkles, HiChevronRight } from "react-icons/hi2";
import { useAuth } from "@/app/lib/auth/useAuth";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  hidden?: boolean;
}

const MEETINGS_SUBITEMS = [
  { id: "conversations", label: "Conversations", desc: "Threads & logs" },
  { id: "integrations",  label: "Integrations",  desc: "Tools & apps"  },
];

const NAV_ITEMS = [
  { id: "home",     icon: HiOutlineHome,         label: "Home"     },
  { id: "aiagent",  icon: RiRobot2Line,          label: "AI Agent" },
  { id: "mytask",   icon: RiListCheck3,          label: "My Task"  },
  { id: "meetings", icon: HiOutlineUsers,        label: "Meetings", hasChildren: true },
  { id: "support",  icon: MdOutlineSupportAgent, label: "Support"  },
  { id: "history",  icon: RiHistoryLine,         label: "History"  },
];

const COLLAPSED_W = 72;
const EXPANDED_W  = 240;

/* ══ Tooltip fixed-position (tidak terpotong overflow) ══ */
const NavTooltip = ({
  label,
  anchorRef,
  visible,
}: {
  label: string;
  anchorRef: React.RefObject<HTMLButtonElement | null>;
  visible: boolean;
}) => {
  const [pos, setPos] = useState({ top: 0, left: 0 });

  useEffect(() => {
    if (visible && anchorRef.current) {
      const r = anchorRef.current.getBoundingClientRect();
      setPos({ top: r.top + r.height / 2, left: r.right + 10 });
    }
  }, [visible, anchorRef]);

  if (!visible) return null;

  return (
    <div
      style={{
        position: "fixed",
        top: pos.top,
        left: pos.left,
        transform: "translateY(-50%)",
        zIndex: 9999,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          position: "absolute",
          right: "100%",
          top: "50%",
          transform: "translateY(-50%)",
          borderTop: "5px solid transparent",
          borderBottom: "5px solid transparent",
          borderRight: "5px solid #1A237E",
        }}
      />
      <div
        style={{
          background: "#1A237E",
          color: "#fff",
          fontSize: 12,
          fontWeight: 500,
          padding: "6px 12px",
          borderRadius: 8,
          whiteSpace: "nowrap",
          boxShadow: "0 4px 12px rgba(26,35,126,0.25)",
        }}
      >
        {label}
      </div>
    </div>
  );
};

/* ══ Single nav button dengan tooltip React-state ══ */
const NavButton = ({
  item,
  isHighlighted,
  expanded,
  meetingsOpen,
  isMeetings,
  onClick,
}: {
  item: typeof NAV_ITEMS[number];
  isHighlighted: boolean;
  expanded: boolean;
  meetingsOpen: boolean;
  isMeetings: boolean;
  onClick: () => void;
}) => {
  const [hovered, setHovered] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);
  const Icon = item.icon;

  return (
    <>
      <button
        ref={btnRef}
        onClick={onClick}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className="relative flex items-center gap-3 w-full rounded-xl transition-all duration-150"
        style={{
          padding: "10px 12px",
          background: isHighlighted
            ? "rgba(26,35,126,0.07)"
            : hovered
            ? "rgba(26,35,126,0.04)"
            : "transparent",
          justifyContent: expanded ? "flex-start" : "center",
        }}
      >
        {isHighlighted && (
          <div
            className="absolute left-0 top-1/2 -translate-y-1/2 rounded-full bg-[#1A237E]"
            style={{ width: 3, height: 20 }}
          />
        )}

        <Icon
          style={{
            fontSize: 18,
            flexShrink: 0,
            color: isHighlighted ? "#1A237E" : hovered ? "rgba(26,35,126,0.6)" : "rgba(26,35,126,0.3)",
            transition: "color 150ms",
          }}
        />

        <div
          className="flex items-center justify-between flex-1 overflow-hidden"
          style={{
            opacity: expanded ? 1 : 0,
            maxWidth: expanded ? 200 : 0,
            transition: "opacity 220ms ease 50ms, max-width 360ms cubic-bezier(0.4,0,0.2,1) 30ms",
            whiteSpace: "nowrap",
          }}
        >
          <span
            style={{
              fontSize: 13,
              fontWeight: isHighlighted ? 600 : 400,
              color: isHighlighted ? "#1A237E" : "rgba(26,35,126,0.5)",
              letterSpacing: "0.01em",
              transition: "color 150ms",
            }}
          >
            {item.label}
          </span>
          {isMeetings && (
            <HiChevronRight
              style={{
                fontSize: 13,
                color: "rgba(26,35,126,0.2)",
                transform: meetingsOpen ? "rotate(90deg)" : "rotate(0deg)",
                transition: "transform 320ms cubic-bezier(0.4,0,0.2,1)",
                flexShrink: 0,
                marginLeft: 4,
              }}
            />
          )}
        </div>
      </button>

      {/* Tooltip — hanya saat collapsed */}
      {!expanded && (
        <NavTooltip label={item.label} anchorRef={btnRef} visible={hovered} />
      )}
    </>
  );
};

/* ════════════════════════════════ SIDEBAR ════════════════════════════════ */
const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, hidden = false }) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const isUnderMeetings = MEETINGS_SUBITEMS.some((s) => s.id === activeTab);
  
  const expanded = isExpanded;
  const meetingsOpen = (activeTab === "meetings" || isUnderMeetings) && expanded;

  const [subReady, setSubReady] = useState(false);

  useEffect(() => {
    if (meetingsOpen) {
      const t = setTimeout(() => setSubReady(true), 160);
      return () => clearTimeout(t);
    }
    setSubReady(false);
  }, [meetingsOpen]);

  const handleNavClick = (item: typeof NAV_ITEMS[number]) => {
    if (item.hasChildren) {
      setActiveTab("meetings");
      if (!isExpanded) setIsExpanded(true);
    } else {
      setActiveTab(item.id);
    }
  };

  if (hidden) return null;

  return (
    <aside
      className="relative flex flex-col bg-white border-r border-[#1A237E]/[0.06] sticky top-0 h-screen z-[100] shrink-0"
      style={{
        width: expanded ? EXPANDED_W : COLLAPSED_W,
        transition: "width 380ms cubic-bezier(0.4,0,0.2,1)",
        overflow: "visible",
      }}
    >
      {/* ── Toggle Expand Button ── */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="absolute right-0 translate-x-1/2 top-9 w-[26px] h-[26px] flex items-center justify-center bg-white border border-[#1A237E]/[0.12] rounded-full z-[101] shadow-md cursor-pointer hover:bg-gray-50 transition-all duration-200"
      >
        <HiChevronRight
          style={{
            fontSize: 14,
            color: "#1A237E",
            transform: expanded ? "rotate(180deg)" : "rotate(0deg)",
            transition: "transform 300ms ease",
          }}
        />
      </button>

      {/* ══ LOGO ══ */}
      <div
        className="flex items-center shrink-0 overflow-hidden"
        style={{
          padding: expanded ? "16px 16px 12px" : "16px 0 12px",
          justifyContent: expanded ? "flex-start" : "center",
          gap: expanded ? 10 : 0,
          transition: "padding 380ms cubic-bezier(0.4,0,0.2,1)",
        }}
      >
        <div
          className="shrink-0 flex items-center justify-center"
          style={{ width: 56, height: 56, minWidth: 56 }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/img/poin.png"
            alt="Logo"
            style={{ width: "100%", height: "100%", objectFit: "contain", display: "block", transform: "scale(1.15)" }}
          />
        </div>

        <div
          className="flex flex-col gap-0.5 overflow-hidden"
          style={{
            opacity: expanded ? 1 : 0,
            maxWidth: expanded ? 160 : 0,
            transform: expanded ? "translateX(0)" : "translateX(-8px)",
            transition: "opacity 240ms ease 60ms, max-width 360ms cubic-bezier(0.4,0,0.2,1), transform 300ms cubic-bezier(0.4,0,0.2,1) 60ms",
            whiteSpace: "nowrap",
          }}
        >
          <span className="text-[13px] font-semibold text-[#1A237E] tracking-tight leading-none">
            Workspace
          </span>
          <span className="text-[10px] text-[#1A237E]/30 font-medium tracking-wide leading-none">
            AI Platform
          </span>
        </div>
      </div>

      <div className="mx-4 h-px bg-[#1A237E]/[0.06] mb-3 shrink-0" />

      {/* ══ NAV — overflow visible agar tooltip tidak terpotong ══ */}
      <nav
        className="flex flex-col gap-0.5 px-2 flex-1 overflow-y-auto scrollbar-hide"
        style={{ overflowX: "visible" }}
      >
        {NAV_ITEMS.map((item) => {
          const isMeetings = !!item.hasChildren;
          const isActive = activeTab === item.id;
          const isHighlighted = isActive || (isMeetings && isUnderMeetings);

          return (
            <React.Fragment key={item.id}>
              {item.id === "support" && (
                <div className="mx-2 my-2 h-px bg-[#1A237E]/[0.05]" />
              )}

              <NavButton
                item={item}
                isHighlighted={isHighlighted}
                expanded={expanded}
                meetingsOpen={meetingsOpen}
                isMeetings={isMeetings}
                onClick={() => handleNavClick(item)}
              />

              {/* ── MEETINGS SUB-ITEMS ── */}
              {isMeetings && (
                <div
                  className="overflow-hidden"
                  style={{
                    maxHeight: meetingsOpen ? `${MEETINGS_SUBITEMS.length * 64}px` : 0,
                    opacity: meetingsOpen ? 1 : 0,
                    transition: "max-height 380ms cubic-bezier(0.4,0,0.2,1), opacity 260ms ease",
                  }}
                >
                  <div
                    className="flex flex-col gap-0.5 pt-1 pb-1 ml-5 pl-4"
                    style={{ borderLeft: "1.5px solid rgba(26,35,126,0.08)" }}
                  >
                    {MEETINGS_SUBITEMS.map((sub, i) => {
                      const isSubActive = activeTab === sub.id;
                      return (
                        <button
                          key={sub.id}
                          onClick={() => setActiveTab(sub.id)}
                          className="flex flex-col items-start w-full rounded-lg text-left"
                          style={{
                            padding: "9px 12px",
                            background: isSubActive ? "rgba(26,35,126,0.07)" : "transparent",
                            opacity: subReady ? 1 : 0,
                            transform: subReady ? "translateX(0)" : "translateX(-8px)",
                            transition: `opacity 260ms ease ${i * 55}ms, transform 300ms cubic-bezier(0.34,1.1,0.64,1) ${i * 55}ms, background 150ms`,
                          }}
                        >
                          <span
                            style={{
                              fontSize: 13,
                              fontWeight: isSubActive ? 600 : 400,
                              color: isSubActive ? "#1A237E" : "rgba(26,35,126,0.55)",
                              letterSpacing: "0.01em",
                              lineHeight: 1.3,
                              whiteSpace: "nowrap",
                            }}
                          >
                            {sub.label}
                          </span>
                          <span
                            style={{
                              fontSize: 11,
                              color: isSubActive ? "rgba(26,35,126,0.4)" : "rgba(26,35,126,0.25)",
                              lineHeight: 1.4,
                              marginTop: 1,
                              whiteSpace: "nowrap",
                            }}
                          >
                            {sub.desc}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </React.Fragment>
          );
        })}
      </nav>

      {/* ══ BOTTOM ══ */}
      <TrialInfo expanded={expanded} />
      <ProfileItem expanded={expanded} />
    </aside>
  );
};

/* ─────────────────────────────── TRIAL ─────────────────────────────── */
const TrialInfo = ({ expanded }: { expanded: boolean }) => {
  const [used, setUsed] = useState(0);
  const max = 10;

  useEffect(() => {
    const key = () => new Date().toISOString().slice(0, 10);
    const get = (): number => {
      try {
        if (localStorage.getItem("trial_support_date") !== key()) {
          localStorage.setItem("trial_support_date", key());
          localStorage.setItem("trial_support", "0");
          return 0;
        }
        return parseInt(localStorage.getItem("trial_support") || "0", 10);
      } catch { return 0; }
    };
    setUsed(get());
    const iv = setInterval(() => setUsed(get()), 60000);
    return () => clearInterval(iv);
  }, []);

  const pct = Math.min((used / max) * 100, 100);

  return (
    <div
      className="shrink-0 overflow-hidden"
      style={{
        maxHeight: expanded ? 56 : 0,
        opacity: expanded ? 1 : 0,
        transition: "max-height 360ms cubic-bezier(0.4,0,0.2,1), opacity 260ms ease",
        padding: expanded ? "0 16px 12px" : "0 16px 0",
      }}
    >
      <div className="flex items-center justify-between mb-2">
        <span style={{ fontSize: 11, color: "rgba(26,35,126,0.35)", fontWeight: 500 }}>
          Trial sessions
        </span>
        <span style={{ fontSize: 11, color: "rgba(26,35,126,0.35)", fontWeight: 500 }}>
          {max - used}/{max}
        </span>
      </div>
      <div style={{ height: 3, background: "rgba(26,35,126,0.08)", borderRadius: 99, overflow: "hidden" }}>
        <div
          style={{
            height: "100%",
            width: `${pct}%`,
            background: "#00E5FF",
            borderRadius: 99,
            transition: "width 500ms ease",
          }}
        />
      </div>
    </div>
  );
};

/* ─────────────────────────────── PROFILE ────────────────────────────── */
const ProfileItem = ({ expanded }: { expanded: boolean }) => {
  const [open, setOpen] = useState(false);
  const [tooltipVisible, setTooltipVisible] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);
  const { user, signOut, isAuthenticated } = useAuth();

  if (!isAuthenticated) return null;

  const name = user?.user_metadata?.full_name || user?.email?.split("@")[0] || "User";
  const email = user?.email || "";
  const initials = name.slice(0, 2).toUpperCase();
  const used = 0;
  const max = 30;
  const pct = Math.min((used / max) * 100, 100);

  const profile = {
    name,
    email,
    role: "AI Assistant User",
    location: "Indonesia",
    joined: new Date(user?.created_at || Date.now()).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
    }),
  };

  const handleSignOut = async () => {
    setOpen(false);
    if (window.confirm("Sign out?")) {
      try { await signOut(); } catch (e) { console.error(e); }
    }
  };

  return (
    <div className="relative shrink-0 px-3 pb-4">
      <div className="mx-1 mb-3 h-px bg-[#1A237E]/[0.06]" />

      {/* ── TRIGGER BUTTON ── */}
      <button
        ref={btnRef}
        onClick={() => setOpen((v) => !v)}
        onMouseEnter={() => { if (!expanded) setTooltipVisible(true); }}
        onMouseLeave={() => setTooltipVisible(false)}
        className={`flex items-center w-full rounded-xl transition-colors duration-150 ${expanded ? "hover:bg-[#1A237E]/[0.04]" : ""}`}
        style={{
          padding: expanded ? "8px 10px" : "10px 0",
          justifyContent: expanded ? "flex-start" : "center",
          gap: expanded ? 12 : 0,
        }}
      >
        {/* avatar */}
        <div
          className="relative shrink-0"
          style={{
            width: expanded ? 32 : 36,
            height: expanded ? 32 : 36,
            minWidth: expanded ? 32 : 36,
            transition: "width 300ms ease, height 300ms ease",
          }}
        >
          <div
            className="rounded-full bg-[#1A237E] flex items-center justify-center w-full h-full"
            style={{
              boxShadow: expanded ? "none" : "0 2px 8px rgba(26,35,126,0.25)",
            }}
          >
            <span style={{
              fontSize: expanded ? 11 : 13,
              fontWeight: 700,
              color: "white",
              letterSpacing: "0.05em",
              transition: "font-size 300ms ease",
            }}>
              {initials}
            </span>
          </div>
          <div
            style={{
              position: "absolute",
              bottom: expanded ? 0 : 1,
              right: expanded ? 0 : 1,
              width: expanded ? 8 : 10,
              height: expanded ? 8 : 10,
              borderRadius: "50%",
              background: "#00E5FF",
              border: `2px solid white`,
              transition: "width 300ms ease, height 300ms ease",
            }}
          />
        </div>

        {/* name + email — saat expanded */}
        <div
          className="flex flex-col gap-0.5 overflow-hidden text-left flex-1"
          style={{
            opacity: expanded ? 1 : 0,
            maxWidth: expanded ? 160 : 0,
            transition: "opacity 220ms ease 60ms, max-width 360ms cubic-bezier(0.4,0,0.2,1) 40ms",
            whiteSpace: "nowrap",
          }}
        >
          <span style={{ fontSize: 12, fontWeight: 600, color: "#1A237E", letterSpacing: "0.01em", lineHeight: 1.2 }}>
            {name}
          </span>
          <span style={{ fontSize: 10, color: "rgba(26,35,126,0.35)", lineHeight: 1.2 }}>
            {email}
          </span>
        </div>

        {/* chevron — saat expanded */}
        <div
          style={{
            opacity: expanded ? 1 : 0,
            transition: "opacity 200ms ease",
            flexShrink: 0,
          }}
        >
          <HiChevronRight
            style={{
              fontSize: 13,
              color: "rgba(26,35,126,0.25)",
              transform: open ? "rotate(90deg)" : "rotate(0deg)",
              transition: "transform 260ms ease",
            }}
          />
        </div>
      </button>

      {/* ── INLINE SIGN OUT — muncul di bawah profile saat expanded & open ── */}
      <div
        style={{
          maxHeight: expanded && open ? 52 : 0,
          opacity: expanded && open ? 1 : 0,
          overflow: "hidden",
          transition: "max-height 300ms cubic-bezier(0.4,0,0.2,1), opacity 220ms ease",
        }}
      >
        <button
          onClick={handleSignOut}
          className="flex items-center gap-2 w-full rounded-xl mt-1"
          style={{
            padding: "9px 10px",
            background: "transparent",
            transition: "background 150ms",
          }}
          onMouseEnter={e => (e.currentTarget.style.background = "rgba(239,68,68,0.07)")}
          onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
        >
          <RiLogoutBoxLine style={{ fontSize: 15, color: "rgba(239,68,68,0.6)", flexShrink: 0 }} />
          <span style={{ fontSize: 12, color: "rgba(239,68,68,0.7)", fontWeight: 500 }}>
            Sign out
          </span>
        </button>
      </div>

      {/* ── Tooltip nama saat collapsed ── */}
      <NavTooltip label={name} anchorRef={btnRef} visible={tooltipVisible && !expanded} />

      {/* ── Overlay untuk tutup popover saat klik di luar (collapsed only) ── */}
      {open && !expanded && (
        <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
      )}

      {/* ── POPOVER — hanya saat collapsed ── */}
      {!expanded && (
        <div
          className="absolute left-full bottom-4 ml-3 z-50"
          style={{
            width: 272,
            opacity: open ? 1 : 0,
            transform: open ? "translateX(0) scale(1)" : "translateX(-12px) scale(0.97)",
            pointerEvents: open ? "auto" : "none",
            transition: "opacity 220ms ease, transform 280ms cubic-bezier(0.34,1.2,0.64,1)",
            transformOrigin: "left bottom",
          }}
        >
          <div
            style={{
              background: "linear-gradient(160deg, #1A237E 0%, #0D1140 100%)",
              borderRadius: 20,
              overflow: "hidden",
              border: "1px solid rgba(255,255,255,0.08)",
              boxShadow: "0 24px 48px rgba(26,35,126,0.35), 0 8px 16px rgba(26,35,126,0.2)",
            }}
          >
            {/* accent */}
            <div style={{ height: 2, background: "linear-gradient(90deg,#00E5FF 0%,#6ee7b7 50%,transparent 100%)" }} />

            {/* HEADER */}
            <div style={{ padding: "20px 20px 16px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{ position: "relative", width: 48, height: 48, flexShrink: 0 }}>
                  <div
                    style={{
                      width: 48, height: 48, borderRadius: "50%",
                      background: "linear-gradient(135deg, #333 0%, #1A237E 100%)",
                      border: "1.5px solid rgba(255,255,255,0.12)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}
                  >
                    <span style={{ fontSize: 16, fontWeight: 700, color: "white" }}>{initials}</span>
                  </div>
                  <div
                    style={{
                      position: "absolute", bottom: 1, right: 1,
                      width: 10, height: 10, borderRadius: "50%",
                      background: "#00E5FF", border: "2px solid #0D1140",
                    }}
                  />
                </div>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <p style={{ fontSize: 13, fontWeight: 700, color: "#fff", letterSpacing: "0.03em", margin: 0, lineHeight: 1.3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {profile.name}
                  </p>
                  <p style={{ fontSize: 10, color: "rgba(255,255,255,0.35)", margin: "3px 0 0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {profile.email}
                  </p>
                  <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 5 }}>
                    <div style={{ width: 5, height: 5, borderRadius: "50%", background: "#00E5FF" }} />
                    <span style={{ fontSize: 9, color: "#00E5FF", letterSpacing: "0.1em", textTransform: "uppercase", fontWeight: 600 }}>
                      Active now
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* INFO */}
            <div style={{ padding: "14px 20px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px 8px" }}>
                {[
                  { label: "Role",     value: profile.role     },
                  { label: "Location", value: profile.location },
                  { label: "Joined",   value: profile.joined   },
                ].map(row => (
                  <div key={row.label} style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                    <span style={{ fontSize: 8, color: "rgba(255,255,255,0.2)", letterSpacing: "0.14em", textTransform: "uppercase", fontWeight: 700 }}>
                      {row.label}
                    </span>
                    <span style={{ fontSize: 11, color: "rgba(255,255,255,0.55)", fontWeight: 400, lineHeight: 1.3 }}>
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* FREE TRIAL */}
            <div style={{ padding: "14px 20px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <HiSparkles style={{ color: "#fbbf24", fontSize: 12 }} />
                  <span style={{ fontSize: 10, color: "rgba(255,255,255,0.5)", letterSpacing: "0.08em", textTransform: "uppercase", fontWeight: 700 }}>
                    Free Trial
                  </span>
                </div>
                <span style={{ fontSize: 10, fontWeight: 600, color: "rgba(255,255,255,0.4)", fontVariantNumeric: "tabular-nums" }}>
                  {max - used}/{max} sessions
                </span>
              </div>
              <div style={{ height: 4, background: "rgba(255,255,255,0.07)", borderRadius: 99, overflow: "hidden" }}>
                <div
                  style={{
                    height: "100%", width: `${100 - pct}%`,
                    background: "linear-gradient(90deg, #00E5FF 0%, #6ee7b7 100%)",
                    borderRadius: 99, transition: "width 500ms ease",
                  }}
                />
              </div>
              <div style={{ marginTop: 10 }}>
                <button
                  style={{
                    width: "100%", padding: "7px 12px", borderRadius: 8,
                    background: "rgba(16,185,129,0.12)", border: "1px solid rgba(16,185,129,0.25)",
                    cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                    gap: 6, transition: "background 150ms",
                  }}
                  onMouseEnter={e => (e.currentTarget.style.background = "rgba(16,185,129,0.2)")}
                  onMouseLeave={e => (e.currentTarget.style.background = "rgba(16,185,129,0.12)")}
                >
                  <HiSparkles style={{ fontSize: 11, color: "#00E5FF" }} />
                  <span style={{ fontSize: 10, color: "#00E5FF", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase" }}>
                    Upgrade to Pro
                  </span>
                </button>
              </div>
            </div>

            {/* SIGN OUT */}
            <div style={{ padding: "12px 20px 16px" }}>
              <button
                onClick={handleSignOut}
                style={{
                  width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between",
                  padding: "9px 14px", borderRadius: 10,
                  background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)",
                  cursor: "pointer", transition: "all 180ms ease",
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = "rgba(239,68,68,0.1)";
                  e.currentTarget.style.borderColor = "rgba(239,68,68,0.3)";
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = "rgba(255,255,255,0.03)";
                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)";
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                  <RiLogoutBoxLine style={{ fontSize: 13, color: "rgba(255,255,255,0.3)" }} />
                  <span style={{ fontSize: 10, color: "rgba(255,255,255,0.35)", letterSpacing: "0.1em", textTransform: "uppercase", fontWeight: 700 }}>
                    Sign Out
                  </span>
                </div>
                <span style={{ fontSize: 13, color: "rgba(255,255,255,0.15)" }}>→</span>
              </button>
            </div>
          </div>

          {/* caret */}
          <div
            style={{
              position: "absolute", top: "50%", left: -6, transform: "translateY(-50%)",
              borderTop: "6px solid transparent", borderBottom: "6px solid transparent",
              borderRight: "6px solid #1A237E",
            }}
          />
        </div>
      )}
    </div>
  );
};

export default Sidebar;