// Meetings.tsx
"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  HiPlus, HiXMark, HiOutlineClock,
  HiOutlineCalendar, HiOutlineSquares2X2,
  HiOutlineVideoCamera, HiOutlineMapPin, HiOutlineUserGroup,
  HiOutlineLink, HiChevronDown
} from "react-icons/hi2";
import { RiDeleteBin7Line, RiEditLine } from "react-icons/ri";
import { format, addDays } from "date-fns";

// ============================================================
// TYPES
// ============================================================
interface Attendee {
  id: string;
  name: string;
}

interface Meeting {
  id: string;
  title: string;
  description: string;
  date: string;
  startTime: string;
  duration: number;
  type: "online" | "offline" | "hybrid";
  status: "upcoming" | "ongoing" | "done" | "cancelled";
  location: string;
  meetLink: string;
  attendees: Attendee[];
  createdAt: Date;
}

const TYPE_STYLES = {
  online:  { label: "Online",  color: "bg-gray-500/10 text-gray-600" },
  offline: { label: "Offline", color: "bg-gray-500/10 text-gray-600" },
  hybrid:  { label: "Hybrid",  color: "bg-gray-500/10 text-gray-600" },
};

const STATUS_STYLES = {
  upcoming:  { label: "Upcoming",  dot: "bg-[#1A237E]/30" },
  ongoing:   { label: "Ongoing",   dot: "bg-emerald-500" },
  done:      { label: "Done",      dot: "bg-[#1A237E]/10" },
  cancelled: { label: "Cancelled", dot: "bg-red-400/60" },
};

