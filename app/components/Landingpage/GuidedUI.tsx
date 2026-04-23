"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";

// ─── SVG Icons (tetap) ────────────────────────────────────────────────────────
const Icon = ({ name }: { name: string }) => {
  const icons: Record<string, JSX.Element> = {
    tasks: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path d="M4 10l4 4 8-8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    search: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <circle cx="9" cy="9" r="5" stroke="currentColor" strokeWidth="1.5" />
        <path d="M14 14l3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
    mindmap: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <circle cx="10" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.5" />
        <path d="M10 7.5V4M10 16v-2.5M7.5 10H4M16 10h-2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="10" cy="3" r="1.5" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="10" cy="17" r="1.5" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="3" cy="10" r="1.5" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="17" cy="10" r="1.5" stroke="currentColor" strokeWidth="1.2" />
      </svg>
    ),
    wiki: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path d="M4 5h12M4 8h8M4 11h10M4 14h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
    notetaker: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <rect x="3" y="3" width="14" height="14" rx="2" stroke="currentColor" strokeWidth="1.5" />
        <path d="M7 10h6M7 7h4M7 13h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="14" cy="14" r="3" fill="currentColor" fillOpacity="0.15" stroke="currentColor" strokeWidth="1.5" />
        <path d="M14 13v2M13 14h2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    ),
    calendar: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <rect x="3" y="4" width="14" height="13" rx="2" stroke="currentColor" strokeWidth="1.5" />
        <path d="M3 8h14M7 3v2M13 3v2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <rect x="6" y="11" width="2" height="2" rx="0.5" fill="currentColor" />
        <rect x="9" y="11" width="2" height="2" rx="0.5" fill="currentColor" />
        <rect x="12" y="11" width="2" height="2" rx="0.5" fill="currentColor" />
      </svg>
    ),
    proofing: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path d="M4 4h12v12H4z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M7 10l2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    portfolio: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <rect x="2" y="6" width="16" height="11" rx="2" stroke="currentColor" strokeWidth="1.5" />
        <path d="M7 6V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1" stroke="currentColor" strokeWidth="1.5" />
        <path d="M2 10h16" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    ),
    template: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <rect x="3" y="3" width="14" height="14" rx="2" stroke="currentColor" strokeWidth="1.5" />
        <path d="M3 7h14M7 7v11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
    reminders: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path d="M10 3a6 6 0 0 1 6 6v2l1.5 3h-15L4 11V9a6 6 0 0 1 6-6z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M8 14a2 2 0 0 0 4 0" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    ),
    reporting: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path d="M5 14V9M9 14V6M13 14V11M17 14H3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
    goals: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="10" cy="10" r="3.5" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="10" cy="10" r="1" fill="currentColor" />
      </svg>
    ),
    sprints: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path d="M3 10h4l3-6 4 12 3-6h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    customstatus: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.5" />
        <path d="M7 10l2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    aiwriter: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path d="M3 17l4-1 9-9a1.414 1.414 0 0 0-2-2L5 14l-2 3z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M13 5l2 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
    apicalls: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path d="M6 8l-3 2 3 2M14 8l3 2-3 2M11 5l-2 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    milestones: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path d="M5 10l5-5 5 5-5 5-5-5z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    ),
    forms: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <rect x="3" y="4" width="14" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" />
        <path d="M7 8h6M7 12h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <rect x="13" y="10.5" width="3" height="3" rx="0.5" stroke="currentColor" strokeWidth="1.2" />
      </svg>
    ),
    automations: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path d="M11 3l-7 9h7l-2 5 7-9h-7l2-5z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    customfields: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path d="M4 6h12M4 10h12M4 14h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="15" cy="14" r="2" stroke="currentColor" strokeWidth="1.5" />
        <path d="M15 12V10M15 16v2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    ),
    timesheet: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.5" />
        <path d="M10 6v4l2.5 2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    aiqna: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <circle cx="10" cy="8" r="5" stroke="currentColor" strokeWidth="1.5" />
        <path d="M10 13v4M8 17h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M9 6.5c0-1 2-1 2 .5s-2 1.5-2 2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        <circle cx="10" cy="10" r="0.6" fill="currentColor" />
      </svg>
    ),
    priorities: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path d="M5 15V9M9 15V5M13 15V11M17 15H3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
    timeestimates: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <circle cx="10" cy="11" r="6" stroke="currentColor" strokeWidth="1.5" />
        <path d="M10 8v3h2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M8 3h4M10 3v2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
    emails: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <rect x="3" y="5" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.5" />
        <path d="M3 8l7 4.5L17 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
    dashboards: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <rect x="3" y="3" width="6" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
        <rect x="11" y="3" width="6" height="4" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
        <rect x="11" y="9" width="6" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
        <rect x="3" y="12" width="6" height="5" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    ),
    timetracking: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <circle cx="10" cy="11" r="7" stroke="currentColor" strokeWidth="1.5" />
        <path d="M10 7v4l3 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M7 2h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
    tags: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path d="M3 3h7l7 7-7 7-7-7V3z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <circle cx="7.5" cy="7.5" r="1.5" fill="currentColor" />
      </svg>
    ),
    support: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.5" />
        <path d="M7 8.5a3 3 0 0 1 6 0c0 1.5-1.5 2.5-3 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="10" cy="15" r="0.8" fill="currentColor" />
      </svg>
    ),
    checklists: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path d="M4 6h12M4 10h12M4 14h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="4" cy="6" r="1.5" fill="currentColor" fillOpacity="0.3" stroke="currentColor" strokeWidth="1" />
        <circle cx="4" cy="10" r="1.5" fill="currentColor" fillOpacity="0.3" stroke="currentColor" strokeWidth="1" />
        <path d="M2.5 14l1 1 2-2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    scheduling: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <rect x="3" y="4" width="14" height="13" rx="2" stroke="currentColor" strokeWidth="1.5" />
        <path d="M3 8h14M7 3v2M13 3v2M7 12h2M11 12h2M7 15h2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
    spreadsheets: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <rect x="3" y="3" width="14" height="14" rx="2" stroke="currentColor" strokeWidth="1.5" />
        <path d="M3 8h14M3 13h14M9 3v14" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    ),
    whiteboard: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <rect x="2" y="4" width="16" height="11" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
        <path d="M7 17h6M10 15v2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M6 11l2-4 3 3 2-2 2 3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    gantt: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path d="M4 5h6M4 9h9M4 13h5M4 17h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
    roadmaps: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path d="M3 6l5-1 4 2 5-2v10l-5 2-4-2-5 1V6z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M8 5v10M12 7v10" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" />
      </svg>
    ),
    inbox: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <rect x="3" y="3" width="14" height="14" rx="2" stroke="currentColor" strokeWidth="1.5" />
        <path d="M3 12h4l2 2h2l2-2h4" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    ),
    teams: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <circle cx="7" cy="8" r="3" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="14" cy="7" r="2.5" stroke="currentColor" strokeWidth="1.5" />
        <path d="M1 17c0-3 2.7-5 6-5s6 2 6 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M14 14c1.5 0 4 .8 4 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
    singlesign: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <rect x="7" y="3" width="6" height="8" rx="3" stroke="currentColor" strokeWidth="1.5" />
        <path d="M5 11h10v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-6z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <circle cx="10" cy="15" r="1.5" fill="currentColor" fillOpacity="0.4" />
      </svg>
    ),
    clips: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.5" />
        <path d="M8 7.5l5 2.5-5 2.5V7.5z" fill="currentColor" fillOpacity="0.5" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
      </svg>
    ),
    everything: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <rect x="3" y="3" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
        <rect x="11" y="3" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
        <rect x="3" y="11" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
        <rect x="11" y="11" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    ),
    integrations: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path d="M10 3v4M10 13v4M3 10h4M13 10h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="10" cy="10" r="3" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    ),
    guests: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <circle cx="10" cy="7" r="3.5" stroke="currentColor" strokeWidth="1.5" />
        <path d="M4 18c0-3.3 2.7-6 6-6s6 2.7 6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M16 9l2 2-2 2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    kanban: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <rect x="3" y="4" width="4" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
        <rect x="8" y="4" width="4" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
        <rect x="13" y="4" width="4" height="5" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    ),
    dependencies: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <circle cx="5" cy="5" r="2" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="15" cy="10" r="2" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="5" cy="15" r="2" stroke="currentColor" strokeWidth="1.5" />
        <path d="M7 5.5l6 3.5M7 14.5l6-3.5" stroke="currentColor" strokeWidth="1.2" />
      </svg>
    ),
  };
  return icons[name] || icons["tasks"];
};

