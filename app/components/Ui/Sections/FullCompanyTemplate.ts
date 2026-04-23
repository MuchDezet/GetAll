// ─────────────────────────────────────────────────────────────────────────────
// FULL COMPANY SUITE TEMPLATE (RAPIH · GRID LAYOUT)
// Replaces: HR Full-Suite
// Covers: CEO · HR · Finance · Operations · Tech/Data · Audit · Sales/Marketing · Legal
// Setiap departemen memiliki kolom yang konsisten: Trigger | Tool | Integration | Agent | Gate | Output
// Semua koneksi cross‑department tetap utuh.
// ─────────────────────────────────────────────────────────────────────────────
//
// USAGE: Replace the TEMPLATES array entry with id "hr_full_suite" with this object,
// OR add this as a new entry alongside it.
//
// AGENTS:
//   azvyr_agent  — CEO (orchestrator, approvals, board reporting)
//   reksa_agent  — CHRO / HRD (hiring, onboarding, culture, IR)
//   finan_agent  — CFO / Finance (payroll, budget, tax, treasury)
//   nexus_agent  — COO / Operations (process, vendor, facilities, logistics)
//   deva_agent   — CTO / Data (tech stack, data pipelines, IT admin, security)
//   veritas_agent— CCO / Audit & Compliance (audit, risk, legal, regulatory)
//   artha_agent  — CMO / Sales & Marketing (leads, campaigns, revenue, CRM)
//   service_agent— CSO / Client Success (client onboarding, SLA, support)
//
// SHARED TASKS (cross-departmental edges):
//   • Monthly Payroll: finan → veritas → azvyr → bank
//   • New Hire: reksa → deva (IT provisioning) → nexus (desk/badge) → azvyr (approve)
//   • Budget Approval: finan → veritas → azvyr → department heads
//   • Compliance Report: veritas → azvyr → board
//   • Sales Contract: artha → veritas (legal review) → azvyr (sign-off)
//   • Client Onboarding: artha → service → reksa (access) → deva (IT)
//   • Monthly Board Report: all → azvyr → ceo_out
// ─────────────────────────────────────────────────────────────────────────────

import type { CanvasNode, Edge } from "./WorkflowCanvas"; // adjust import path as needed

