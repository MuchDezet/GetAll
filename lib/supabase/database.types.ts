export type Database = {
  public: {
    Tables: {
      workflows: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          description: string | null;
          is_deployed: boolean;
          deployed_at: string | null;
          node_count: number;
          nodes: any[];
          edges: any[];
          metadata: Record<string, any>;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["workflows"]["Row"], "id" | "node_count" | "created_at" | "updated_at">;
        Update: Partial<Database["public"]["Tables"]["workflows"]["Insert"]>;
      };
      agents: {
        Row: {
          id: string;
          workflow_id: string;
          node_id: string;
          user_id: string;
          name: string;
          role: string;
          personality: string | null;
          objective: string | null;
          skills: string[];
          llm_provider: string;
          llm_model: string;
          llm_temperature: number;
          system_prompt: string | null;
          color: string | null;
          avatar: string | null;
          is_active: boolean;
          total_messages: number;
          last_active_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["agents"]["Row"], "id" | "total_messages" | "created_at" | "updated_at">;
        Update: Partial<Database["public"]["Tables"]["agents"]["Insert"]>;
      };
      chat_sessions: {
        Row: {
          id: string;
          workflow_id: string;
          user_id: string;
          title: string | null;
          status: "active" | "ended" | "archived";
          message_count: number;
          started_at: string;
          ended_at: string | null;
          metadata: Record<string, any>;
        };
        Insert: Omit<Database["public"]["Tables"]["chat_sessions"]["Row"], "id" | "message_count">;
        Update: Partial<Database["public"]["Tables"]["chat_sessions"]["Insert"]>;
      };
      chat_messages: {
        Row: {
          id: string;
          session_id: string;
          workflow_id: string;
          agent_id: string | null;
          role: "user" | "ai" | "system";
          content: string;
          agent_name: string | null;
          agent_role: string | null;
          mentioned_agents: string[];
          token_count: number | null;
          latency_ms: number | null;
          llm_provider: string | null;
          llm_model: string | null;
          is_error: boolean;
          error_detail: string | null;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["chat_messages"]["Row"], "id">;
        Update: Partial<Database["public"]["Tables"]["chat_messages"]["Insert"]>;
      };
      trial_usage: {
        Row: {
          id: string;
          user_id: string;
          feature: string;
          usage_date: string;
          used_count: number;
          max_allowed: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["trial_usage"]["Row"], "id" | "created_at" | "updated_at">;
        Update: Partial<Database["public"]["Tables"]["trial_usage"]["Insert"]>;
      };
    };
  };
};