// ─── Video Tiles — 4 potongan yang membentuk 1 video utuh ────────────────────
// Tiap tile menampilkan kuadran berbeda dari video yang sama (200% width/height)
const VIDEO_TILES: Record<string, {
  colStart: number; colEnd: number; rowStart: number; rowEnd: number;
  objectPositionX: string; objectPositionY: string;
}> = {
  "tile-tl": { colStart: 5, colEnd: 7, rowStart: 3, rowEnd: 5, objectPositionX: "0%",   objectPositionY: "0%" },
  "tile-tr": { colStart: 7, colEnd: 9, rowStart: 3, rowEnd: 5, objectPositionX: "100%", objectPositionY: "0%" },
  "tile-bl": { colStart: 5, colEnd: 7, rowStart: 5, rowEnd: 7, objectPositionX: "0%",   objectPositionY: "100%" },
  "tile-br": { colStart: 7, colEnd: 9, rowStart: 5, rowEnd: 7, objectPositionX: "100%", objectPositionY: "100%" },
};

const tools: { icon: string; label: string }[] = [
  { icon: "tasks", label: "Data Entry" },
  { icon: "search", label: "Research" },
  { icon: "mindmap", label: "Strategy" },
  { icon: "wiki", label: "Fact Checking" },
  { icon: "notetaker", label: "Transcription" },
  { icon: "calendar", label: "Scheduling" },
  { icon: "proofing", label: "Proofreading" },
  { icon: "portfolio", label: "Ad Creatives" },
  { icon: "template", label: "Copywriting" },
  { icon: "reminders", label: "Expense Tracking" },
  { icon: "reporting", label: "Report Gen" },
  { icon: "goals", label: "Target Setting" },
  { icon: "sprints", label: "A/B Testing" },
  { icon: "customstatus", label: "UX Testing" },
  { icon: "aiwriter", label: "Email Drafts" },
  { icon: "apicalls", label: "Code Generation" },
  { icon: "milestones", label: "Event Planning" },
  { icon: "forms", label: "Survey Parsing" },
  { icon: "automations", label: "Order Routing" },
  { icon: "customfields", label: "Invoice Matching" },
  { icon: "timesheet", label: "HR Onboarding" },
  { icon: "aiqna", label: "Customer Support" },
  { icon: "priorities", label: "Ticket Triage" },
  { icon: "timeestimates", label: "Risk Assess" },
  { icon: "clips", label: "Video Scripts" },
  { icon: "everything", label: "Data Analysis" },
  { icon: "singlesign", label: "Fraud Detect" },
  { icon: "emails", label: "Outreach" },
  { icon: "dashboards", label: "Market Analysis" },
  { icon: "timetracking", label: "Log Analysis" },
  { icon: "tags", label: "SEO Setup" },
  { icon: "support", label: "Compliance" },
  { icon: "checklists", label: "Contract Review" },
  { icon: "scheduling", label: "Itinerary" },
  { icon: "spreadsheets", label: "Price Mapping" },
  { icon: "whiteboard", label: "Brainstorming" },
  { icon: "gantt", label: "Supply Forecasting" },
  { icon: "roadmaps", label: "Trend Spotting" },
  { icon: "inbox", label: "PR Drafts" },
  { icon: "teams", label: "Competitor Intel" },
  { icon: "kanban", label: "Inventory" },
  { icon: "integrations", label: "Server Monitor" },
  { icon: "guests", label: "Resume Parsing" },
  { icon: "dependencies", label: "Content Plan" },
  { icon: "tasks", label: "Translation" },
  { icon: "reporting", label: "Lead Gen" },
  { icon: "aiwriter", label: "Meeting Minutes" },
  { icon: "calendar", label: "Database Mgt" },
  { icon: "search", label: "Sales Prep" },
  { icon: "portfolio", label: "Pitch Decks" },
  { icon: "goals", label: "Grant Writing" },
  { icon: "customstatus", label: "Policy Checks" },
  { icon: "timesheet", label: "Sentiment Anal." },
  { icon: "aiqna", label: "Code Reviews" },
];

