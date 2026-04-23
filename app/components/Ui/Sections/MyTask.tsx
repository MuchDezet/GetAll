// MyTask.tsx
"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  HiPlus, HiXMark, HiCheck, HiOutlineClock, 
  HiOutlineTag, HiChevronRight, HiOutlineBars3BottomLeft,
  HiOutlineCalendar, HiOutlineSquares2X2, HiOutlineSparkles
} from "react-icons/hi2";
import { RiDeleteBin7Line, RiEditLine, RiFocus2Line, RiListCheck3 } from "react-icons/ri";
import { format, addDays, isToday, parseISO, isSameDay } from "date-fns";

interface SubTask {
  id: string;
  title: string;
  isDone: boolean;
}

interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  startTime: string;
  duration: number;
  priority: "low" | "medium" | "high" | "urgent";
  category: "dev" | "design" | "admin" | "meeting";
  status: "todo" | "in-progress" | "done";
  subTasks: SubTask[];
  createdAt: Date;
}

const CATEGORIES = {
  dev: { label: "Development", color: "bg-gray-500/10 text-gray-600" },
  design: { label: "Design", color: "bg-gray-500/10 text-gray-600" },
  admin: { label: "Admin", color: "bg-gray-500/10 text-gray-600" },
  meeting: { label: "Meeting", color: "bg-gray-500/10 text-gray-600" },
};

