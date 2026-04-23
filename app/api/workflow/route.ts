import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// GET /api/workflow — ambil semua workflow user
export async function GET(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const workflowId = searchParams.get("id");

  if (workflowId) {
    // Ambil 1 workflow spesifik
    const { data, error } = await supabase
      .from("workflows")
      .select("*, agents(*)")
      .eq("id", workflowId)
      .eq("user_id", user.id)
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 404 });
    return NextResponse.json({ workflow: data });
  }

  // Ambil semua workflow
  const { data, error } = await supabase
    .from("workflows")
    .select("id, name, description, is_deployed, node_count, deployed_at, created_at, updated_at")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ workflows: data });
}

// POST /api/workflow — create atau update workflow
export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { id, name, nodes, edges, is_deployed } = body;

  // Upsert workflow
  const { data: workflow, error } = await supabase
    .from("workflows")
    .upsert({
      id: id ?? undefined, // undefined = generate baru
      user_id: user.id,
      name: name ?? "Untitled Workflow",
      nodes: nodes ?? [],
      edges: edges ?? [],
      is_deployed: is_deployed ?? false,
      deployed_at: is_deployed ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    }, {
      onConflict: "id",
      ignoreDuplicates: false,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Jika di-deploy, sync agents ke tabel agents
  if (is_deployed && nodes) {
    await syncAgentsFromWorkflow(supabase, user.id, workflow.id, nodes);
  }

  return NextResponse.json({ workflow, success: true });
}

// DELETE /api/workflow?id=xxx
export async function DELETE(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const workflowId = searchParams.get("id");

  if (!workflowId) {
    return NextResponse.json({ error: "ID workflow diperlukan" }, { status: 400 });
  }

  const { error } = await supabase
    .from("workflows")
    .delete()
    .eq("id", workflowId)
    .eq("user_id", user.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}

// ── Helper: Sync agents dari workflow nodes ke tabel agents ─────────────────
async function syncAgentsFromWorkflow(
  supabase: any,
  userId: string,
  workflowId: string,
  nodes: any[]
) {
  const agentNodes = nodes.filter((n: any) => n.category === "agent" && n.agentConfig);

  for (const node of agentNodes) {
    const config = node.agentConfig;
    await supabase.from("agents").upsert({
      workflow_id: workflowId,
      node_id: node.id,
      user_id: userId,
      name: config.name,
      role: config.role,
      personality: config.personality,
      objective: config.objective,
      skills: config.skills ?? [],
      llm_provider: config.llmProvider,
      llm_model: config.llmModel,
      llm_temperature: parseFloat(config.llmTemperature ?? "0.7"),
      system_prompt: config.llmSystemPrompt,
      color: getRoleColor(config.role),
      avatar: config.name.slice(0, 2).toUpperCase(),
      is_active: true,
      updated_at: new Date().toISOString(),
    }, {
      onConflict: "workflow_id,node_id",
      ignoreDuplicates: false,
    });
  }
}

function getRoleColor(role: string): string {
  const colors: Record<string, string> = {
    reksa: "#065F46", azvyr: "#B45309", nexus: "#0E7490",
    veritas: "#6D28D9", finan: "#92400E", artha: "#EF4444",
    deva: "#6366F1", service: "#10B981", custom_agent: "#475569",
  };
  return colors[role] ?? "#475569";
}
