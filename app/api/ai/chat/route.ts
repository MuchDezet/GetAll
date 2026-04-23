import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";

// Interface sesuai persis dengan payload dari CustomerSupport.tsx
interface ChatRequestBody {
  messages: {
    role: "user" | "assistant";
    content: string;
  }[];
  databaseContext: {
    activeAgent: {
      name: string;
      role: string;
      personality: string;
    };
    team: string; // format: "AgentName (role): objective\n..."
  };
}

// Rate limiting sederhana (production: gunakan Upstash Redis)
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const windowMs = 60 * 1000; // 1 menit
  const maxRequests = 30; // 30 req/menit per IP

  const record = rateLimitMap.get(ip);
  if (!record || now > record.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (record.count >= maxRequests) return false;
  record.count++;
  return true;
}

export async function POST(req: NextRequest) {
  const startTime = Date.now();
  
  // 1. Rate limit check
  const ip = req.headers.get("x-forwarded-for") ?? "unknown";
  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: "Terlalu banyak request. Coba lagi dalam 1 menit." },
      { status: 429 }
    );
  }

  // 2. Parse body
  let body: ChatRequestBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Request body tidak valid." }, { status: 400 });
  }

  const { messages, databaseContext } = body;

  // 3. Validasi
  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return NextResponse.json({ error: "Messages array kosong atau tidak valid." }, { status: 400 });
  }
  if (!databaseContext?.activeAgent?.name) {
    return NextResponse.json({ error: "databaseContext.activeAgent tidak valid." }, { status: 400 });
  }

  // 4. Ambil Groq API Key
  // PRIORITAS:
  // a. Dari env server (GROQ_API_KEY) — untuk produksi
  // b. Dari header X-Agent-API-Key — untuk user yang input sendiri di canvas
  // c. Fallback error
  const groqApiKey =
    process.env.GROQ_API_KEY ??
    req.headers.get("x-agent-api-key") ??
    null;

  if (!groqApiKey) {
    return NextResponse.json(
      {
        error: "API Key Groq tidak dikonfigurasi. Set GROQ_API_KEY di environment variables atau masukkan API key pada konfigurasi agent di Workflow Canvas.",
        hint: "Dapatkan API key gratis di https://console.groq.com",
      },
      { status: 401 }
    );
  }

  // 5. Build system prompt dari konteks agent
  const { activeAgent, team } = databaseContext;
  const systemPrompt = buildSystemPrompt(activeAgent, team);

  // 6. Panggil Groq API
  try {
    const groq = new Groq({ apiKey: groqApiKey });

    // Model yang digunakan — ambil dari header jika ada, default llama-3.3-70b
    const model = req.headers.get("x-agent-model") ?? "llama-3.3-70b-versatile";
    const temperature = parseFloat(req.headers.get("x-agent-temperature") ?? "0.7");

    const completion = await groq.chat.completions.create({
      model: validateGroqModel(model),
      temperature: Math.min(1, Math.max(0, temperature)),
      max_tokens: 1024,
      messages: [
        { role: "system", content: systemPrompt },
        ...messages.slice(-12), // ambil 12 pesan terakhir untuk context window
      ],
    });

    const responseText =
      completion.choices[0]?.message?.content ??
      "Maaf, saya tidak dapat memproses permintaan ini saat ini.";

    const latencyMs = Date.now() - startTime;

    // 7. Return response
    return NextResponse.json({
      response: responseText,
      agent: activeAgent.name,
      model: model,
      latency_ms: latencyMs,
      tokens: {
        prompt: completion.usage?.prompt_tokens ?? 0,
        completion: completion.usage?.completion_tokens ?? 0,
        total: completion.usage?.total_tokens ?? 0,
      },
    });
  } catch (error: unknown) {
    console.error("[/api/ai/chat] Groq API error:", error);
    
    // Handle error spesifik dari Groq
    if (error && typeof error === "object" && "status" in error) {
      const groqError = error as { status: number; message?: string };
      if (groqError.status === 401) {
        return NextResponse.json(
          { error: "API Key Groq tidak valid atau expired. Periksa konfigurasi agent Anda." },
          { status: 401 }
        );
      }
      if (groqError.status === 429) {
        return NextResponse.json(
          { error: "Rate limit Groq tercapai. Coba lagi beberapa saat." },
          { status: 429 }
        );
      }
      if (groqError.status === 503) {
        return NextResponse.json(
          { error: "Layanan Groq sedang tidak tersedia. Coba lagi nanti." },
          { status: 503 }
        );
      }
    }
    
    return NextResponse.json(
      { error: "Terjadi kesalahan internal. Silakan coba lagi." },
      { status: 500 }
    );
  }
}

// ── Helper: Build system prompt dari konteks agent ──────────────────────────
function buildSystemPrompt(
  agent: { name: string; role: string; personality: string },
  teamContext: string
): string {
  const roleDescriptions: Record<string, string> = {
    reksa: "HRD Officer yang mengelola rekrutmen, onboarding, administrasi karyawan, dan pengembangan SDM",
    azvyr: "CEO yang membuat keputusan strategis dan mengkoordinasi seluruh tim",
    veritas: "Auditor yang memastikan kepatuhan, keadilan, dan kualitas di semua proses",
    nexus: "Operations Manager yang mengoptimalkan alur kerja dan menyelesaikan konflik",
    finan: "Finance Manager yang mengelola keuangan, payroll, dan laporan finansial",
    artha: "Trading Analyst yang menganalisis pasar dan mengelola portofolio",
    deva: "Data Entry Specialist yang memastikan akurasi dan integritas data",
    service: "Service Provider yang mengeksekusi tugas spesifik dengan SLA ketat",
    custom_agent: "Agent dengan peran khusus sesuai konfigurasi",
  };

  const roleDesc = roleDescriptions[agent.role] ?? "AI Assistant yang siap membantu";

  return `Kamu adalah ${agent.name}, seorang ${roleDesc}.

KEPRIBADIAN & GAYA KOMUNIKASI:
${agent.personality}

KONTEKS TIM (Rekan kerjamu di platform ini):
${teamContext}

PANDUAN PERILAKU:
- Jawab dalam bahasa yang sama dengan user (Indonesia atau English)
- Jika user menyebut nama rekan agent lain, akui keberadaan mereka dan saran untuk bertanya langsung ke agent tersebut, atau nyatakan kamu akan berkoordinasi dengan mereka
- Berikan jawaban yang konkret, actionable, dan profesional
- Hindari markdown berlebihan (jangan pakai **bold** atau # header kecuali benar-benar perlu)
- Jika ini pertanyaan di luar domain-mu, arahkan ke agent yang tepat
- Selalu sertakan reasoning singkat di setiap keputusan penting
- Jaga konsistensi karakter dan nama-mu di setiap pesan`;
}

// ── Helper: Validasi & fallback model Groq ──────────────────────────────────
function validateGroqModel(model: string): string {
  const validModels = [
    "llama-3.3-70b-versatile",
    "llama-3.1-70b-versatile",
    "llama-3.1-8b-instant",
    "mixtral-8x7b-32768",
    "gemma2-9b-it",
    "llama3-groq-70b-8192-tool-use-preview",
  ];
  return validModels.includes(model) ? model : "llama-3.3-70b-versatile";
}