const MyTask: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [viewMode, setViewMode] = useState<"board" | "scheduler">("board");
  const [selectedDate, setSelectedDate] = useState<string>(format(new Date(), "yyyy-MM-dd"));

  useEffect(() => {
    const stored = localStorage.getItem("dezetech_tasks_v2");
    if (stored) setTasks(JSON.parse(stored));
  }, []);

  useEffect(() => {
    localStorage.setItem("dezetech_tasks_v2", JSON.stringify(tasks));
  }, [tasks]);

  const saveTask = (taskData: Partial<Task>) => {
    if (editingTask) {
      setTasks(tasks.map(t => t.id === editingTask.id ? { ...t, ...taskData } as Task : t));
    } else {
      const newTask: Task = {
        ...taskData,
        id: `task-${Date.now()}`,
        createdAt: new Date(),
        subTasks: taskData.subTasks || [],
      } as Task;
      setTasks([newTask, ...tasks]);
    }
    setShowModal(false);
    setEditingTask(null);
  };

  const deleteTask = (id: string) => setTasks(tasks.filter(t => t.id !== id));
  
  const toggleSubTask = (taskId: string, subId: string) => {
    setTasks(tasks.map(t => t.id === taskId ? {
      ...t,
      subTasks: t.subTasks.map(st => st.id === subId ? { ...st, isDone: !st.isDone } : st)
    } : t));
  };

  const filteredTasks = useMemo(() => {
    return tasks.filter(t => t.dueDate === selectedDate);
  }, [tasks, selectedDate]);


  return (
    <div className="relative min-h-full rounded-none overflow-hidden" style={{ background:"rgba(255,255,255,0.35)", backdropFilter:"blur(2px)" }}>

      <div className="relative z-10 p-8 md:p-10">
        <div className="flex flex-col gap-16 py-12 animate-in fade-in slide-in-from-bottom-4 duration-1000">
      
          <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8">
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <span className="w-12 h-[1px] bg-[#1A237E]/20" />
                <span className="text-[10px] font-black uppercase tracking-[0.4em] text-[#1A237E]/40 font-mono">
                  System · 0.22 · Scheduler
                </span>
              </div>
              <h1 className="text-7xl font-medium tracking-tighter leading-none">
                Deep<span className="italic text-[#1A237E]/20">Work</span>.
              </h1>
            </div>
            
            <div className="flex items-center gap-2 p-1 bg-[#1A237E]/[0.03] rounded-full border border-[#1A237E]/5">
              <ViewTab active={viewMode === "board"} onClick={() => setViewMode("board")} icon={<HiOutlineSquares2X2 />} label="Board" />
              <ViewTab active={viewMode === "scheduler"} onClick={() => setViewMode("scheduler")} icon={<HiOutlineCalendar />} label="Schedule" />
            </div>
          </header>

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
                    {tasks.some(t => t.dueDate === dateStr) && <div className="w-1 h-1 rounded-full bg-[#1A237E]/20" />}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => { setEditingTask(null); setShowModal(true); }}
              className="bg-[#1A237E] text-[white] px-8 py-4 flex items-center gap-3 hover:scale-[1.02] active:scale-95 transition-all shadow-2xl shadow-[#1A237E]/10"
            >
              <HiPlus className="text-lg" />
              <span className="text-[10px] font-black uppercase tracking-[0.2em]">Initiate Task</span>
            </button>
          </div>

          <div className="min-h-[400px]">
            <AnimatePresence mode="wait">
              {viewMode === "board" ? (
                <motion.div 
                  key="board"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="grid grid-cols-1 md:grid-cols-3 gap-10"
                >
                  <BoardColumn 
                    title="Active Queue" 
                    tasks={filteredTasks.filter(t => t.status === "todo")} 
                    onEdit={(t) => { setEditingTask(t); setShowModal(true); }}
                    onDelete={deleteTask}
                    onToggleSub={toggleSubTask}
                  />
                  <BoardColumn 
                    title="In Progress" 
                    tasks={filteredTasks.filter(t => t.status === "in-progress")} 
                    onEdit={(t) => { setEditingTask(t); setShowModal(true); }}
                    onDelete={deleteTask}
                    onToggleSub={toggleSubTask}
                  />
                  <BoardColumn 
                    title="Archived Done" 
                    tasks={filteredTasks.filter(t => t.status === "done")} 
                    onEdit={(t) => { setEditingTask(t); setShowModal(true); }}
                    onDelete={deleteTask}
                    onToggleSub={toggleSubTask}
                  />
                </motion.div>
              ) : (
                <motion.div 
                  key="scheduler"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col gap-4 max-w-3xl mx-auto"
                >
                  {filteredTasks.length === 0 ? (
                    <div className="text-center py-20 border-2 border-dashed border-[#1A237E]/5">
                      <span className="text-[10px] font-black uppercase tracking-widest text-[#1A237E]/20">Empty Timeline</span>
                    </div>
                  ) : (
                    filteredTasks
                      .sort((a, b) => a.startTime.localeCompare(b.startTime))
                      .map(task => (
                        <TimelineCard 
                          key={task.id} 
                          task={task} 
                          onEdit={() => { setEditingTask(task); setShowModal(true); }} 
                        />
                      ))
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <AnimatePresence>
            {showModal && (
              <TaskModal 
                onClose={() => setShowModal(false)} 
                onSave={saveTask} 
                initialData={editingTask} 
              />
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

const ViewTab = ({ active, onClick, icon, label }: any) => (
  <button 
    onClick={onClick}
    className={`flex items-center gap-2 px-6 py-2.5 rounded-full transition-all ${active ? "bg-[#1A237E] text-white shadow-sm" : "text-[#1A237E]/30 hover:text-[#1A237E]"}`}
  >
    <span className="text-sm">{icon}</span>
    <span className="text-[9px] font-black uppercase tracking-widest">{label}</span>
  </button>
);

const BoardColumn = ({ title, tasks, onEdit, onDelete, onToggleSub }: any) => (
  <div className="flex flex-col gap-6">
    <div className="flex items-center justify-between border-b border-[#1A237E]/10 pb-4">
      <span className="text-[10px] font-black uppercase tracking-[0.4em] text-[#1A237E]/30">{title}</span>
      <span className="text-[10px] font-bold bg-[#1A237E]/5 px-2 py-0.5 rounded text-[#1A237E]/40">{tasks.length}</span>
    </div>
    <div className="flex flex-col gap-4">
      {tasks.map((task: Task) => (
        <TaskCard 
          key={task.id} 
          task={task} 
          onEdit={onEdit} 
          onDelete={onDelete} 
          onToggleSub={onToggleSub} 
        />
      ))}
    </div>
  </div>
);

const TaskCard = ({ task, onEdit, onDelete, onToggleSub }: any) => {
  const progress = task.subTasks.length > 0 
    ? (task.subTasks.filter((s: any) => s.isDone).length / task.subTasks.length) * 100 
    : 0;

  const categoryStyleMap = {
    dev: "bg-gray-500/20 text-gray-300 border border-gray-500/30",
    design: "bg-gray-500/20 text-gray-300 border border-gray-500/30",
    admin: "bg-gray-500/20 text-gray-300 border border-gray-500/30",
    meeting: "bg-gray-500/20 text-gray-300 border border-gray-500/30",
  };
  const categoryStyle = categoryStyleMap[task.category as keyof typeof categoryStyleMap] || "bg-white/10 text-white/70 border border-white/10";

  const priorityColor = {
    low: "bg-gray-400",
    medium: "bg-gray-500",
    high: "bg-gray-600",
    urgent: "bg-gray-700",
  }[task.priority];

  return (
    <div className="group bg-[#1A237E] border border-white/10 p-5 rounded-2xl hover:border-white/30 transition-all hover:shadow-2xl hover:shadow-[#1A237E]/50">
      <div className="flex justify-between items-start mb-3">
        <div className={`text-[9px] font-black uppercase px-2 py-1 rounded-md ${categoryStyle}`}>
          {task.category}
        </div>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button 
            onClick={() => onEdit(task)} 
            className="p-1.5 hover:bg-white/10 rounded-full text-white/50 hover:text-white transition-all"
          >
            <RiEditLine size={14} />
          </button>
          <button 
            onClick={() => onDelete(task.id)} 
            className="p-1.5 hover:bg-red-500/20 rounded-full text-red-400 hover:text-red-300 transition-all"
          >
            <RiDeleteBin7Line size={14} />
          </button>
        </div>
      </div>
      
      <h4 className="text-base font-semibold mb-1 text-white tracking-tight">
        {task.title}
      </h4>
      <p className="text-[11px] text-white/40 line-clamp-2 font-light leading-relaxed mb-4">
        {task.description || "Tidak ada deskripsi."}
      </p>

      {task.subTasks.length > 0 && (
        <div className="space-y-2 mb-4">
          <div className="flex justify-between items-center text-[9px] font-black uppercase text-white/30 tracking-wider">
            <span>Sub-tugas</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="h-[2px] w-full bg-white/10 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }} 
              animate={{ width: `${progress}%` }} 
              className="h-full bg-white/80 rounded-full"
            />
          </div>
        </div>
      )}

      <div className="flex items-center justify-between pt-4 border-t border-white/5">
        <div className="flex items-center gap-2 text-white/40">
          <HiOutlineClock size={12} />
          <span className="text-[10px] font-mono font-medium">{task.startTime}</span>
          <span className="text-[9px] text-white/20">•</span>
          <span className="text-[9px]">{task.duration} menit</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className={`w-2 h-2 rounded-full ${priorityColor} shadow-sm`} />
          <span className="text-[9px] font-black uppercase text-white/40 tracking-tighter">
            {task.priority === "urgent" ? "KRITIS" : task.priority === "high" ? "TINGGI" : task.priority === "medium" ? "SEDANG" : "RENDAH"}
          </span>
        </div>
      </div>
    </div>
  );
};

const TimelineCard = ({ task, onEdit }: any) => (
  <div onClick={onEdit} className="grid grid-cols-[100px_1fr] group cursor-pointer">
    <div className="py-4 border-r border-[#1A237E]/10 flex flex-col items-center">
      <span className="text-sm font-medium">{task.startTime}</span>
      <span className="text-[9px] text-[#1A237E]/20 font-black">{task.duration}m</span>
    </div>
    <div className="p-4 pl-8 group-hover:bg-[#1A237E]/[0.02] transition-colors">
      <div className="flex items-center gap-3 mb-1">
        <span className={`text-[8px] font-black uppercase tracking-widest ${CATEGORIES[task.category as keyof typeof CATEGORIES].color}`}>
          {task.category}
        </span>
        <h3 className="text-base font-medium">{task.title}</h3>
      </div>
      <p className="text-xs text-[#1A237E]/40">{task.description}</p>
    </div>
  </div>
);

const TaskModal = ({ onClose, onSave, initialData }: any) => {
  const [formData, setFormData] = useState({
    title: initialData?.title || "",
    description: initialData?.description || "",
    dueDate: initialData?.dueDate || format(new Date(), "yyyy-MM-dd"),
    startTime: initialData?.startTime || "09:00",
    duration: initialData?.duration || 30,
    priority: initialData?.priority || "medium",
    category: initialData?.category || "dev",
    status: initialData?.status || "todo",
    subTasks: initialData?.subTasks || [],
  });

  const [newSub, setNewSub] = useState("");

  const addSubTask = () => {
    if (!newSub) return;
    setFormData({
      ...formData,
      subTasks: [...formData.subTasks, { id: Date.now().toString(), title: newSub, isDone: false }]
    });
    setNewSub("");
  };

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
              placeholder="Task Name"
              value={formData.title}
              onChange={e => setFormData({...formData, title: e.target.value})}
            />
            
            <textarea 
              className="w-full bg-transparent border-b border-[#1A237E]/10 py-4 text-sm outline-none resize-none min-h-[100px]"
              placeholder="Add description or context..."
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
            />

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="flex flex-col gap-2">
                <label className="text-[9px] font-black uppercase text-[#1A237E]/30">Schedule</label>
                <input type="time" value={formData.startTime} onChange={e => setFormData({...formData, startTime: e.target.value})} className="bg-transparent text-sm border-b border-[#1A237E]/10 outline-none" />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-[9px] font-black uppercase text-[#1A237E]/30">Duration (Min)</label>
                <input type="number" value={formData.duration} onChange={e => setFormData({...formData, duration: parseInt(e.target.value)})} className="bg-transparent text-sm border-b border-[#1A237E]/10 outline-none" />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-[9px] font-black uppercase text-[#1A237E]/30">Priority</label>
                <select value={formData.priority} onChange={e => setFormData({...formData, priority: e.target.value as any})} className="bg-transparent text-sm border-b border-[#1A237E]/10 outline-none">
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-[9px] font-black uppercase text-[#1A237E]/30">Category</label>
                <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value as any})} className="bg-transparent text-sm border-b border-[#1A237E]/10 outline-none">
                  {Object.keys(CATEGORIES).map(cat => <option key={cat} value={cat}>{cat.toUpperCase()}</option>)}
                </select>
              </div>
            </div>

            <div className="space-y-4 pt-4">
              <label className="text-[9px] font-black uppercase text-[#1A237E]/30">Sub-Tasks / Milestones</label>
              <div className="flex gap-2">
                <input 
                  className="flex-1 bg-[#1A237E]/5 px-4 py-2 text-xs outline-none focus:bg-[#1A237E]/10 transition-colors"
                  placeholder="Create sub-task..."
                  value={newSub}
                  onChange={e => setNewSub(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addSubTask()}
                />
                <button onClick={addSubTask} className="p-2 bg-[#1A237E] text-white"><HiPlus /></button>
              </div>
              <div className="flex flex-col gap-2">
                {formData.subTasks.map((st: any) => (
                  <div key={st.id} className="flex items-center gap-3 text-xs">
                    <div className="w-1 h-1 bg-[#1A237E]/20" />
                    <span className="flex-1 font-light">{st.title}</span>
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
              Commit Task
            </button>
          </footer>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default MyTask;