// ─── SVGElectricGrid ────────────────────────────────────────────────────────
const SVGElectricGrid = ({ isHovered, cols, rows }: { isHovered: boolean, cols: number, rows: number }) => {
  return (
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, zIndex: 0, pointerEvents: "none" }}>
      <defs>
        <linearGradient id="electricGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00E5FF" />
          <stop offset="50%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#00E5FF" />
        </linearGradient>
        <filter id="glowGrid">
          <feGaussianBlur stdDeviation="3" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <motion.g animate={{ opacity: isHovered ? 1 : 0 }} transition={{ duration: 0.3 }}>
        {Array.from({ length: rows + 1 }).map((_, i) => {
          const duration = 1.5 + (i % 3) * 0.3;
          return (
            <motion.line
              key={`h-${i}`}
              x1="0"
              y1={`${(i / rows) * 100}%`}
              x2="100%"
              y2={`${(i / rows) * 100}%`}
              stroke="url(#electricGrad)"
              strokeWidth="2"
              filter="url(#glowGrid)"
              strokeDasharray="40 80"
              animate={{ strokeDashoffset: isHovered ? [0, -240] : 0 }}
              transition={{ strokeDashoffset: { duration: duration, repeat: Infinity, ease: "linear" } }}
            />
          );
        })}
        {Array.from({ length: cols + 1 }).map((_, i) => {
          const duration = 1.5 + (i % 4) * 0.3;
          return (
            <motion.line
              key={`v-${i}`}
              x1={`${(i / cols) * 100}%`}
              y1="0"
              x2={`${(i / cols) * 100}%`}
              y2="100%"
              stroke="url(#electricGrad)"
              strokeWidth="2"
              filter="url(#glowGrid)"
              strokeDasharray="40 80"
              animate={{ strokeDashoffset: isHovered ? [0, -240] : 0 }}
              transition={{ strokeDashoffset: { duration: duration, repeat: Infinity, ease: "linear" } }}
            />
          );
        })}
      </motion.g>
    </svg>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