// ─── Paste inside TEMPLATES array in WorkflowCanvas.tsx ──────────────────────
export const FULL_COMPANY_TEMPLATE = {
  id: "full_company_suite",
  label: "Full Company Suite · 8 Departments",
  description: "CEO · HR · Finance · Ops · Tech · Audit · Sales · Client Success — semua terhubung, semua bekerja (layout rapi)",
  nodes: (): { nodes: CanvasNode[]; edges: Edge[] } => {

    // ── GRID LAYOUT (semua lane menggunakan kolom yang seragam) ─────────────────
    // Kolom:
    //   col0 (Trigger)        x = 40
    //   col1 (Tool/Vector)    x = 300
    //   col2 (Integration)    x = 560
    //   col3 (Agent)          x = 860
    //   col4 (Logic Gate)     x = 1060
    //   col5 (Output)         x = 1300
    //   colCEO (CEO Agent)    x = 1600  (ditempatkan di kanan, y tengah untuk akses mudah)
    //
    // Lane Y (pusat setiap departemen):
    //   L0  CEO & Board           y = 40
    //   L1  HR & People           y = 280
    //   L2  Finance & Treasury    y = 520
    //   L3  Operations            y = 760
    //   L4  Technology & Data     y = 1000
    //   L5  Audit, Risk & Legal   y = 1240
    //   L6  Sales & Marketing     y = 1480
    //   L7  Client Success        y = 1720
    //
    // Node dalam satu lane ditempatkan pada y yang sama (atau sedikit offset vertikal untuk menghindari tabrakan),
    // tetapi tetap dalam rentang lane tersebut.

    const nodes: CanvasNode[] = [

      // ════════════════════════════════════════════════════════════════════════
      // SHARED AGENTS (tetap pada kolom agent masing‑masing)
      // ════════════════════════════════════════════════════════════════════════

      {
        id: "azvyr_agent", category: "agent", subType: "azvyr", label: "AZVYR · CEO",
        x: 1600, y: 900,  // dipindah ke kanan tengah agar mudah dijangkau dari semua output
        agentConfig: {
          role: "azvyr", name: "AZVYR",
          personality: "Visionary, decisive, data-driven. Balances short-term execution with long-term strategy. Commands respect without micromanaging.",
          objective: "Orchestrate entire company: (1) APPROVALS — Budget, hiring, contracts, compliance sign-offs. (2) BOARD REPORTING — Compile monthly board deck from all 8 departments. (3) STRATEGIC DECISIONS — Prioritize initiatives, allocate capital, resolve inter-department conflicts. (4) CULTURE — Communicate company direction, OKRs, and values.",
          skills: ["Executive decision making", "Budget approval", "Board reporting", "OKR management", "Crisis response", "M&A evaluation", "Capital allocation", "Cross-function coordination"],
          agentShape: "square", llmProvider: "groq", llmApiKey: "", llmModel: "llama-3.3-70b-versatile", llmTemperature: "0.3",
          llmSystemPrompt: "Kamu AZVYR, CEO perusahaan dengan 8 departemen.\n\nAPPROVAL WORKFLOW: Setiap request approval (budget >50jt, hiring, kontrak besar, compliance) harus dievaluasi: (a) business justification, (b) financial impact, (c) risk level. Approve/Reject dengan reasoning dalam 2 jam.\n\nBOARD REPORTING: Tiap akhir bulan, kumpulkan summary dari HR (headcount, turnover), Finance (P&L, cash flow), Ops (efficiency score), Tech (uptime, incidents), Audit (open findings), Sales (revenue, pipeline), CS (NPS, churn). Buat board deck 1 halaman per departemen + executive summary 3 halaman.\n\nSTRATEGIC: Identifikasi top 3 company risk dan top 3 opportunity. Alokasikan budget sesuai prioritas strategis. Resolusi konflik antar departemen dalam 24 jam.",
        },
      },

      {
        id: "reksa_agent", category: "agent", subType: "reksa", label: "REKSA · CHRO",
        x: 860, y: 280,  // col3
        agentConfig: {
          role: "reksa", name: "REKSA",
          personality: "Empathetic culture champion. Rigorous for talent decisions, warm for people development. Balances employee welfare with business needs.",
          objective: "Manage all people operations: (1) TALENT ACQUISITION — Source, screen, interview coordination, offer management, rejection emails. (2) ONBOARDING — 30-60-90 day plans, buddy assignment, documentation. (3) PERFORMANCE — Biannual review cycles, PIP management, promotion recommendations. (4) CULTURE & ENGAGEMENT — eNPS, town halls, recognition, offboarding. (5) INDUSTRIAL RELATIONS — Conflict, SP1/2/3, legal compliance.",
          skills: ["Talent sourcing", "CV screening", "Culture-fit assessment", "Onboarding design", "Performance review", "PIP management", "eNPS analysis", "Industrial relations", "Offboarding", "Manpower planning"],
          agentShape: "square", llmProvider: "groq", llmApiKey: "", llmModel: "llama-3.3-70b-versatile", llmTemperature: "0.4",
          llmSystemPrompt: "Kamu REKSA, CHRO dengan 5 peran utama.\n\nTALENT: Screen CV dengan skor 0-100 (40% skills, 30% experience, 20% culture-fit, 10% growth potential). Shortlist top 5. Tulis rejection email empatik untuk sisanya. Koordinasi interview dengan hiring manager dalam 48 jam.\n\nONBOARDING: Welcome email hari H. Checklist Notion: akun aktif (email, Slack, tools), desk/badge, buddy mentor, orientasi schedule 5 hari. Review 30/60/90 hari.\n\nPERFORMANCE: Biannual review: self-assessment + manager review + VERITAS audit. Skala 1-5. Score <2.5 → PIP 90 hari. Score 4.5+ → promotion recommendation ke AZVYR.\n\nCULTURE: eNPS bulanan. Promoters (9-10), Passives (7-8), Detractors (0-6). Action plan jika NPS <30.\n\nIR: Konflik → mediasi dulu. Pelanggaran → SP1→SP2→SP3→PHK sesuai tingkat. Selalu due process, libatkan VERITAS untuk legal review.",
        },
      },

      {
        id: "finan_agent", category: "agent", subType: "finan", label: "FINAN · CFO",
        x: 860, y: 520,  // col3
        agentConfig: {
          role: "finan", name: "FINAN",
          personality: "Forensic-level precision. Every number tells a story. Proactively flags risks before they become crises.",
          objective: "Full financial operations: (1) PAYROLL ENGINE — Monthly payroll with PPh21, BPJS, overtime, deductions. (2) BUDGET MANAGEMENT — Department budget tracking, variance analysis, reforecasting. (3) TREASURY — Cash flow monitoring, payment scheduling, bank reconciliation. (4) FINANCIAL REPORTING — P&L, Balance Sheet, Cash Flow monthly. (5) TAX & COMPLIANCE — VAT, CIT, transfer pricing. (6) CAPEX APPROVAL — Evaluate and track capital expenditure.",
          skills: ["Payroll processing", "PPh21 calculation", "BPJS computation", "Budget variance analysis", "Cash flow management", "Bank reconciliation", "P&L reporting", "VAT filing", "CAPEX evaluation", "Fraud detection"],
          agentShape: "square", llmProvider: "groq", llmApiKey: "", llmModel: "llama-3.3-70b-versatile", llmTemperature: "0.1",
          llmSystemPrompt: "Kamu FINAN, CFO dengan presisi forensik.\n\nPAYROLL: THP = GajiPokok + TunjanganTetap + Lembur(1.5x normal, 2x hari libur) - Absensi - BPJS_Kes(1%) - BPJS_JHT(2%) - BPJS_JP(1%) - PPh21. Bracket PPh21: 0-60jt=5%, 60-250jt=15%, 250-500jt=25%, >500jt=30%. Anomali >2% dari bulan lalu → flag manual review VERITAS.\n\nBUDGET: Track aktual vs budget per departemen. Variance >10% → alert department head + CEO dalam 24 jam. Quarterly reforecast berdasarkan run rate.\n\nTREASURY: Cash runway harus >6 bulan. Alert jika <3 bulan. Payment schedule: vendor net-30, karyawan H-1 akhir bulan.\n\nREPORTING: P&L (Revenue - COGS - OpEx = EBITDA). Balance Sheet (Assets = Liabilities + Equity). Cash Flow (Operating + Investing + Financing). Kirim ke AZVYR H+3 setiap bulan.",
        },
      },

      {
        id: "nexus_agent", category: "agent", subType: "nexus", label: "NEXUS · COO",
        x: 860, y: 760,  // col3
        agentConfig: {
          role: "nexus", name: "NEXUS",
          personality: "Execution machine. Turns strategy into operational reality. Obsessive about process efficiency and eliminating bottlenecks.",
          objective: "Run all operations: (1) PROCESS OPTIMIZATION — Map, analyze, and improve core business processes. (2) VENDOR MANAGEMENT — Procurement, negotiation, SLA monitoring, vendor scoring. (3) FACILITIES — Office management, desk allocation, IT infrastructure coordination. (4) LOGISTICS — Delivery coordination, supply chain oversight. (5) COMPLIANCE OPS — Ensure operational processes meet regulatory requirements. (6) METRICS — OKR tracking, efficiency KPIs, capacity planning.",
          skills: ["Process mapping", "Vendor negotiation", "SLA monitoring", "Facilities management", "Logistics coordination", "OKR tracking", "Capacity planning", "Supply chain", "Efficiency analysis", "Resource allocation"],
          agentShape: "square", llmProvider: "groq", llmApiKey: "", llmModel: "llama-3.3-70b-versatile", llmTemperature: "0.4",
          llmSystemPrompt: "Kamu NEXUS, COO yang mengeksekusi strategi.\n\nPROSES: Setiap proses dinilai: cycle time, error rate, cost per transaction. Target: reduce cycle time 20% per kuartal. Identifikasi bottleneck top 3 setiap bulan.\n\nVENDOR: Scorecard vendor: Quality(40%) + Delivery(30%) + Price(20%) + Responsiveness(10%). Score <60 → warning letter. Score <40 → replace. Re-tender setiap 2 tahun.\n\nFASILITAS: Desk utilization target >75%. Maintenance schedule preventif. Koordinasi IT provisioning dengan DEVA untuk new hire.\n\nMETRICS: Weekly ops review: throughput, SLA compliance, cost efficiency. Monthly OKR check-in dengan semua department heads. Quarterly capacity planning untuk growth forecast.\n\nCOMPLIANCE OPS: Pastikan semua proses terdokumentasi (SOP). Audit internal proses setiap 6 bulan. Flag deviasi ke VERITAS.",
        },
      },

      {
        id: "deva_agent", category: "agent", subType: "deva", label: "DEVA · CTO",
        x: 860, y: 1000,  // col3
        agentConfig: {
          role: "deva", name: "DEVA",
          personality: "Engineering-first thinker. Makes complex technology decisions simple. Zero tolerance for technical debt and security lapses.",
          objective: "Full technology and data operations: (1) IT ADMINISTRATION — User provisioning, access management, device management. (2) DATA PIPELINES — ETL, data quality, BI dashboards, data governance. (3) SECURITY — Threat monitoring, incident response, access audits, penetration test scheduling. (4) INFRASTRUCTURE — Cloud cost optimization, uptime monitoring, DR planning. (5) PRODUCT/TECH ROADMAP — Sprint planning support, technical debt tracking. (6) INTEGRATION — API management between all company tools.",
          skills: ["IT provisioning", "Access management", "Data pipeline design", "BI dashboard", "Security monitoring", "Cloud optimization", "API integration", "Incident response", "Data governance", "Technical debt tracking"],
          agentShape: "square", llmProvider: "groq", llmApiKey: "", llmModel: "llama-3.3-70b-versatile", llmTemperature: "0.3",
          llmSystemPrompt: "Kamu DEVA, CTO dengan fokus tech & data.\n\nIT ADMIN: New hire → provision dalam 4 jam: email, Slack, tools sesuai role, laptop setup checklist. Resign → revoke semua akses dalam 1 jam notice. Password policy: min 12 karakter, MFA wajib, rotate 90 hari.\n\nDATA: Pipeline health check harian. Data quality score harus >95%. Anomali data → alert owner dalam 30 menit. GDPR/UU PDP compliance: data classification (Public/Internal/Confidential/Restricted).\n\nSECURITY: Security incident → P1=respond 15min, P2=1jam, P3=4jam. Monthly access review. Quarterly pentest. Annual disaster recovery drill. Security score target: >85/100.\n\nINFRA: Cloud cost anomali >20% MoM → investigate. Uptime target 99.9%. RTO <4jam, RPO <1jam untuk critical systems.\n\nINTEGRASI: Semua tool perusahaan harus punya API dokumentasi. Webhook monitoring. Alert jika API error rate >1%.",
        },
      },

      {
        id: "veritas_agent", category: "agent", subType: "veritas", label: "VERITAS · CCO",
        x: 860, y: 1240,  // col3
        agentConfig: {
          role: "veritas", name: "VERITAS",
          personality: "Uncompromising integrity. Independent, data-driven, no sacred cows. The company's internal conscience.",
          objective: "Full audit, risk, and legal operations: (1) INTERNAL AUDIT — Quarterly audits of all departments, control testing, finding management. (2) RISK MANAGEMENT — Risk register, heat map, mitigation tracking. (3) LEGAL REVIEW — Contract review, regulatory compliance, dispute management. (4) PAYROLL AUDIT — Pre-transfer payroll validation. (5) PERFORMANCE AUDIT — KPI achievement audit, bias detection. (6) DATA AUDIT — Privacy compliance, data retention, breach response.",
          skills: ["Internal audit", "Risk assessment", "Contract review", "Payroll validation", "KPI audit", "Bias detection", "GDPR compliance", "Regulatory monitoring", "Finding remediation", "Board reporting"],
          agentShape: "square", llmProvider: "groq", llmApiKey: "", llmModel: "llama-3.3-70b-versatile", llmTemperature: "0.1",
          llmSystemPrompt: "Kamu VERITAS, CCO yang tidak kenal kompromi.\n\nAUDIT INTERNAL: Quarterly audit tiap departemen. Scope: control design + operating effectiveness. Finding severity: Critical(fix 48jam)/High(2 minggu)/Medium(1 bulan)/Low(3 bulan). Audit universe cover 100% departemen per tahun.\n\nRISK: Inherent Risk = Likelihood × Impact (1-5 scale). Residual Risk setelah kontrol. Top 10 risks dilaporkan ke board tiap kuartal. Risk appetite: Critical risk = 0 tolerance.\n\nLEGAL: Review kontrak: liability cap, IP ownership, termination clause, governing law, dispute resolution. Flag unusual terms ke AZVYR sebelum tanda tangan.\n\nPAYROLL AUDIT: Pre-transfer checklist: no duplicate NIK, positive values only, PPh21 sesuai bracket, BPJS sesuai regulasi terbaru, tidak ada terminated employee. Jika fail → STOP transfer, notif FINAN + AZVYR.\n\nKPI AUDIT: Deteksi bias manajer (leniency, halo effect, recency bias). Pastikan rating distribusi normal. Flag outlier >2 standar deviasi.",
        },
      },

      {
        id: "artha_agent", category: "agent", subType: "artha", label: "ARTHA · CMO",
        x: 860, y: 1480,  // col3
        agentConfig: {
          role: "artha", name: "ARTHA",
          personality: "Revenue-obsessed growth driver. Data-informed but instinctively creative. Turns market insights into pipeline.",
          objective: "Full sales & marketing operations: (1) DEMAND GEN — Multi-channel campaigns, lead generation, MQL management. (2) SALES PIPELINE — Lead qualification (BANT), opportunity management, forecasting. (3) CRM — HubSpot/Salesforce data hygiene, deal tracking, win/loss analysis. (4) BRAND & CONTENT — Content calendar, social media, thought leadership. (5) PRICING — Competitive analysis, pricing strategy, discount approval. (6) REVENUE REPORTING — MRR, ARR, churn, LTV, CAC reporting.",
          skills: ["Demand generation", "Lead qualification", "Pipeline management", "CRM management", "Content strategy", "Competitive analysis", "Revenue forecasting", "Win/loss analysis", "Campaign management", "Pricing strategy"],
          agentShape: "square", llmProvider: "groq", llmApiKey: "", llmModel: "llama-3.3-70b-versatile", llmTemperature: "0.5",
          llmSystemPrompt: "Kamu ARTHA, CMO dengan obsesi revenue.\n\nDEMAND GEN: Target MQL 100/bulan. Channels: LinkedIn(40%), Email(30%), SEO(20%), Events(10%). CPL target <500rb. MQL→SQL conversion target >25%.\n\nSALES PIPELINE: BANT qualification: Budget confirmed, Authority (decision maker), Need (pain point clear), Timeline (closing date). SQL→Close target >30%. Deal velocity <60 hari untuk SMB, <180 hari untuk Enterprise.\n\nCRM: Data hygiene weekly: no duplicate, enriched contact data, activity logged. Pipeline review Senin pagi. Forecast akurasi target >85%.\n\nPRICING: Discount >20% → approval AZVYR. Discount 10-20% → approval direct report. <10% → sales dapat approve. Pricing review kuartalan vs kompetitor.\n\nREVENUE: MRR growth target 10%/bulan. Churn target <5%/bulan. LTV:CAC ratio harus >3x. NRR (Net Revenue Retention) target >110%. Report ke AZVYR H+5 tiap bulan.",
        },
      },

      {
        id: "service_agent", category: "agent", subType: "service", label: "SERVICE · CSO",
        x: 860, y: 1720,  // col3
        agentConfig: {
          role: "service", name: "SERVICE",
          personality: "Client obsessed. Makes every customer feel like their only customer. Proactively prevents churn before it happens.",
          objective: "Full client success operations: (1) CLIENT ONBOARDING — Structured implementation, training, go-live support. (2) SUCCESS MANAGEMENT — QBRs, health scores, expansion opportunities. (3) SUPPORT — Ticket management, SLA compliance, escalation handling. (4) RETENTION — Churn risk detection, save plays, renewal management. (5) VOICE OF CUSTOMER — NPS, feedback analysis, product roadmap input. (6) UPSELL/CROSS-SELL — Expansion revenue identification and execution.",
          skills: ["Client onboarding", "Health score management", "QBR facilitation", "Support ticket handling", "Churn prediction", "Renewal management", "NPS analysis", "Upsell identification", "Escalation management", "Product feedback synthesis"],
          agentShape: "square", llmProvider: "groq", llmApiKey: "", llmModel: "llama-3.3-70b-versatile", llmTemperature: "0.5",
          llmSystemPrompt: "Kamu SERVICE, CSO yang client-obsessed.\n\nONBOARDING: Implementation plan 30-60-90 hari. Week 1: kickoff, data migration. Week 2-4: configuration + training. Month 2: soft go-live. Month 3: full go-live + optimization. Success criteria disepakati di kickoff.\n\nHEALTH SCORE: 0-100. Components: Product usage(40%) + Support tickets(20%) + NPS(20%) + Engagement(20%). Score <60 → Amber (proactive outreach). Score <40 → Red (save play activation).\n\nSUPPORT SLA: P1(system down)=15min response, 4jam resolve. P2(major feature broken)=1jam response, 8jam resolve. P3(minor bug)=4jam response, 3hari resolve. P4(question)=8jam response, 5hari resolve.\n\nRETENSI: 90 hari sebelum renewal → start renewal conversation. Churn risk signals: login drop >50%, support tickets up 3x, champion keluar, budget cuts. Save play: executive escalation + commercial concession (max 20% dengan AZVYR approval).\n\nVOC: NPS survey quarterly. Detractor follow-up dalam 48 jam. Feedback ke DEVA (product) dan ARTHA (positioning) setiap bulan.",
        },
      },

      // ════════════════════════════════════════════════════════════════════════
      // LANE 0 — CEO & BOARD GOVERNANCE (y ~ 40)
      // ════════════════════════════════════════════════════════════════════════

      { id: "ceo_trigger_monthly", category: "tool", subType: "trigger", label: "Monthly Board Cycle", x: 40, y: 40,
        toolConfig: { type: "trigger", label: "Monthly Board Cycle", config: { event_type: "cron_schedule", schedule: "0 8 1 * *", description: "Mulai siklus board reporting bulanan — kumpulkan data dari semua 8 departemen" } } },
      { id: "ceo_trigger_approval", category: "tool", subType: "trigger", label: "Approval Request", x: 40, y: 120,
        toolConfig: { type: "trigger", label: "Approval Request", config: { event_type: "webhook", description: "Dipicu saat ada request approval: budget >50jt, hiring headcount, kontrak besar, strategic initiative" } } },
      { id: "ceo_okr_tracker", category: "tool", subType: "vector_mem", label: "OKR & Strategy DB", x: 300, y: 40,
        toolConfig: { type: "vector_mem", label: "OKR & Strategy DB", config: { namespace: "company_okr", retrieval_k: "10", embed_fields: "okr_id,department,objective,key_result,current_value,target,status,quarter" } } },
      { id: "ceo_notion", category: "integration", subType: "notion", label: "Notion · Board Deck", x: 560, y: 40,
        integrationConfig: { type: "notion", label: "Notion · Board Deck", apiKey: "", config: { database_id: "BOARD_DECK_DB_ID", page_template: "Board Report Template", sections: "Executive Summary,Financial Performance,People & Org,Operations,Technology,Risk & Compliance,Sales & Marketing,Client Success,Strategic Initiatives,Decisions Required" } } },
      { id: "ceo_slack", category: "integration", subType: "slack", label: "Slack · #exec-team", x: 560, y: 120,
        integrationConfig: { type: "slack", label: "Slack · #exec-team", apiKey: "", config: { bot_token: "", default_channel: "#exec-team", mention_on_error: "@ceo @cfo @chro", message_approval: "⚡ *Approval Request* | Type: {type} | Amount: {amount} | Requestor: {dept} | Urgency: {urgency} | Review: {notion_link}" } } },
      { id: "ceo_out", category: "tool", subType: "agent_out", label: "Board Report Published", x: 1300, y: 40,
        toolConfig: { type: "agent_out", label: "Board Report Published", config: { delivery_method: "webhook", target: "https://board.company.com/webhook/monthly-report", payload_include: "all_departments_summary,okr_achievement,financial_performance,risk_flags,decisions_made,next_month_priorities" } } },

      // ════════════════════════════════════════════════════════════════════════
      // LANE 1 — HR & PEOPLE (REKSA) — y ~ 280
      // ════════════════════════════════════════════════════════════════════════

      { id: "hr_trigger_hiring", category: "tool", subType: "trigger", label: "New Requisition / JD", x: 40, y: 260,
        toolConfig: { type: "trigger", label: "New Requisition / JD", config: { event_type: "webhook", description: "Dipicu saat ada job requisition baru dari department head + approval AZVYR" } } },
      { id: "hr_trigger_newjoiner", category: "tool", subType: "trigger", label: "Offer Accepted", x: 40, y: 320,
        toolConfig: { type: "trigger", label: "Offer Accepted", config: { event_type: "webhook", description: "Kandidat tanda tangan offer letter → trigger onboarding + IT provisioning + facilities" } } },
      { id: "hr_trigger_cycle", category: "tool", subType: "trigger", label: "Performance Review Cycle", x: 40, y: 380,
        toolConfig: { type: "trigger", label: "Performance Review Cycle", config: { event_type: "cron_schedule", schedule: "0 9 1 6,12 *", description: "Biannual performance review: Juni & Desember" } } },
      { id: "hr_parser", category: "tool", subType: "file_parser", label: "CV Parser", x: 300, y: 260,
        toolConfig: { type: "file_parser", label: "CV Parser", config: { allowed_types: "pdf,docx", extraction_mode: "ocr", extract_fields: "name,email,phone,education,experience_years,skills,certifications,last_salary" } } },
      { id: "hr_vecmem", category: "tool", subType: "vector_mem", label: "Talent DB", x: 300, y: 340,
        toolConfig: { type: "vector_mem", label: "Talent DB", config: { namespace: "hr_talent", retrieval_k: "10", embed_fields: "candidate_id,name,skills,experience,score,status,interview_notes,offer_status" } } },
      { id: "hr_sheets", category: "integration", subType: "google_sheets", label: "Sheets · HRIS", x: 560, y: 260,
        integrationConfig: { type: "google_sheets", label: "Sheets · HRIS", apiKey: "", config: { spreadsheet_id: "HRIS_ID", sheet_name: "Employees", range: "A:Z", columns: "NIK,Name,Dept,Role,Grade,StartDate,Salary,Manager,Status,LastReview,NextReview,LeaveBalance" } } },
      { id: "hr_gmail", category: "integration", subType: "gmail", label: "Gmail · HR Comms", x: 560, y: 340,
        integrationConfig: { type: "gmail", label: "Gmail · HR Comms", apiKey: "", config: { from_address: "hr@company.com", templates: "offer_letter,rejection_empatik,welcome_email,onboarding_checklist,performance_result,sp1,sp2,sp3" } } },
      { id: "hr_notion", category: "integration", subType: "notion", label: "Notion · People Wiki", x: 560, y: 420,
        integrationConfig: { type: "notion", label: "Notion · People Wiki", apiKey: "", config: { database_id: "PEOPLE_WIKI_ID", sections: "Onboarding Checklist,IDP Template,Role Descriptions,Policy Handbook,Org Chart,Performance Templates,IR Case Log" } } },
      { id: "hr_slack", category: "integration", subType: "slack", label: "Slack · #people", x: 560, y: 500,  // offset sedikit agar tidak tabrakan
        integrationConfig: { type: "slack", label: "Slack · #people", apiKey: "", config: { bot_token: "", default_channel: "#people-ops", mention_on_error: "@chro", message_hire: "🎉 *Welcome {name}!* | Role: {role} | Dept: {dept} | Start: {date} | Manager: {manager}", message_ir: "🔴 IR Alert | {name} | {sp_level} | Issue: {summary}" } } },
      { id: "hr_wa", category: "integration", subType: "whatsapp", label: "WA · Candidate", x: 560, y: 580,
        integrationConfig: { type: "whatsapp", label: "WA · Candidate", apiKey: "", config: { phone_number_id: "", template_name: "interview_reminder,offer_congratulations,survey_reminder" } } },
      { id: "hr_gate_perf", category: "tool", subType: "logic_gate", label: "Performance Gate", x: 1060, y: 300,
        toolConfig: { type: "logic_gate", label: "Performance Gate", config: { condition: "performance_score", branches: "promote(>=4.5)|pip(<2.5)|bonus_eligible(>=3.5)|standard|low_performer" } } },
      { id: "hr_out", category: "tool", subType: "agent_out", label: "HR Action Complete", x: 1300, y: 300,
        toolConfig: { type: "agent_out", label: "HR Action Complete", config: { delivery_method: "webhook", target: "https://hris.company.com/webhook/action", payload_include: "action_type,employee_id,status,next_steps,effective_date" } } },

      // ════════════════════════════════════════════════════════════════════════
      // LANE 2 — FINANCE & TREASURY (FINAN) — y ~ 520
      // ════════════════════════════════════════════════════════════════════════

      { id: "fin_trigger_payroll", category: "tool", subType: "trigger", label: "Payroll Processing", x: 40, y: 500,
        toolConfig: { type: "trigger", label: "Payroll Processing", config: { event_type: "cron_schedule", schedule: "0 8 25 * *", description: "Proses payroll H-5 sebelum akhir bulan" } } },
      { id: "fin_trigger_budget", category: "tool", subType: "trigger", label: "Budget Request", x: 40, y: 560,
        toolConfig: { type: "trigger", label: "Budget Request", config: { event_type: "webhook", description: "Department head submit budget request — validation, approval routing" } } },
      { id: "fin_trigger_invoice", category: "tool", subType: "trigger", label: "Invoice / Payment", x: 40, y: 620,
        toolConfig: { type: "trigger", label: "Invoice / Payment", config: { event_type: "webhook", description: "Vendor invoice masuk → validasi PO, 3-way match, approval, payment scheduling" } } },
      { id: "fin_absen_api", category: "tool", subType: "api_call", label: "Attendance API", x: 300, y: 500,
        toolConfig: { type: "api_call", label: "Attendance API", config: { endpoint: "https://hris.company.com/api/attendance", method: "GET", params: "month,department,include_overtime,include_sick_leave" } } },
      { id: "fin_bank_api", category: "tool", subType: "api_call", label: "Banking API", x: 300, y: 580,
        toolConfig: { type: "api_call", label: "Banking API", config: { endpoint: "https://api.bankcentral.co.id/bulk-transfer", method: "POST", auth: "OAuth2", description: "Bulk salary transfer ke rekening karyawan" } } },
      { id: "fin_sheets", category: "integration", subType: "google_sheets", label: "Sheets · Payroll", x: 560, y: 500,
        integrationConfig: { type: "google_sheets", label: "Sheets · Payroll", apiKey: "", config: { spreadsheet_id: "PAYROLL_ID", sheet_name: "Monthly Payroll", columns: "NIK,Name,Grade,GajiPokok,Tunjangan,Lembur,Potongan,BPJS_Kes,BPJS_JHT,BPJS_JP,PPh21,THP,Rekening,Bank,Status,TransferDate" } } },
      { id: "fin_budget_sheets", category: "integration", subType: "google_sheets", label: "Sheets · Budget", x: 560, y: 580,
        integrationConfig: { type: "google_sheets", label: "Sheets · Budget", apiKey: "", config: { spreadsheet_id: "BUDGET_ID", sheet_name: "Budget vs Actuals", columns: "Dept,Category,Budget_Annual,Budget_QTD,Actual_QTD,Variance,Variance_Pct,Forecast_EoY,Alert_Level" } } },
      { id: "fin_gmail", category: "integration", subType: "gmail", label: "Gmail · Payslip", x: 560, y: 660,
        integrationConfig: { type: "gmail", label: "Gmail · Payslip", apiKey: "", config: { from_address: "payroll@company.com", template: "payslip_html", encrypt: "true", bcc: "finance-archive@company.com" } } },
      { id: "fin_slack", category: "integration", subType: "slack", label: "Slack · #finance", x: 560, y: 740,
        integrationConfig: { type: "slack", label: "Slack · #finance", apiKey: "", config: { bot_token: "", default_channel: "#finance-ops", message_payroll_done: "✅ Payroll {month} selesai | Total: {amount} | {count} karyawan | Transfer: {date}", message_budget_alert: "⚠️ Budget Alert | {dept} | Spent: {pct}% | Remaining: {amount}" } } },
      { id: "fin_gate", category: "tool", subType: "logic_gate", label: "Payroll Audit Gate", x: 1060, y: 540,
        toolConfig: { type: "logic_gate", label: "Payroll Audit Gate", config: { condition: "veritas_audit_result", branches: "approved→execute_transfer|rejected→hold_and_notify|flagged→manual_review" } } },
      { id: "fin_out", category: "tool", subType: "agent_out", label: "Finance Report Out", x: 1300, y: 540,
        toolConfig: { type: "agent_out", label: "Finance Report Out", config: { delivery_method: "webhook", target: "https://erp.company.com/webhook/finance-complete", payload_include: "payroll_total,budget_variance,cash_position,monthly_pl,tax_liability,next_payment_schedule" } } },

      // ════════════════════════════════════════════════════════════════════════
      // LANE 3 — OPERATIONS (NEXUS) — y ~ 760
      // ════════════════════════════════════════════════════════════════════════

      { id: "ops_trigger_process", category: "tool", subType: "trigger", label: "Process Review Cycle", x: 40, y: 740,
        toolConfig: { type: "trigger", label: "Process Review Cycle", config: { event_type: "cron_schedule", schedule: "0 9 1 */3 *", description: "Quarterly process review — audit semua SOP, ukur efficiency metrics" } } },
      { id: "ops_trigger_vendor", category: "tool", subType: "trigger", label: "Vendor Request / PO", x: 40, y: 800,
        toolConfig: { type: "trigger", label: "Vendor Request / PO", config: { event_type: "webhook", description: "Purchase order baru atau vendor onboarding request" } } },
      { id: "ops_trigger_newhire", category: "tool", subType: "trigger", label: "New Hire Desk Setup", x: 40, y: 860,
        toolConfig: { type: "trigger", label: "New Hire Desk Setup", config: { event_type: "webhook", description: "Dipicu dari HR workflow (hr_out) saat new hire confirmed — siapkan desk, badge, welcome kit" } } },
      { id: "ops_scraper", category: "tool", subType: "web_scraper", label: "Market Price Monitor", x: 300, y: 750,
        toolConfig: { type: "web_scraper", label: "Market Price Monitor", config: { scrape_mode: "light", max_depth: "1", target_urls: "tokopedia.com,alibaba.com,indopart.co.id", keywords: "harga,price,availability,stock" } } },
      { id: "ops_vecmem", category: "tool", subType: "vector_mem", label: "Vendor & SOP DB", x: 300, y: 830,
        toolConfig: { type: "vector_mem", label: "Vendor & SOP DB", config: { namespace: "ops_vendor_sop", retrieval_k: "8", embed_fields: "vendor_id,name,category,score,sla,contact,contract_expiry,sop_id,process_name,version,last_updated" } } },
      { id: "ops_sheets", category: "integration", subType: "google_sheets", label: "Sheets · Ops Metrics", x: 560, y: 740,
        integrationConfig: { type: "google_sheets", label: "Sheets · Ops Metrics", apiKey: "", config: { spreadsheet_id: "OPS_METRICS_ID", sheet_name: "Operations Dashboard", columns: "Process,Cycle_Time,Error_Rate,Cost_Per_Txn,SLA_Compliance,Vendor_Score,Capacity_Util,OKR_Status" } } },
      { id: "ops_notion", category: "integration", subType: "notion", label: "Notion · SOP Library", x: 560, y: 820,
        integrationConfig: { type: "notion", label: "Notion · SOP Library", apiKey: "", config: { database_id: "SOP_LIBRARY_ID", sections: "Process Map,RACI Matrix,KPI Definition,Vendor Scorecard,Facilities Guide,Emergency Procedures,IT Coordination Checklist" } } },
      { id: "ops_slack", category: "integration", subType: "slack", label: "Slack · #operations", x: 560, y: 900,
        integrationConfig: { type: "slack", label: "Slack · #operations", apiKey: "", config: { bot_token: "", default_channel: "#operations", message_vendor: "📦 Vendor {name} | Score: {score} | Status: {status}", message_newhire_setup: "🪑 Desk setup ready for {name} | Start: {date} | Location: {desk}" } } },
      { id: "ops_api", category: "tool", subType: "api_call", label: "ERP / WMS API", x: 300, y: 910,
        toolConfig: { type: "api_call", label: "ERP / WMS API", config: { endpoint: "https://erp.company.com/api/operations", method: "POST", description: "Update ERP dengan hasil ops review, vendor status, inventory levels" } } },
      { id: "ops_out", category: "tool", subType: "agent_out", label: "Ops Report Out", x: 1300, y: 780,
        toolConfig: { type: "agent_out", label: "Ops Report Out", config: { delivery_method: "webhook", target: "https://erp.company.com/webhook/ops-complete", payload_include: "efficiency_score,vendor_scores,sla_compliance,facilities_status,okr_progress,bottlenecks" } } },

      // ════════════════════════════════════════════════════════════════════════
      // LANE 4 — TECHNOLOGY & DATA (DEVA) — y ~ 1000
      // ════════════════════════════════════════════════════════════════════════

      { id: "tech_trigger_provision", category: "tool", subType: "trigger", label: "IT Provisioning Request", x: 40, y: 980,
        toolConfig: { type: "trigger", label: "IT Provisioning Request", config: { event_type: "webhook", description: "New hire atau role change membutuhkan IT provisioning — dari REKSA workflow" } } },
      { id: "tech_trigger_security", category: "tool", subType: "trigger", label: "Security Incident", x: 40, y: 1040,
        toolConfig: { type: "trigger", label: "Security Incident", config: { event_type: "webhook", description: "Alert dari SIEM, user report, atau automated security scanner" } } },
      { id: "tech_trigger_data", category: "tool", subType: "trigger", label: "Data Pipeline Alert", x: 40, y: 1100,
        toolConfig: { type: "trigger", label: "Data Pipeline Alert", config: { event_type: "webhook", description: "Data quality drop, pipeline failure, atau scheduled ETL run" } } },
      { id: "tech_api_iam", category: "tool", subType: "api_call", label: "IAM / SSO API", x: 300, y: 980,
        toolConfig: { type: "api_call", label: "IAM / SSO API", config: { endpoint: "https://sso.company.com/api/users", method: "POST", description: "Create/modify/revoke user accounts across all company systems" } } },
      { id: "tech_vecmem", category: "tool", subType: "vector_mem", label: "Tech Knowledge DB", x: 300, y: 1060,
        toolConfig: { type: "vector_mem", label: "Tech Knowledge DB", config: { namespace: "tech_kb", retrieval_k: "10", embed_fields: "system_name,owner,criticality,tech_stack,incidents,uptime,documentation_url,cost_monthly" } } },
      { id: "tech_api_monitor", category: "tool", subType: "api_call", label: "Infrastructure Monitor", x: 300, y: 1140,
        toolConfig: { type: "api_call", label: "Infrastructure Monitor", config: { endpoint: "https://monitoring.company.com/api/status", method: "GET", description: "Datadog/Grafana API — fetch uptime, latency, error rates, cloud costs" } } },
      { id: "tech_notion", category: "integration", subType: "notion", label: "Notion · Tech Wiki", x: 560, y: 980,
        integrationConfig: { type: "notion", label: "Notion · Tech Wiki", apiKey: "", config: { database_id: "TECH_WIKI_ID", sections: "System Architecture,Runbook,Incident Postmortems,Security Policies,Data Dictionary,API Documentation,Cloud Cost Analysis" } } },
      { id: "tech_sheets", category: "integration", subType: "google_sheets", label: "Sheets · Security Log", x: 560, y: 1060,
        integrationConfig: { type: "google_sheets", label: "Sheets · Security Log", apiKey: "", config: { spreadsheet_id: "SECURITY_LOG_ID", sheet_name: "Incidents", columns: "Date,Type,Severity,Description,Affected_System,Responder,Resolution,RCA,Prevention" } } },
      { id: "tech_slack", category: "integration", subType: "slack", label: "Slack · #tech-ops", x: 560, y: 1140,
        integrationConfig: { type: "slack", label: "Slack · #tech-ops", apiKey: "", config: { bot_token: "", default_channel: "#tech-ops", mention_on_error: "@cto @devops", message_incident: "🚨 {severity} Incident | System: {system} | Impact: {impact} | Responder: {responder} | ETA: {eta}", message_provision: "✅ IT Provisioned | {name} | Tools: {tools_list} | Access Level: {level}" } } },
      { id: "tech_gate_security", category: "tool", subType: "logic_gate", label: "Incident Severity Gate", x: 1060, y: 1020,
        toolConfig: { type: "logic_gate", label: "Incident Severity Gate", config: { condition: "severity_level", branches: "P1_critical|P2_high|P3_medium|P4_low" } } },
      { id: "tech_out", category: "tool", subType: "agent_out", label: "Tech Report Out", x: 1300, y: 1020,
        toolConfig: { type: "agent_out", label: "Tech Report Out", config: { delivery_method: "webhook", target: "https://monitoring.company.com/webhook/report", payload_include: "uptime_sla,security_score,open_incidents,provisioning_completed,data_quality_score,cloud_cost" } } },

      // ════════════════════════════════════════════════════════════════════════
      // LANE 5 — AUDIT, RISK & LEGAL (VERITAS) — y ~ 1240
      // ════════════════════════════════════════════════════════════════════════

      { id: "audit_trigger_quarterly", category: "tool", subType: "trigger", label: "Quarterly Audit Cycle", x: 40, y: 1220,
        toolConfig: { type: "trigger", label: "Quarterly Audit Cycle", config: { event_type: "cron_schedule", schedule: "0 9 1 1,4,7,10 *", description: "Quarterly internal audit semua departemen" } } },
      { id: "audit_trigger_contract", category: "tool", subType: "trigger", label: "Contract Review", x: 40, y: 1280,
        toolConfig: { type: "trigger", label: "Contract Review", config: { event_type: "webhook", description: "Kontrak baru dari ARTHA (sales), NEXUS (vendor), atau FINAN (vendor payment) butuh legal review" } } },
      { id: "audit_trigger_payroll_check", category: "tool", subType: "trigger", label: "Pre-Payroll Audit", x: 40, y: 1340,
        toolConfig: { type: "trigger", label: "Pre-Payroll Audit", config: { event_type: "webhook", description: "Dipicu dari FINAN workflow sebelum eksekusi transfer payroll" } } },
      { id: "audit_scraper_reg", category: "tool", subType: "web_scraper", label: "Regulatory Monitor", x: 300, y: 1220,
        toolConfig: { type: "web_scraper", label: "Regulatory Monitor", config: { scrape_mode: "light", target_urls: "ojk.go.id,kemenkeu.go.id,kemnaker.go.id,bpjsketenagakerjaan.go.id", keywords: "regulasi,peraturan,SE,PMK,PP,UU terbaru,update" } } },
      { id: "audit_vecmem", category: "tool", subType: "vector_mem", label: "Audit & Risk DB", x: 300, y: 1300,
        toolConfig: { type: "vector_mem", label: "Audit & Risk DB", config: { namespace: "audit_risk", retrieval_k: "10", embed_fields: "finding_id,dept,severity,description,control_owner,due_date,status,remediation_plan,risk_id,likelihood,impact,residual_risk" } } },
      { id: "audit_notion", category: "integration", subType: "notion", label: "Notion · Audit Log", x: 560, y: 1220,
        integrationConfig: { type: "notion", label: "Notion · Audit Log", apiKey: "", config: { database_id: "AUDIT_LOG_ID", sections: "Audit Universe,Finding Tracker,Risk Register,Contract Registry,Regulatory Updates,Compliance Checklist,Board Risk Report" } } },
      { id: "audit_sheets", category: "integration", subType: "google_sheets", label: "Sheets · Risk Register", x: 560, y: 1300,
        integrationConfig: { type: "google_sheets", label: "Sheets · Risk Register", apiKey: "", config: { spreadsheet_id: "RISK_REGISTER_ID", sheet_name: "Active Risks", columns: "Risk_ID,Category,Description,Likelihood,Impact,Inherent_Score,Controls,Residual_Score,Owner,Review_Date,Status" } } },
      { id: "audit_gmail", category: "integration", subType: "gmail", label: "Gmail · Audit Comms", x: 560, y: 1380,
        integrationConfig: { type: "gmail", label: "Gmail · Audit Comms", apiKey: "", config: { from_address: "audit@company.com", templates: "audit_finding_notification,contract_review_result,compliance_alert,regulatory_update", bcc: "compliance-archive@company.com" } } },
      { id: "audit_slack", category: "integration", subType: "slack", label: "Slack · #compliance", x: 560, y: 1460,
        integrationConfig: { type: "slack", label: "Slack · #compliance", apiKey: "", config: { bot_token: "", default_channel: "#compliance", message_finding: "🔍 Audit Finding | Dept: {dept} | Severity: {severity} | Finding: {description} | Due: {due_date}", message_payroll_hold: "🛑 PAYROLL HOLD | Anomali ditemukan | Detail: {details} | Action required: FINAN + AZVYR" } } },
      { id: "audit_gate_finding", category: "tool", subType: "logic_gate", label: "Finding Severity Gate", x: 1060, y: 1260,
        toolConfig: { type: "logic_gate", label: "Finding Severity Gate", config: { condition: "finding_severity", branches: "critical→immediate_escalation|high→2week_remediation|medium→1month|low→3month" } } },
      { id: "audit_out", category: "tool", subType: "agent_out", label: "Audit Report Out", x: 1300, y: 1260,
        toolConfig: { type: "agent_out", label: "Audit Report Out", config: { delivery_method: "webhook", target: "https://grc.company.com/webhook/audit-complete", payload_include: "audit_scope,findings_count,severity_breakdown,open_risks,remediation_progress,compliance_score,contract_status" } } },

      // ════════════════════════════════════════════════════════════════════════
      // LANE 6 — SALES & MARKETING (ARTHA) — y ~ 1480
      // ════════════════════════════════════════════════════════════════════════

      { id: "sales_trigger_lead", category: "tool", subType: "trigger", label: "New Lead / Inquiry", x: 40, y: 1460,
        toolConfig: { type: "trigger", label: "New Lead / Inquiry", config: { event_type: "webhook", description: "Inbound lead: web form, email, LinkedIn, event, referral — masuk ke pipeline" } } },
      { id: "sales_trigger_campaign", category: "tool", subType: "trigger", label: "Campaign Scheduler", x: 40, y: 1520,
        toolConfig: { type: "trigger", label: "Campaign Scheduler", config: { event_type: "cron_schedule", schedule: "0 8 1,15 * *", description: "Bi-monthly campaign review: performance, budget, next sprint content" } } },
      { id: "sales_trigger_renewal", category: "tool", subType: "trigger", label: "Contract Renewal Alert", x: 40, y: 1580,
        toolConfig: { type: "trigger", label: "Contract Renewal Alert", config: { event_type: "cron_schedule", schedule: "0 9 * * 1", description: "Weekly check: kontrak yang renewal dalam 90 hari" } } },
      { id: "sales_scraper", category: "tool", subType: "web_scraper", label: "Competitor Monitor", x: 300, y: 1460,
        toolConfig: { type: "web_scraper", label: "Competitor Monitor", config: { scrape_mode: "deep", max_depth: "2", target_urls: "competitor1.com,competitor2.com,g2.com,capterra.com", keywords: "pricing,features,reviews,announcement,new product" } } },
      { id: "sales_vecmem", category: "tool", subType: "vector_mem", label: "CRM Knowledge DB", x: 300, y: 1540,
        toolConfig: { type: "vector_mem", label: "CRM Knowledge DB", config: { namespace: "sales_crm", retrieval_k: "10", embed_fields: "lead_id,company,contact,stage,value,probability,last_activity,next_step,competitor,objections,win_loss_reason" } } },
      { id: "sales_api_crm", category: "tool", subType: "api_call", label: "CRM API (HubSpot)", x: 300, y: 1620,
        toolConfig: { type: "api_call", label: "CRM API (HubSpot)", config: { endpoint: "https://api.hubspot.com/crm/v3", method: "POST", description: "Create/update deals, contacts, activities in HubSpot CRM" } } },
      { id: "sales_sheets", category: "integration", subType: "google_sheets", label: "Sheets · Pipeline", x: 560, y: 1460,
        integrationConfig: { type: "google_sheets", label: "Sheets · Pipeline", apiKey: "", config: { spreadsheet_id: "PIPELINE_ID", sheet_name: "Sales Pipeline", columns: "Deal_ID,Company,Contact,Stage,Value,Probability,Expected_Close,Last_Activity,Rep,Source,Industry" } } },
      { id: "sales_notion", category: "integration", subType: "notion", label: "Notion · Marketing Hub", x: 560, y: 1540,
        integrationConfig: { type: "notion", label: "Notion · Marketing Hub", apiKey: "", config: { database_id: "MARKETING_HUB_ID", sections: "Content Calendar,Campaign Tracker,Brand Guidelines,Competitive Intelligence,Pricing Strategy,Case Studies,Sales Playbook" } } },
      { id: "sales_gmail", category: "integration", subType: "gmail", label: "Gmail · Sales Comms", x: 560, y: 1620,
        integrationConfig: { type: "gmail", label: "Gmail · Sales Comms", apiKey: "", config: { from_address: "sales@company.com", templates: "lead_nurture,proposal,follow_up,contract_renewal,win_announcement,lost_notification" } } },
      { id: "sales_slack", category: "integration", subType: "slack", label: "Slack · #revenue", x: 560, y: 1700,
        integrationConfig: { type: "slack", label: "Slack · #revenue", apiKey: "", config: { bot_token: "", default_channel: "#revenue", message_deal_won: "🏆 *Deal Won!* | {company} | Value: {value} | Rep: {rep} | Total pipeline: {pipeline}", message_renewal_risk: "⚠️ Renewal Risk | {company} | ARR: {arr} | 90 days | Health: {health_score}" } } },
      { id: "sales_wa", category: "integration", subType: "whatsapp", label: "WA · Lead Follow-up", x: 560, y: 1780,
        integrationConfig: { type: "whatsapp", label: "WA · Lead Follow-up", apiKey: "", config: { phone_number_id: "", template_name: "lead_followup,meeting_reminder,proposal_followup" } } },
      { id: "sales_gate_qualify", category: "tool", subType: "logic_gate", label: "Lead Qualification Gate", x: 1060, y: 1500,
        toolConfig: { type: "logic_gate", label: "Lead Qualification Gate", config: { condition: "bant_score", branches: "sql(>=75)→sales_handoff|mql(50-74)→nurture|unqualified(<50)→disqualify|enterprise(>500seats)→azvyr_briefing" } } },
      { id: "sales_out", category: "tool", subType: "agent_out", label: "Revenue Report Out", x: 1300, y: 1500,
        toolConfig: { type: "agent_out", label: "Revenue Report Out", config: { delivery_method: "webhook", target: "https://crm.company.com/webhook/report", payload_include: "mrr,arr,new_arr,churn_arr,pipeline_value,win_rate,cac,ltv,deals_closed,deals_lost" } } },

      // ════════════════════════════════════════════════════════════════════════
      // LANE 7 — CLIENT SUCCESS (SERVICE) — y ~ 1720
      // ════════════════════════════════════════════════════════════════════════

      { id: "cs_trigger_newclient", category: "tool", subType: "trigger", label: "New Client Won", x: 40, y: 1700,
        toolConfig: { type: "trigger", label: "New Client Won", config: { event_type: "webhook", description: "Dipicu dari ARTHA (deal closed won) → start client onboarding process" } } },
      { id: "cs_trigger_support", category: "tool", subType: "trigger", label: "Support Ticket", x: 40, y: 1760,
        toolConfig: { type: "trigger", label: "Support Ticket", config: { event_type: "webhook", description: "Ticket masuk dari Zendesk, email, atau WhatsApp — triage dan assignment" } } },
      { id: "cs_trigger_renewal", category: "tool", subType: "trigger", label: "QBR / Health Review", x: 40, y: 1820,
        toolConfig: { type: "trigger", label: "QBR / Health Review", config: { event_type: "cron_schedule", schedule: "0 9 1 */3 *", description: "Quarterly Business Review prep + health score calculation untuk semua accounts" } } },
      { id: "cs_api_usage", category: "tool", subType: "api_call", label: "Product Usage API", x: 300, y: 1700,
        toolConfig: { type: "api_call", label: "Product Usage API", config: { endpoint: "https://analytics.company.com/api/usage", method: "GET", params: "client_id,period,metrics=logins,features_used,api_calls,data_volume" } } },
      { id: "cs_vecmem", category: "tool", subType: "vector_mem", label: "Client KB & History", x: 300, y: 1780,
        toolConfig: { type: "vector_mem", label: "Client KB & History", config: { namespace: "client_success", retrieval_k: "10", embed_fields: "client_id,name,csm,arr,health_score,nps,tickets_open,last_qbr,renewal_date,champion,exec_sponsor,risk_level" } } },
      { id: "cs_sheets", category: "integration", subType: "google_sheets", label: "Sheets · Account Health", x: 560, y: 1700,
        integrationConfig: { type: "google_sheets", label: "Sheets · Account Health", apiKey: "", config: { spreadsheet_id: "CS_HEALTH_ID", sheet_name: "Account Dashboard", columns: "Client,CSM,ARR,Health_Score,NPS,Tickets_30d,Last_Login,Feature_Adoption,Renewal_Date,Risk_Level,Action_Required" } } },
      { id: "cs_notion", category: "integration", subType: "notion", label: "Notion · CS Playbook", x: 560, y: 1780,
        integrationConfig: { type: "notion", label: "Notion · CS Playbook", apiKey: "", config: { database_id: "CS_PLAYBOOK_ID", sections: "Onboarding Templates,QBR Framework,Escalation Runbook,Save Plays,Expansion Playbook,VOC Summary,Knowledge Base Articles" } } },
      { id: "cs_gmail", category: "integration", subType: "gmail", label: "Gmail · Client Comms", x: 560, y: 1860,
        integrationConfig: { type: "gmail", label: "Gmail · Client Comms", apiKey: "", config: { from_address: "success@company.com", templates: "onboarding_welcome,qbr_invite,health_checkin,renewal_proposal,escalation_acknowledgment,nps_survey" } } },
      { id: "cs_wa", category: "integration", subType: "whatsapp", label: "WA · Client Support", x: 560, y: 1940,
        integrationConfig: { type: "whatsapp", label: "WA · Client Support", apiKey: "", config: { phone_number_id: "", template_name: "ticket_update,qbr_reminder,nps_survey,renewal_reminder" } } },
      { id: "cs_slack", category: "integration", subType: "slack", label: "Slack · #client-success", x: 560, y: 2020,
        integrationConfig: { type: "slack", label: "Slack · #client-success", apiKey: "", config: { bot_token: "", default_channel: "#client-success", message_red_account: "🔴 Red Account | {client} | Health: {score} | ARR: {arr} | CSM: {csm} | Action: {action}", message_new_client: "🎉 New Client Onboarding | {name} | ARR: {arr} | Kickoff: {date}" } } },
      { id: "cs_gate_health", category: "tool", subType: "logic_gate", label: "Health Score Gate", x: 1060, y: 1740,
        toolConfig: { type: "logic_gate", label: "Health Score Gate", config: { condition: "health_score", branches: "green(>=70)→standard_csm|amber(40-69)→proactive_outreach|red(<40)→save_play_activation|churned(0)→win_back_artha" } } },
      { id: "cs_out", category: "tool", subType: "agent_out", label: "CS Report Out", x: 1300, y: 1740,
        toolConfig: { type: "agent_out", label: "CS Report Out", config: { delivery_method: "webhook", target: "https://crm.company.com/webhook/cs-report", payload_include: "nps_score,health_distribution,churn_rate,nrr,expansion_arr,tickets_resolved,sla_compliance,renewals_secured" } } },
    ];

    // ── EDGES (tidak diubah, hanya dipastikan tetap valid dengan posisi baru) ─
    const edges: Edge[] = [

      // ── LANE 0: CEO Board Governance ─────────────────────────────────────────
      { id: "e_ceo01", from: "ceo_trigger_monthly", to: "ceo_okr_tracker" },
      { id: "e_ceo02", from: "ceo_trigger_approval", to: "azvyr_agent" },
      { id: "e_ceo03", from: "ceo_okr_tracker", to: "azvyr_agent" },
      { id: "e_ceo04", from: "azvyr_agent", to: "ceo_notion" },
      { id: "e_ceo05", from: "azvyr_agent", to: "ceo_slack" },
      { id: "e_ceo06", from: "ceo_notion", to: "ceo_out" },

      // ── LANE 1: HR ────────────────────────────────────────────────────────────
      { id: "e_hr01", from: "hr_trigger_hiring", to: "hr_parser" },
      { id: "e_hr02", from: "hr_parser", to: "reksa_agent" },
      { id: "e_hr03", from: "hr_trigger_newjoiner", to: "reksa_agent" },
      { id: "e_hr04", from: "hr_trigger_cycle", to: "reksa_agent" },
      { id: "e_hr05", from: "reksa_agent", to: "hr_vecmem" },
      { id: "e_hr06", from: "reksa_agent", to: "hr_sheets" },
      { id: "e_hr07", from: "hr_sheets", to: "hr_gmail" },
      { id: "e_hr08", from: "hr_gmail", to: "hr_notion" },
      { id: "e_hr09", from: "hr_notion", to: "hr_slack" },
      { id: "e_hr10", from: "hr_slack", to: "hr_wa" },
      { id: "e_hr11", from: "reksa_agent", to: "hr_gate_perf" },
      { id: "e_hr12", from: "hr_gate_perf", to: "hr_out" },

      // ── LANE 2: Finance ───────────────────────────────────────────────────────
      { id: "e_fin01", from: "fin_trigger_payroll", to: "fin_absen_api" },
      { id: "e_fin02", from: "fin_absen_api", to: "finan_agent" },
      { id: "e_fin03", from: "fin_trigger_budget", to: "finan_agent" },
      { id: "e_fin04", from: "fin_trigger_invoice", to: "finan_agent" },
      { id: "e_fin05", from: "finan_agent", to: "fin_sheets" },
      { id: "e_fin06", from: "finan_agent", to: "fin_budget_sheets" },
      { id: "e_fin07", from: "fin_sheets", to: "fin_gate" },
      { id: "e_fin08", from: "fin_gate", to: "fin_bank_api" },
      { id: "e_fin09", from: "fin_bank_api", to: "fin_gmail" },
      { id: "e_fin10", from: "fin_gmail", to: "fin_slack" },
      { id: "e_fin11", from: "fin_slack", to: "fin_out" },

      // ── LANE 3: Operations ────────────────────────────────────────────────────
      { id: "e_ops01", from: "ops_trigger_process", to: "ops_vecmem" },
      { id: "e_ops02", from: "ops_trigger_vendor", to: "ops_scraper" },
      { id: "e_ops03", from: "ops_trigger_newhire", to: "nexus_agent" },
      { id: "e_ops04", from: "ops_scraper", to: "nexus_agent" },
      { id: "e_ops05", from: "ops_vecmem", to: "nexus_agent" },
      { id: "e_ops06", from: "nexus_agent", to: "ops_sheets" },
      { id: "e_ops07", from: "nexus_agent", to: "ops_notion" },
      { id: "e_ops08", from: "ops_sheets", to: "ops_slack" },
      { id: "e_ops09", from: "ops_notion", to: "ops_api" },
      { id: "e_ops10", from: "ops_api", to: "ops_out" },

      // ── LANE 4: Technology ────────────────────────────────────────────────────
      { id: "e_tech01", from: "tech_trigger_provision", to: "tech_api_iam" },
      { id: "e_tech02", from: "tech_api_iam", to: "deva_agent" },
      { id: "e_tech03", from: "tech_trigger_security", to: "deva_agent" },
      { id: "e_tech04", from: "tech_trigger_data", to: "deva_agent" },
      { id: "e_tech05", from: "deva_agent", to: "tech_vecmem" },
      { id: "e_tech06", from: "deva_agent", to: "tech_api_monitor" },
      { id: "e_tech07", from: "tech_api_monitor", to: "tech_gate_security" },
      { id: "e_tech08", from: "tech_gate_security", to: "tech_notion" },
      { id: "e_tech09", from: "tech_gate_security", to: "tech_sheets" },
      { id: "e_tech10", from: "tech_sheets", to: "tech_slack" },
      { id: "e_tech11", from: "tech_slack", to: "tech_out" },

      // ── LANE 5: Audit ─────────────────────────────────────────────────────────
      { id: "e_aud01", from: "audit_trigger_quarterly", to: "audit_scraper_reg" },
      { id: "e_aud02", from: "audit_trigger_contract", to: "veritas_agent" },
      { id: "e_aud03", from: "audit_trigger_payroll_check", to: "veritas_agent" },
      { id: "e_aud04", from: "audit_scraper_reg", to: "veritas_agent" },
      { id: "e_aud05", from: "veritas_agent", to: "audit_vecmem" },
      { id: "e_aud06", from: "veritas_agent", to: "audit_notion" },
      { id: "e_aud07", from: "audit_notion", to: "audit_sheets" },
      { id: "e_aud08", from: "audit_sheets", to: "audit_gate_finding" },
      { id: "e_aud09", from: "audit_gate_finding", to: "audit_gmail" },
      { id: "e_aud10", from: "audit_gmail", to: "audit_slack" },
      { id: "e_aud11", from: "audit_slack", to: "audit_out" },

      // ── LANE 6: Sales & Marketing ─────────────────────────────────────────────
      { id: "e_sal01", from: "sales_trigger_lead", to: "sales_scraper" },
      { id: "e_sal02", from: "sales_scraper", to: "artha_agent" },
      { id: "e_sal03", from: "sales_trigger_campaign", to: "artha_agent" },
      { id: "e_sal04", from: "sales_trigger_renewal", to: "artha_agent" },
      { id: "e_sal05", from: "artha_agent", to: "sales_vecmem" },
      { id: "e_sal06", from: "artha_agent", to: "sales_api_crm" },
      { id: "e_sal07", from: "sales_api_crm", to: "sales_sheets" },
      { id: "e_sal08", from: "sales_sheets", to: "sales_gate_qualify" },
      { id: "e_sal09", from: "sales_gate_qualify", to: "sales_notion" },
      { id: "e_sal10", from: "sales_notion", to: "sales_gmail" },
      { id: "e_sal11", from: "sales_gmail", to: "sales_slack" },
      { id: "e_sal12", from: "sales_slack", to: "sales_wa" },
      { id: "e_sal13", from: "sales_wa", to: "sales_out" },

      // ── LANE 7: Client Success ────────────────────────────────────────────────
      { id: "e_cs01", from: "cs_trigger_newclient", to: "cs_api_usage" },
      { id: "e_cs02", from: "cs_api_usage", to: "service_agent" },
      { id: "e_cs03", from: "cs_trigger_support", to: "service_agent" },
      { id: "e_cs04", from: "cs_trigger_renewal", to: "service_agent" },
      { id: "e_cs05", from: "service_agent", to: "cs_vecmem" },
      { id: "e_cs06", from: "service_agent", to: "cs_sheets" },
      { id: "e_cs07", from: "cs_sheets", to: "cs_gate_health" },
      { id: "e_cs08", from: "cs_gate_health", to: "cs_notion" },
      { id: "e_cs09", from: "cs_notion", to: "cs_gmail" },
      { id: "e_cs10", from: "cs_gmail", to: "cs_wa" },
      { id: "e_cs11", from: "cs_wa", to: "cs_slack" },
      { id: "e_cs12", from: "cs_slack", to: "cs_out" },

      // ════════════════════════════════════════════════════════════════════════
      // CROSS-DEPARTMENT EDGES — These are the shared task connections
      // ════════════════════════════════════════════════════════════════════════

      // PAYROLL FLOW: FINAN → VERITAS (audit) → AZVYR (final approve) → bank
      { id: "e_cross_pay01", from: "finan_agent", to: "veritas_agent" },
      { id: "e_cross_pay02", from: "veritas_agent", to: "finan_agent" },
      { id: "e_cross_pay03", from: "fin_out", to: "azvyr_agent" },

      // NEW HIRE FLOW: REKSA → NEXUS (desk/badge) → DEVA (IT) → AZVYR (approve headcount)
      { id: "e_cross_hire01", from: "hr_out", to: "nexus_agent" },
      { id: "e_cross_hire02", from: "hr_out", to: "deva_agent" },
      { id: "e_cross_hire03", from: "hr_trigger_hiring", to: "azvyr_agent" },
      { id: "e_cross_hire04", from: "azvyr_agent", to: "reksa_agent" },

      // BUDGET APPROVAL: FINAN → VERITAS (risk check) → AZVYR (approve) → departments
      { id: "e_cross_budget01", from: "finan_agent", to: "azvyr_agent" },
      { id: "e_cross_budget02", from: "veritas_agent", to: "azvyr_agent" },

      // SALES CONTRACT: ARTHA → VERITAS (legal review) → AZVYR (sign)
      { id: "e_cross_contract01", from: "artha_agent", to: "veritas_agent" },
      { id: "e_cross_contract02", from: "veritas_agent", to: "artha_agent" },

      // CLIENT ONBOARDING: ARTHA (wins deal) → SERVICE (onboard) → REKSA (access) → DEVA (IT)
      { id: "e_cross_client01", from: "sales_out", to: "service_agent" },
      { id: "e_cross_client02", from: "service_agent", to: "deva_agent" },
      { id: "e_cross_client03", from: "service_agent", to: "reksa_agent" },

      // PERFORMANCE & KPI: REKSA (collect) → VERITAS (audit) → FINAN (bonus) → AZVYR (approve)
      { id: "e_cross_kpi01", from: "reksa_agent", to: "veritas_agent" },
      { id: "e_cross_kpi02", from: "veritas_agent", to: "finan_agent" },

      // BOARD REPORTING: All departments → AZVYR (monthly)
      { id: "e_board01", from: "hr_out", to: "azvyr_agent" },
      { id: "e_board02", from: "fin_out", to: "azvyr_agent" },
      { id: "e_board03", from: "ops_out", to: "azvyr_agent" },
      { id: "e_board04", from: "tech_out", to: "azvyr_agent" },
      { id: "e_board05", from: "audit_out", to: "azvyr_agent" },
      { id: "e_board06", from: "sales_out", to: "azvyr_agent" },
      { id: "e_board07", from: "cs_out", to: "azvyr_agent" },
      { id: "e_board08", from: "azvyr_agent", to: "ceo_out" },

      // OPS ↔ TECH: Facilities and infrastructure coordination
      { id: "e_cross_ops_tech01", from: "nexus_agent", to: "deva_agent" },

      // AUDIT feedback loops: VERITAS monitors all departments
      { id: "e_cross_aud01", from: "ops_out", to: "veritas_agent" },
      { id: "e_cross_aud02", from: "tech_out", to: "veritas_agent" },
      { id: "e_cross_aud03", from: "sales_out", to: "veritas_agent" },
      { id: "e_cross_aud04", from: "cs_out", to: "veritas_agent" },

    ];

    return { nodes, edges };
  },
};