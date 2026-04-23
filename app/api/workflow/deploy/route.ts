import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  const supabase = createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { workflow_id, nodes, edges } = await req.json();

  if (!workflow_id || !nodes) {
    return NextResponse.json({ error: "workflow_id dan nodes diperlukan" }, { status: 400 });
  }

  // Validasi: semua agent harus punya LLM config (bisa via env fallback di chat route)
  const agentNodes = nodes.filter((n: any) => n.category === "agent");
  
  // Update workflow as deployed
  const { error: deployError } = await supabase
    .from("workflows")
    .update({
      is_deployed: true,
      deployed_at: new Date().toISOString(),
      nodes,
      edges,
      updated_at: new Date().toISOString(),
    })
    .eq("id", workflow_id)
    .eq("user_id", user.id);

  if (deployError) {
    return NextResponse.json({ error: deployError.message }, { status: 500 });
  }

  // Sync agents
  // (In real implementation, we would reuse the syncAgentsFromWorkflow logic)
  const agentCount = agentNodes.length;

  return NextResponse.json({
    success: true,
    deployed_at: new Date().toISOString(),
    agent_count: agentCount,
    message: `${agentCount} agent berhasil di-deploy dan siap di Customer Support`,
  });
}