const GuidedUI: React.FC = () => {
  const [isTableHovered, setIsTableHovered] = useState<boolean>(false);
  const COLS = 12;
  const ROWS = 8;

  // Sync semua video tile agar playback-nya sama
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});

  const syncVideos = () => {
    const vids = Object.values(videoRefs.current).filter(Boolean) as HTMLVideoElement[];
    if (vids.length === 0) return;
    const primary = vids[0];
    vids.slice(1).forEach((v) => {
      if (Math.abs(v.currentTime - primary.currentTime) > 0.1) {
        v.currentTime = primary.currentTime;
      }
    });
  };

  useEffect(() => {
    const interval = setInterval(syncVideos, 500);
    return () => clearInterval(interval);
  }, []);

  const isVideoTileCell = (col: number, row: number): string | null => {
    for (const [id, f] of Object.entries(VIDEO_TILES)) {
      if (col >= f.colStart && col < f.colEnd && row >= f.rowStart && row < f.rowEnd) {
        if (col === f.colStart && row === f.rowStart) return id;
        return "occupied";
      }
    }
    return null;
  };

  let toolIndex = 0;
  const cells: JSX.Element[] = [];

  for (let row = 1; row <= ROWS; row++) {
    for (let col = 1; col <= COLS; col++) {
      const tileId = isVideoTileCell(col, row);
      if (tileId === "occupied") continue;

      const centerCol = COLS / 2 + 0.5;
      const centerRow = ROWS / 2 + 0.5;

      if (tileId && VIDEO_TILES[tileId]) {
        const f = VIDEO_TILES[tileId];

        const fCenterCol = (f.colStart + f.colEnd - 1) / 2;
        const fCenterRow = (f.rowStart + f.rowEnd - 1) / 2;
        const fdx = fCenterCol - centerCol;
        const fdy = fCenterRow - centerRow;
        const fDist = Math.sqrt(fdx * fdx + fdy * fdy);
        const fAngle = Math.atan2(fdy, fdx);

        // Transform slightly when not hovered to cover the 1px grid gap seamlessly
        const gapFixX = (!isTableHovered && (tileId === "tile-tr" || tileId === "tile-br")) ? -1 : 0;
        const gapFixY = (!isTableHovered && (tileId === "tile-bl" || tileId === "tile-br")) ? -1 : 0;

        const fScatterX = isTableHovered ? Math.cos(fAngle) * (fDist * 20) : gapFixX;
        const fScatterY = isTableHovered ? Math.sin(fAngle) * (fDist * 20) : gapFixY;
        const fRot = isTableHovered ? ((fdx * fdy) % 8) : 0;

        cells.push(
          <motion.div
            key={`video-${tileId}`}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            animate={{
              x: fScatterX,
              y: fScatterY,
              rotate: fRot,
              scale: isTableHovered ? 1.05 : 1,
              zIndex: isTableHovered ? 10 : 2,
            }}
            transition={{
              opacity: { duration: 0.5, delay: row * 0.04 + col * 0.02 },
              default: { type: "spring", stiffness: 120, damping: 12 }
            }}
            style={{
              gridColumn: `${f.colStart} / ${f.colEnd}`,
              gridRow: `${f.rowStart} / ${f.rowEnd}`,
              overflow: "hidden",
              position: "relative",
              cursor: "pointer",
              background: "#000",
            }}
          >
            {/*
              Tiap tile merender video yang sama, namun di-zoom 2× melalui transform scale(2)
              dan origin ditarik ke sudut yang sesuai, menjamin render yang proporsional 1:1.
            */}
            <video
              ref={(el) => { videoRefs.current[tileId] = el; }}
              src="/video/oi.mp4"
              autoPlay
              loop
              muted
              playsInline
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                display: "block",
                position: "absolute",
                top: 0,
                left: 0,
                transform: "scale(2)",
                transformOrigin: `${f.objectPositionX} ${f.objectPositionY}`,
                pointerEvents: "none",
              }}
            />
          </motion.div>
        );
        continue;
      }

      const tool = tools[toolIndex % tools.length];
      toolIndex++;
      const cellKey = `cell-${row}-${col}`;

      const dx = col - centerCol;
      const dy = row - centerRow;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const angle = Math.atan2(dy, dx);
      // Increased distance for dramatic effect
      const scatterX = isTableHovered ? Math.cos(angle) * (dist * 18) : 0;
      const scatterY = isTableHovered ? Math.sin(angle) * (dist * 18) : 0;
      const rotateScatter = isTableHovered ? ((dx * dy) % 15) : 0;

      cells.push(
        <motion.div
          key={cellKey}
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          animate={{
            x: scatterX,
            y: scatterY,
            scale: isTableHovered ? 1.15 : 1,
            rotate: rotateScatter,
            zIndex: isTableHovered ? 5 : 1,
          }}
          transition={{
            opacity: { duration: 0.4, delay: (row * COLS + col) * 0.008 },
            default: { type: "spring", stiffness: 140, damping: 15 }
          }}
          style={{
            gridColumn: `${col} / ${col + 1}`,
            gridRow: `${row} / ${row + 1}`,
            aspectRatio: "1 / 1",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            padding: "12px 8px",
            background: "#FFFFFF",
            position: "relative",
            boxShadow: isTableHovered ? "0 10px 20px rgba(0,229,255,0.08)" : "none",
            cursor: "pointer",
          }}
        >
          <motion.div
            animate={{
              color: isTableHovered ? "#00E5FF" : "rgba(26, 35, 126, 0.4)",
              filter: isTableHovered ? "drop-shadow(0px 0px 4px rgba(0,229,255,0.8))" : "drop-shadow(0px 0px 0px transparent)",
            }}
          >
            <Icon name={tool.icon} />
          </motion.div>
          <motion.span
            animate={{
              color: isTableHovered ? "#1A237E" : "rgba(26, 35, 126, 0.5)",
            }}
            style={{
              fontSize: 11,
              fontWeight: 500,
              fontFamily: "'Inter', sans-serif",
              textAlign: "center",
              lineHeight: 1.3,
            }}
          >
            {tool.label}
          </motion.span>
        </motion.div>
      );
    }
  }

  return (
    <section
      style={{
        background: "#FFFFFF",
        paddingTop: 80,
        paddingBottom: 0,
        overflow: "hidden",
        fontFamily: "'Inter', sans-serif",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Georgia&display=swap');
      `}</style>

      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 32px" }}>
        {/* Header dengan layout 2 kolom seperti Hero */}
        <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-6 md:gap-12" style={{ marginBottom: 52 }}>
          {/* Kolom Kiri: Label + Title */}
          <div className="flex-1">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            >
              <p style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: 12,
                letterSpacing: "0.2em",
                textTransform: "uppercase",
                fontWeight: 700,
                background: "linear-gradient(90deg, #00E5FF, #8B5CF6)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                marginTop: 0,
                marginBottom: 16,
              }}>
                The Ecosystem
              </p>
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
              style={{
                fontFamily: "'Georgia', 'Times New Roman', serif",
                fontSize: "clamp(2.2rem, 4.5vw, 3.6rem)",
                fontWeight: 700,
                lineHeight: 1.1,
                letterSpacing: "-0.02em",
                color: "#1A237E",
                marginTop: 0,
                marginBottom: 0,
                maxWidth: "25ch",
              }}
            >
              All apps,{" "}
              <span style={{
                fontStyle: "italic",
                background: "linear-gradient(90deg, #00E5FF, #8B5CF6)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}>
                AI Agents,
              </span>
              <br />
              and humans in ClickUp
            </motion.h2>
          </div>

          {/* Kolom Kanan: Deskripsi — sejajar secara visual dengan h2 */}
          <div className="md:flex-shrink-0 md:max-w-[290px] md:mt-[30px]">
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: "13px",
                lineHeight: 1.6,
                color: "rgba(26, 35, 126, 0.6)",
                marginTop: 0,
                marginBottom: 0,
                textAlign: "right",
              }}
            >
              100+ agents to replace fragmented software &amp; maximize human productivity.
            </motion.p>
          </div>
        </div>

        {/* Grid dengan garis luar blur, "unfinished" table effect */}
        <div style={{
          position: "relative",
          width: "120%",
          marginLeft: "-10%",
          WebkitMaskImage: "linear-gradient(to right, transparent 0%, black 15%, black 85%, transparent 100%)",
          maskImage: "linear-gradient(to right, transparent 0%, black 15%, black 85%, transparent 100%)",
        }}>
          <div style={{
            WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 15%, black 85%, transparent 100%)",
            maskImage: "linear-gradient(to bottom, transparent 0%, black 15%, black 85%, transparent 100%)",
          }}>
            <div
              onMouseEnter={() => setIsTableHovered(true)}
              onMouseLeave={() => setIsTableHovered(false)}
              style={{
                position: "relative",
                display: "grid",
                gridTemplateColumns: `repeat(${COLS}, 1fr)`,
                gap: 1,
                background: "rgba(26, 35, 126, 0.05)",
                padding: 1,
                borderRadius: 0,
              }}
            >
              <SVGElectricGrid isHovered={isTableHovered} cols={COLS} rows={ROWS} />
              {cells}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default GuidedUI;