// ============================================================
// VIEW TAB
// ============================================================
const ViewTab = ({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 px-4 py-2 rounded-full text-[9px] font-black uppercase tracking-widest transition-all ${
      active ? "bg-[#1A237E] text-[white]" : "text-[#1A237E]/30 hover:text-[#1A237E]"
    }`}
  >
    {icon}
    <span>{label}</span>
  </button>
);

// ============================================================
// MAIN COMPONENT
// ============================================================
const Meetings: React.FC = () => {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingMeeting, setEditingMeeting] = useState<Meeting | null>(null);
  const [viewMode, setViewMode] = useState<"board" | "list">("board");
  const [selectedDate, setSelectedDate] = useState<string>(format(new Date(), "yyyy-MM-dd"));

  useEffect(() => {
    const stored = localStorage.getItem("dezetech_meetings_v1");
    if (stored) setMeetings(JSON.parse(stored));
  }, []);

  useEffect(() => {
    localStorage.setItem("dezetech_meetings_v1", JSON.stringify(meetings));
  }, [meetings]);

  const saveMeeting = (data: Partial<Meeting>) => {
    if (editingMeeting) {
      setMeetings(meetings.map(m => m.id === editingMeeting.id ? { ...m, ...data } as Meeting : m));
    } else {
      const newMeeting: Meeting = {
        ...data,
        id: `meeting-${Date.now()}`,
        createdAt: new Date(),
        attendees: data.attendees || [],
      } as Meeting;
      setMeetings([newMeeting, ...meetings]);
    }
    setShowModal(false);
    setEditingMeeting(null);
  };

  const deleteMeeting = (id: string) => setMeetings(meetings.filter(m => m.id !== id));

  const filteredMeetings = useMemo(() => {
    return meetings.filter(m => m.date === selectedDate);
  }, [meetings, selectedDate]);

  const byStatus = (status: Meeting["status"]) => filteredMeetings.filter(m => m.status === status);

  return (
    <div className="relative min-h-full rounded-none overflow-hidden" style={{ background: "rgba(255,255,255,0.35)", backdropFilter: "blur(2px)" }}>
      <div className="relative z-10 p-8 md:p-10">
        <div className="flex flex-col gap-16 py-12 animate-in fade-in slide-in-from-bottom-4 duration-1000">

          {/* HEADER */}
          <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8">
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <span className="w-12 h-[1px] bg-[#1A237E]/20" />
                <span className="text-[10px] font-black uppercase tracking-[0.4em] text-[#1A237E]/40 font-mono">
                  System · 0.22 · Calendar
                </span>
              </div>
              <h1 className="text-7xl font-medium tracking-tighter leading-none">
                Meet<span className="italic text-[#1A237E]/20">ings</span>.
              </h1>
            </div>

            <div className="flex items-center gap-2 p-1 bg-[#1A237E]/[0.03] rounded-full border border-[#1A237E]/5">
              <ViewTab active={viewMode === "board"} onClick={() => setViewMode("board")} icon={<HiOutlineSquares2X2 />} label="Board" />
              <ViewTab active={viewMode === "list"} onClick={() => setViewMode("list")} icon={<HiOutlineCalendar />} label="Timeline" />
            </div>
          </header>

          {/* DATE STRIP + ADD BUTTON */}
          <div className="flex flex-wrap items-center justify-between gap-6 border-y border-[#1A237E]/[0.05] py-6">
            <div className="flex items-center gap-8 overflow-x-auto pb-2 md:pb-0 no-scrollbar">
              {Array.from({ length: 7 }, (_, i) => {
                const d = addDays(new Date(), i);
                const dateStr = format(d, "yyyy-MM-dd");
                const isActive = selectedDate === dateStr;
                return (
                  <button
                    key={dateStr}
                    onClick={() => setSelectedDate(dateStr)}
                    className="flex flex-col items-center min-w-[45px] gap-2 group"
                  >
                    <span className={`text-[9px] font-black uppercase tracking-widest transition-colors ${isActive ? "text-[#1A237E]" : "text-[#1A237E]/20 group-hover:text-[#1A237E]/40"}`}>
                      {format(d, "EEE")}
                    </span>
                    <span className={`text-xl font-medium w-10 h-10 flex items-center justify-center rounded-full transition-all ${isActive ? "bg-[#1A237E] text-[white]" : "text-[#1A237E]/40 hover:bg-[#1A237E]/5"}`}>
                      {format(d, "dd")}
                    </span>
                    {meetings.some(m => m.date === dateStr) && <div className="w-1 h-1 rounded-full bg-[#1A237E]/20" />}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => { setEditingMeeting(null); setShowModal(true); }}
              className="bg-[#1A237E] text-[white] px-8 py-4 flex items-center gap-3 hover:scale-[1.02] active:scale-95 transition-all shadow-2xl shadow-[#1A237E]/10"
            >
              <HiPlus className="text-lg" />
              <span className="text-[10px] font-black uppercase tracking-[0.2em]">Schedule Meeting</span>
            </button>
          </div>

          {/* CONTENT */}
          <div className="min-h-[400px]">
            <AnimatePresence mode="wait">
              {viewMode === "board" ? (
                <motion.div
                  key="board"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="grid grid-cols-1 md:grid-cols-4 gap-10"
                >
                  {(["upcoming", "ongoing", "done", "cancelled"] as Meeting["status"][]).map(status => (
                    <BoardColumn
                      key={status}
                      title={STATUS_STYLES[status].label}
                      meetings={byStatus(status)}
                      onEdit={(m) => { setEditingMeeting(m); setShowModal(true); }}
                      onDelete={deleteMeeting}
                    />
                  ))}
                </motion.div>
              ) : (
                <motion.div
                  key="list"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="flex flex-col divide-y divide-black/[0.04]"
                >
                  {filteredMeetings.length === 0 ? (
                    <EmptyState />
                  ) : (
                    [...filteredMeetings]
                      .sort((a, b) => a.startTime.localeCompare(b.startTime))
                      .map(m => (
                        <TimelineCard
                          key={m.id}
                          meeting={m}
                          onEdit={() => { setEditingMeeting(m); setShowModal(true); }}
                        />
                      ))
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* MODAL */}
      <AnimatePresence>
        {showModal && (
          <MeetingModal
            onClose={() => { setShowModal(false); setEditingMeeting(null); }}
            onSave={saveMeeting}
            initialData={editingMeeting}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

// ============================================================
// BOARD COLUMN
// ============================================================
const BoardColumn = ({ title, meetings, onEdit, onDelete }: {
  title: string;
  meetings: Meeting[];
  onEdit: (m: Meeting) => void;
  onDelete: (id: string) => void;
}) => (
  <div className="flex flex-col gap-6">
    <div className="flex items-center gap-3">
      <span className="text-[9px] font-black uppercase tracking-[0.35em] text-[#1A237E]/30">{title}</span>
      <span className="text-[9px] font-mono text-[#1A237E]/20">{meetings.length}</span>
      <div className="flex-1 h-[1px] bg-[#1A237E]/5" />
    </div>
    <div className="flex flex-col gap-4">
      {meetings.length === 0 ? (
        <div className="h-32 border border-dashed border-[#1A237E]/10 flex items-center justify-center">
          <span className="text-[9px] font-black uppercase tracking-widest text-[#1A237E]/15">Empty</span>
        </div>
      ) : (
        meetings.map(m => (
          <MeetingCard key={m.id} meeting={m} onEdit={() => onEdit(m)} onDelete={() => onDelete(m.id)} />
        ))
      )}
    </div>
  </div>
);

// ============================================================
// MEETING CARD
// ============================================================
const MeetingCard = ({ meeting, onEdit, onDelete }: { meeting: Meeting; onEdit: () => void; onDelete: () => void }) => {
  const statusDot = STATUS_STYLES[meeting.status].dot;
  const typeStyle = TYPE_STYLES[meeting.type];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="group relative bg-[#1A237E] text-[white] p-5 flex flex-col gap-4 cursor-pointer hover:bg-[#1A237E]/90 transition-all duration-300"
      onClick={onEdit}
    >
      {/* top row */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-1.5 flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <div className={`w-1.5 h-1.5 rounded-full ${statusDot}`} />
            <span className={`text-[8px] font-black uppercase tracking-widest ${typeStyle.color} bg-white/10 px-2 py-0.5`}>
              {typeStyle.label}
            </span>
          </div>
          <h3 className="text-sm font-medium leading-snug truncate">{meeting.title}</h3>
        </div>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
          <button onClick={onEdit} className="p-1.5 hover:bg-white/10 rounded transition-colors">
            <RiEditLine className="text-xs text-white/50" />
          </button>
          <button onClick={onDelete} className="p-1.5 hover:bg-red-500/20 rounded transition-colors">
            <RiDeleteBin7Line className="text-xs text-white/50 hover:text-red-400" />
          </button>
        </div>
      </div>

      {/* description */}
      {meeting.description && (
        <p className="text-[10px] text-white/40 font-light leading-relaxed line-clamp-2">{meeting.description}</p>
      )}

      {/* location / link */}
      {(meeting.location || meeting.meetLink) && (
        <div className="flex items-center gap-1.5 text-white/30">
          {meeting.type === "online" || meeting.type === "hybrid"
            ? <HiOutlineVideoCamera className="text-[10px]" />
            : <HiOutlineMapPin className="text-[10px]" />
          }
          <span className="text-[9px] truncate">{meeting.location || meeting.meetLink}</span>
        </div>
      )}

      {/* attendees */}
      {meeting.attendees.length > 0 && (
        <div className="flex items-center gap-1.5 text-white/30">
          <HiOutlineUserGroup className="text-[10px]" />
          <span className="text-[9px]">{meeting.attendees.length} attendee{meeting.attendees.length > 1 ? "s" : ""}</span>
        </div>
      )}

      {/* footer */}
      <div className="flex items-center justify-between pt-3 border-t border-white/5">
        <div className="flex items-center gap-2 text-white/40">
          <HiOutlineClock size={12} />
          <span className="text-[10px] font-mono">{meeting.startTime}</span>
          <span className="text-[9px] text-white/20">•</span>
          <span className="text-[9px]">{meeting.duration} min</span>
        </div>
      </div>
    </motion.div>
  );
};

// ============================================================
// TIMELINE CARD
// ============================================================
const TimelineCard = ({ meeting, onEdit }: { meeting: Meeting; onEdit: () => void }) => (
  <div onClick={onEdit} className="grid grid-cols-[100px_1fr] group cursor-pointer">
    <div className="py-4 border-r border-[#1A237E]/10 flex flex-col items-center">
      <span className="text-sm font-medium">{meeting.startTime}</span>
      <span className="text-[9px] text-[#1A237E]/20 font-black">{meeting.duration}m</span>
    </div>
    <div className="p-4 pl-8 group-hover:bg-[#1A237E]/[0.02] transition-colors">
      <div className="flex items-center gap-3 mb-1">
        <span className={`text-[8px] font-black uppercase tracking-widest ${TYPE_STYLES[meeting.type].color}`}>
          {meeting.type}
        </span>
        <h3 className="text-base font-medium">{meeting.title}</h3>
        <div className={`w-1.5 h-1.5 rounded-full ${STATUS_STYLES[meeting.status].dot}`} />
      </div>
      <p className="text-xs text-[#1A237E]/40">{meeting.description}</p>
    </div>
  </div>
);

// ============================================================
// EMPTY STATE
// ============================================================
const EmptyState = () => (
  <div className="flex flex-col items-center justify-center py-24 gap-3">
    <HiOutlineUserGroup className="text-4xl text-[#1A237E]/10" />
    <span className="text-[10px] font-black uppercase tracking-[0.4em] text-[#1A237E]/20">No meetings scheduled</span>
  </div>
);

// ============================================================
// MODAL
// ============================================================
const MeetingModal = ({ onClose, onSave, initialData }: {
  onClose: () => void;
  onSave: (data: Partial<Meeting>) => void;
  initialData?: Meeting | null;
}) => {
  const [formData, setFormData] = useState({
    title: initialData?.title || "",
    description: initialData?.description || "",
    date: initialData?.date || format(new Date(), "yyyy-MM-dd"),
    startTime: initialData?.startTime || "09:00",
    duration: initialData?.duration || 60,
    type: initialData?.type || "online",
    status: initialData?.status || "upcoming",
    location: initialData?.location || "",
    meetLink: initialData?.meetLink || "",
    attendees: initialData?.attendees || [] as Attendee[],
  });

  const [newAttendee, setNewAttendee] = useState("");

  const set = (key: string, value: any) => setFormData(prev => ({ ...prev, [key]: value }));

  const addAttendee = () => {
    if (!newAttendee.trim()) return;
    set("attendees", [...formData.attendees, { id: Date.now().toString(), name: newAttendee.trim() }]);
    setNewAttendee("");
  };

  const removeAttendee = (id: string) => set("attendees", formData.attendees.filter((a: Attendee) => a.id !== id));

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A237E]/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 50, scale: 0.9 }} animate={{ y: 0, scale: 1 }}
        className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto no-scrollbar shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-10 flex flex-col gap-8">
          <header className="flex justify-between items-center">
            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-[#1A237E]/40">Configuration</span>
            <button onClick={onClose} className="p-2 hover:bg-[#1A237E]/5 rounded-full"><HiXMark /></button>
          </header>

          <section className="space-y-6">
            <input
              className="text-4xl font-medium bg-transparent border-none outline-none w-full placeholder:text-[#1A237E]/10 tracking-tighter"
              placeholder="Meeting Title"
              value={formData.title}
              onChange={e => set("title", e.target.value)}
            />

            <textarea
              className="w-full bg-transparent border-b border-[#1A237E]/10 py-4 text-sm outline-none resize-none min-h-[80px]"
              placeholder="Agenda or notes..."
              value={formData.description}
              onChange={e => set("description", e.target.value)}
            />

            {/* Row 1 */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="flex flex-col gap-2">
                <label className="text-[9px] font-black uppercase text-[#1A237E]/30">Date</label>
                <input type="date" value={formData.date} onChange={e => set("date", e.target.value)} className="bg-transparent text-sm border-b border-[#1A237E]/10 outline-none" />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-[9px] font-black uppercase text-[#1A237E]/30">Start Time</label>
                <input type="time" value={formData.startTime} onChange={e => set("startTime", e.target.value)} className="bg-transparent text-sm border-b border-[#1A237E]/10 outline-none" />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-[9px] font-black uppercase text-[#1A237E]/30">Duration (min)</label>
                <input type="number" value={formData.duration} onChange={e => set("duration", parseInt(e.target.value))} className="bg-transparent text-sm border-b border-[#1A237E]/10 outline-none" />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-[9px] font-black uppercase text-[#1A237E]/30">Type</label>
                <select value={formData.type} onChange={e => set("type", e.target.value)} className="bg-transparent text-sm border-b border-[#1A237E]/10 outline-none">
                  <option value="online">Online</option>
                  <option value="offline">Offline</option>
                  <option value="hybrid">Hybrid</option>
                </select>
              </div>
            </div>

            {/* Row 2 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <label className="text-[9px] font-black uppercase text-[#1A237E]/30">
                  {formData.type === "offline" ? "Location" : "Meet Link"}
                </label>
                <div className="flex items-center gap-2 border-b border-[#1A237E]/10">
                  {formData.type === "offline"
                    ? <HiOutlineMapPin className="text-[#1A237E]/20 text-sm" />
                    : <HiOutlineLink className="text-[#1A237E]/20 text-sm" />
                  }
                  <input
                    className="flex-1 bg-transparent text-sm py-1 outline-none"
                    placeholder={formData.type === "offline" ? "e.g. Office Room 3" : "e.g. meet.google.com/xxx"}
                    value={formData.type === "offline" ? formData.location : formData.meetLink}
                    onChange={e => formData.type === "offline" ? set("location", e.target.value) : set("meetLink", e.target.value)}
                  />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-[9px] font-black uppercase text-[#1A237E]/30">Status</label>
                <select value={formData.status} onChange={e => set("status", e.target.value)} className="bg-transparent text-sm border-b border-[#1A237E]/10 outline-none">
                  <option value="upcoming">Upcoming</option>
                  <option value="ongoing">Ongoing</option>
                  <option value="done">Done</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            {/* Attendees */}
            <div className="space-y-4 pt-4">
              <label className="text-[9px] font-black uppercase text-[#1A237E]/30">Attendees</label>
              <div className="flex gap-2">
                <input
                  className="flex-1 bg-[#1A237E]/5 px-4 py-2 text-xs outline-none focus:bg-[#1A237E]/10 transition-colors"
                  placeholder="Add attendee name..."
                  value={newAttendee}
                  onChange={e => setNewAttendee(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && addAttendee()}
                />
                <button onClick={addAttendee} className="p-2 bg-[#1A237E] text-white"><HiPlus /></button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.attendees.map((a: Attendee) => (
                  <div key={a.id} className="flex items-center gap-2 bg-[#1A237E]/5 px-3 py-1.5 text-xs">
                    <span>{a.name}</span>
                    <button onClick={() => removeAttendee(a.id)} className="text-[#1A237E]/30 hover:text-[#1A237E]">
                      <HiXMark className="text-[10px]" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <footer className="flex justify-end gap-4 pt-8 border-t border-[#1A237E]/5">
            <button onClick={onClose} className="text-[9px] font-black uppercase tracking-widest text-[#1A237E]/30">Discard</button>
            <button
              onClick={() => onSave(formData)}
              className="bg-[#1A237E] text-[white] px-10 py-4 text-[9px] font-black uppercase tracking-widest"
            >
              Confirm Meeting
            </button>
          </footer>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default Meetings;