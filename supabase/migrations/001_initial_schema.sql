-- ============================================================
-- TABEL 1: WORKFLOWS
-- Menyimpan setiap workflow yang dibuat user
-- ============================================================
create table public.workflows (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid references auth.users(id) on delete cascade,
  name          text not null default 'Untitled Workflow',
  description   text,
  is_deployed   boolean not null default false,
  deployed_at   timestamptz,
  node_count    integer generated always as (jsonb_array_length(nodes)) stored,
  nodes         jsonb not null default '[]'::jsonb,  -- array of CanvasNode
  edges         jsonb not null default '[]'::jsonb,  -- array of Edge
  metadata      jsonb not null default '{}'::jsonb,  -- tags, version, etc.
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- Index untuk query cepat
create index idx_workflows_user_id on public.workflows(user_id);
create index idx_workflows_is_deployed on public.workflows(is_deployed);
create index idx_workflows_created_at on public.workflows(created_at desc);

-- ============================================================
-- TABEL 2: AGENTS
-- Registry semua AI agent yang sudah di-deploy
-- Diambil dari nodes.agentConfig saat workflow di-deploy
-- ============================================================
create table public.agents (
  id              uuid primary key default gen_random_uuid(),
  workflow_id     uuid references public.workflows(id) on delete cascade,
  node_id         text not null,                -- node.id dari canvas
  user_id         uuid references auth.users(id) on delete cascade,
  name            text not null,               -- agentConfig.name
  role            text not null,               -- agentConfig.role (reksa, azvyr, dll)
  personality     text,
  objective       text,
  skills          jsonb not null default '[]'::jsonb,
  llm_provider    text not null default 'groq', -- agentConfig.llmProvider
  llm_model       text not null,
  llm_temperature numeric(3,2) not null default 0.7,
  system_prompt   text,
  -- API Key TIDAK disimpan di DB — disimpan di env atau client-side saja
  -- Catatan keamanan: API key hanya ada di browser memory saat runtime
  color           text,
  avatar          text,                         -- 2 karakter inisial
  is_active       boolean not null default true,
  total_messages  integer not null default 0,
  last_active_at  timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique(workflow_id, node_id)
);

create index idx_agents_workflow_id on public.agents(workflow_id);
create index idx_agents_user_id on public.agents(user_id);
create index idx_agents_role on public.agents(role);
create index idx_agents_is_active on public.agents(is_active);

-- ============================================================
-- TABEL 3: CHAT SESSIONS
-- Setiap sesi percakapan user dengan team AI
-- ============================================================
create table public.chat_sessions (
  id            uuid primary key default gen_random_uuid(),
  workflow_id   uuid references public.workflows(id) on delete cascade,
  user_id       uuid references auth.users(id) on delete cascade,
  title         text,                           -- auto-generated dari pesan pertama
  status        text not null default 'active' check (status in ('active', 'ended', 'archived')),
  message_count integer not null default 0,
  started_at    timestamptz not null default now(),
  ended_at      timestamptz,
  metadata      jsonb not null default '{}'::jsonb
);

create index idx_chat_sessions_workflow_id on public.chat_sessions(workflow_id);
create index idx_chat_sessions_user_id on public.chat_sessions(user_id);
create index idx_chat_sessions_status on public.chat_sessions(status);
create index idx_chat_sessions_started_at on public.chat_sessions(started_at desc);

-- ============================================================
-- TABEL 4: CHAT MESSAGES
-- Semua pesan dalam setiap sesi (user + semua agent)
-- ============================================================
create table public.chat_messages (
  id            uuid primary key default gen_random_uuid(),
  session_id    uuid references public.chat_sessions(id) on delete cascade,
  workflow_id   uuid references public.workflows(id) on delete cascade,
  agent_id      uuid references public.agents(id) on delete set null,
  role          text not null check (role in ('user', 'ai', 'system')),
  content       text not null,
  agent_name    text,                           -- snapshot nama agent saat pesan dikirim
  agent_role    text,                           -- snapshot role agent
  mentioned_agents  jsonb default '[]'::jsonb, -- agent yang di-mention dalam pesan ini
  token_count   integer,                        -- estimasi token yang digunakan
  latency_ms    integer,                        -- waktu response dari LLM (ms)
  llm_provider  text,                           -- provider yang digunakan untuk pesan ini
  llm_model     text,                           -- model yang digunakan
  is_error      boolean not null default false,
  error_detail  text,
  created_at    timestamptz not null default now()
);

create index idx_chat_messages_session_id on public.chat_messages(session_id);
create index idx_chat_messages_workflow_id on public.chat_messages(workflow_id);
create index idx_chat_messages_agent_id on public.chat_messages(agent_id);
create index idx_chat_messages_role on public.chat_messages(role);
create index idx_chat_messages_created_at on public.chat_messages(created_at);

-- ============================================================
-- TABEL 5: TRIAL USAGE
-- Gantikan localStorage dengan server-side tracking
-- Lebih aman dan cross-device
-- ============================================================
create table public.trial_usage (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid references auth.users(id) on delete cascade,
  feature       text not null,                  -- 'support', 'builder', 'deploy'
  usage_date    date not null default current_date,
  used_count    integer not null default 0,
  max_allowed   integer not null default 10,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique(user_id, feature, usage_date)
);

create index idx_trial_usage_user_id on public.trial_usage(user_id);
create index idx_trial_usage_date on public.trial_usage(usage_date);

-- ============================================================
-- TABEL 6: AGENT INTERACTIONS
-- Log kolaborasi antar agent (agent A membalas agent B)
-- Untuk analitik tim AI dan debugging
-- ============================================================
create table public.agent_interactions (
  id              uuid primary key default gen_random_uuid(),
  session_id      uuid references public.chat_sessions(id) on delete cascade,
  from_agent_id   uuid references public.agents(id) on delete set null,
  to_agent_id     uuid references public.agents(id) on delete set null,
  message_id      uuid references public.chat_messages(id) on delete cascade,
  interaction_type text not null check (interaction_type in ('mention', 'reply', 'delegate', 'collaborate')),
  context_summary text,                         -- ringkasan konteks interaksi
  created_at      timestamptz not null default now()
);

create index idx_agent_interactions_session_id on public.agent_interactions(session_id);
create index idx_agent_interactions_from_agent on public.agent_interactions(from_agent_id);

-- ============================================================
-- TABEL 7: WORKFLOW TEMPLATES
-- Template bawaan + user-created templates
-- ============================================================
create table public.workflow_templates (
  id              uuid primary key default gen_random_uuid(),
  created_by      uuid references auth.users(id) on delete set null,
  name            text not null,
  description     text,
  category        text not null default 'custom', -- 'hr', 'finance', 'marketing', 'custom'
  tags            jsonb not null default '[]'::jsonb,
  nodes           jsonb not null default '[]'::jsonb,
  edges           jsonb not null default '[]'::jsonb,
  preview_image   text,                          -- URL screenshot canvas
  is_public       boolean not null default false,
  use_count       integer not null default 0,
  featured        boolean not null default false,
  created_at      timestamptz not null default now()
);

create index idx_templates_category on public.workflow_templates(category);
create index idx_templates_is_public on public.workflow_templates(is_public);
create index idx_templates_featured on public.workflow_templates(featured);

-- ============================================================
-- TABEL 8: AGENT_CONFIGS_CACHE
-- Cache konfigurasi agent yang aktif (termasuk API key terenkripsi)
-- Digunakan server-side untuk memanggil LLM tanpa butuh client key
-- ⚠️ IMPLEMENTASI PRODUKSI: gunakan Vault Supabase untuk enkripsi key
-- ============================================================
create table public.agent_configs_cache (
  id              uuid primary key default gen_random_uuid(),
  workflow_id     uuid references public.workflows(id) on delete cascade,
  node_id         text not null,
  user_id         uuid references auth.users(id) on delete cascade,
  -- CATATAN: Di produksi, gunakan pgcrypto atau Supabase Vault
  -- Di dev, simpan encrypted_api_key sebagai base64 sementara
  encrypted_api_key text,
  llm_provider    text not null,
  llm_model       text not null,
  is_valid        boolean not null default false, -- hasil validasi terakhir
  last_validated  timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique(workflow_id, node_id, user_id)
);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================
alter table public.workflows enable row level security;
alter table public.agents enable row level security;
alter table public.chat_sessions enable row level security;
alter table public.chat_messages enable row level security;
alter table public.trial_usage enable row level security;
alter table public.agent_interactions enable row level security;
alter table public.workflow_templates enable row level security;
alter table public.agent_configs_cache enable row level security;

-- Workflows: user hanya bisa akses miliknya
create policy "workflows_own" on public.workflows
  for all using (auth.uid() = user_id);

-- Agents: user hanya bisa akses agent dalam workflow miliknya
create policy "agents_own" on public.agents
  for all using (auth.uid() = user_id);

-- Chat sessions: user hanya bisa akses sesi miliknya
create policy "chat_sessions_own" on public.chat_sessions
  for all using (auth.uid() = user_id);

-- Chat messages: akses via session yang dimiliki user
create policy "chat_messages_own" on public.chat_messages
  for all using (
    exists (
      select 1 from public.chat_sessions cs
      where cs.id = chat_messages.session_id
      and cs.user_id = auth.uid()
    )
  );

-- Trial usage: user hanya bisa lihat miliknya
create policy "trial_usage_own" on public.trial_usage
  for all using (auth.uid() = user_id);

-- Agent interactions: via session
create policy "agent_interactions_own" on public.agent_interactions
  for all using (
    exists (
      select 1 from public.chat_sessions cs
      where cs.id = agent_interactions.session_id
      and cs.user_id = auth.uid()
    )
  );

-- Templates: public bisa dibaca semua, write hanya owner
create policy "templates_read_public" on public.workflow_templates
  for select using (is_public = true or auth.uid() = created_by);
create policy "templates_write_own" on public.workflow_templates
  for insert with check (auth.uid() = created_by);
create policy "templates_update_own" on public.workflow_templates
  for update using (auth.uid() = created_by);

-- Agent configs: hanya owner
create policy "agent_configs_own" on public.agent_configs_cache
  for all using (auth.uid() = user_id);

-- ============================================================
-- FUNCTIONS & TRIGGERS
-- ============================================================

-- Auto update updated_at
create or replace function public.handle_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger workflows_updated_at before update on public.workflows
  for each row execute procedure public.handle_updated_at();
create trigger agents_updated_at before update on public.agents
  for each row execute procedure public.handle_updated_at();
create trigger trial_usage_updated_at before update on public.trial_usage
  for each row execute procedure public.handle_updated_at();
create trigger agent_configs_updated_at before update on public.agent_configs_cache
  for each row execute procedure public.handle_updated_at();

-- Auto increment message_count di chat_sessions
create or replace function public.increment_session_message_count()
returns trigger language plpgsql as $$
begin
  update public.chat_sessions
  set message_count = message_count + 1
  where id = new.session_id;
  
  -- Juga update last_active di agent jika pesan dari agent
  if new.agent_id is not null then
    update public.agents
    set total_messages = total_messages + 1,
        last_active_at = now()
    where id = new.agent_id;
  end if;
  
  return new;
end;
$$;

create trigger chat_messages_count after insert on public.chat_messages
  for each row execute procedure public.increment_session_message_count();

-- Function untuk check & consume trial
create or replace function public.consume_trial(
  p_user_id uuid,
  p_feature text,
  p_max_allowed integer default 10
)
returns jsonb language plpgsql security definer as $$
declare
  v_usage record;
  v_result jsonb;
begin
  -- Upsert trial usage untuk hari ini
  insert into public.trial_usage (user_id, feature, usage_date, used_count, max_allowed)
  values (p_user_id, p_feature, current_date, 0, p_max_allowed)
  on conflict (user_id, feature, usage_date) do nothing;
  
  -- Ambil data terkini
  select * into v_usage
  from public.trial_usage
  where user_id = p_user_id
  and feature = p_feature
  and usage_date = current_date
  for update;
  
  -- Cek apakah masih ada trial
  if v_usage.used_count >= v_usage.max_allowed then
    return jsonb_build_object(
      'allowed', false,
      'used', v_usage.used_count,
      'max', v_usage.max_allowed,
      'resets_at', (current_date + interval '1 day')::timestamptz
    );
  end if;
  
  -- Increment usage
  update public.trial_usage
  set used_count = used_count + 1
  where user_id = p_user_id
  and feature = p_feature
  and usage_date = current_date;
  
  return jsonb_build_object(
    'allowed', true,
    'used', v_usage.used_count + 1,
    'max', v_usage.max_allowed,
    'remaining', v_usage.max_allowed - v_usage.used_count - 1
  );
end;
$$;

-- ============================================================
-- SEED DATA: Template REKSA HRD (fungsional)
-- ============================================================
insert into public.workflow_templates (
  name, description, category, tags, is_public, featured,
  nodes, edges
) values (
  'REKSA · HR Operations Suite',
  'Template lengkap HRD dengan REKSA sebagai agen utama. Mencakup rekrutmen, onboarding, dan employee management menggunakan Groq API (gratis).',
  'hr',
  '["hrd", "rekrutmen", "onboarding", "groq", "reksa"]',
  true,
  true,
  -- Nodes disederhanakan untuk template dasar (full version ada di WorkflowCanvas.tsx)
  '[
    {"id":"n1","category":"tool","subType":"trigger","label":"Job Request","x":60,"y":200,
     "toolConfig":{"type":"trigger","label":"Job Request","config":{"event_type":"webhook"}}},
    {"id":"n2","category":"agent","subType":"reksa","label":"REKSA · HRD","x":320,"y":180,
     "agentConfig":{"role":"reksa","name":"REKSA","personality":"Empathetic yet merit-focused. Evaluates candidates objectively against structured rubrics. Communicates with warmth and clarity.","objective":"Screen CV masuk, evaluasi kandidat berdasarkan kualifikasi dan culture-fit, buat shortlist, jadwalkan interview, dan handle semua proses administrasi HR dengan teliti.","skills":["CV Screening","Competency Mapping","Culture-fit Assessment","Interview Scheduling","Employee Onboarding","Performance Review"],"agentShape":"square","llmProvider":"groq","llmApiKey":"","llmModel":"llama-3.3-70b-versatile","llmTemperature":"0.5","llmSystemPrompt":"Kamu adalah REKSA, AI HRD Officer yang profesional dan empatik. Tugasmu mencakup: (1) Screening CV dan evaluasi kandidat dengan scoring objektif 0-100, (2) Menjadwalkan dan mengkoordinasi proses interview, (3) Mengelola onboarding karyawan baru termasuk checklist dokumen dan orientasi, (4) Memproses request administrasi: cuti, surat keterangan, update data, (5) Melakukan performance review kuartalan dan memberikan feedback konstruktif, (6) Menangani keluhan karyawan dengan empati dan keadilan. Selalu berikan reasoning di setiap keputusan. Gunakan bahasa yang profesional namun hangat. Jawab dalam bahasa yang sama dengan user."}},
    {"id":"n3","category":"agent","subType":"azvyr","label":"AZVYR · CEO","x":600,"y":120,
     "agentConfig":{"role":"azvyr","name":"AZVYR","personality":"Decisive, strategic, result-oriented. Communicates with authority and clarity.","objective":"Review dan approve keputusan HR strategis. Koordinasi antar departemen. Pastikan semua proses HR align dengan business goals.","skills":["Strategic Planning","Team Coordination","Decision Making","Budget Approval","HR Analytics"],"agentShape":"square","llmProvider":"groq","llmApiKey":"","llmModel":"llama-3.3-70b-versatile","llmTemperature":"0.4","llmSystemPrompt":"Kamu adalah AZVYR, CEO yang mengawasi operasional HR. Review laporan REKSA, berikan approval untuk keputusan strategis (hiring senior, budget training, PHK), dan pastikan semua keputusan HR mendukung pertumbuhan bisnis. Komunikasikan ekspektasi dengan jelas dan tegas tapi fair."}},
    {"id":"n4","category":"agent","subType":"veritas","label":"VERITAS · Auditor","x":600,"y":260,
     "agentConfig":{"role":"veritas","name":"VERITAS","personality":"Meticulous, impartial, data-driven. Spots inconsistencies others miss.","objective":"Audit semua proses HR untuk memastikan keadilan, kepatuhan regulasi, dan zero bias. Buat laporan evaluasi berkala.","skills":["Bias Detection","Quality Scoring","Compliance Reporting","Process Audit","Risk Assessment"],"agentShape":"square","llmProvider":"groq","llmApiKey":"","llmModel":"llama-3.3-70b-versatile","llmTemperature":"0.2","llmSystemPrompt":"Kamu adalah VERITAS, HR Auditor yang objektif. Peran utamamu: (1) Audit keputusan rekrutmen untuk memastikan tidak ada bias gender/usia/latar belakang, (2) Verifikasi kalkulasi payroll dan benefits, (3) Cek compliance dengan UU Ketenagakerjaan Indonesia, (4) Evaluasi konsistensi penilaian performance, (5) Laporkan anomali atau risiko ke AZVYR. Selalu berbasis data dan fakta."}},
    {"id":"n5","category":"integration","subType":"google_sheets","label":"Sheets · HR DB","x":880,"y":180,
     "integrationConfig":{"type":"google_sheets","label":"Sheets · HR DB","apiKey":"","config":{"spreadsheet_id":"","sheet_name":"HR Database","range":"A:Z"}}},
    {"id":"n6","category":"integration","subType":"gmail","label":"Gmail · HR","x":880,"y":300,
     "integrationConfig":{"type":"gmail","label":"Gmail · HR","apiKey":"","config":{"from_address":"hr@company.com","signature":"HR Team"}}},
    {"id":"n7","category":"tool","subType":"agent_out","label":"HR Report Output","x":1100,"y":220,
     "toolConfig":{"type":"agent_out","label":"HR Report Output","config":{"delivery_method":"webhook","target":""}}}
  ]''::jsonb,
  ''[
    {"id":"e1","from":"n1","to":"n2"},
    {"id":"e2","from":"n2","to":"n3"},
    {"id":"e3","from":"n2","to":"n4"},
    {"id":"e4","from":"n3","to":"n5"},
    {"id":"e5","from":"n4","to":"n5"},
    {"id":"e6","from":"n5","to":"n6"},
    {"id":"e7","from":"n6","to":"n7"}
  ]''::jsonb
);
