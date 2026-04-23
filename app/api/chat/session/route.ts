import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// POST — buat sesi baru atau simpan pesan
export async function POST(req: NextRequest) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { action, workflow_id, session_id, messages } = body;

  if (action === "create_session") {
    const { data, error } = await supabase
      .from("chat_sessions")
      .insert({
        workflow_id,
        user_id: user.id,
        title: "New Session",
        status: "active",
        started_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ session: data });
  }

  if (action === "save_messages" && session_id && messages) {
    const messageInserts = messages.map((m: any) => ({
      session_id,
      workflow_id,
      role: m.role,
      content: m.content,
      agent_name: m.agentName ?? null,
      agent_role: m.agentRole ?? null,
      created_at: m.timestamp ?? new Date().toISOString(),
    }));

    const { error } = await supabase
      .from("chat_messages")
      .insert(messageInserts);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true, saved: messageInserts.length });
  }

  if (action === "end_session" && session_id) {
    const { error } = await supabase
      .from("chat_sessions")
      .update({ status: "ended", ended_at: new Date().toISOString() })
      .eq("id", session_id)
      .eq("user_id", user.id);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ error: "Action tidak valid" }, { status: 400 });
}

// GET — ambil riwayat chat
export async function GET(req: NextRequest) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const workflowId = searchParams.get("workflow_id");
  const sessionId = searchParams.get("session_id");

  if (sessionId) {
    const { data, error } = await supabase
      .from("chat_messages")
      .select("*")
      .eq("session_id", sessionId)
      .order("created_at", { ascending: true });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ messages: data });
  }

  if (workflowId) {
    const { data, error } = await supabase
      .from("chat_sessions")
      .select("*, chat_messages(count)")
      .eq("workflow_id", workflowId)
      .eq("user_id", user.id)
      .order("started_at", { ascending: false })
      .limit(20);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ sessions: data });
  }

  return NextResponse.json({ error: "workflow_id atau session_id diperlukan" }, { status: 400 });
}
