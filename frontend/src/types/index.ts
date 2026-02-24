export interface User {
  id: string;
  email: string;
  name: string;
  role: "admin" | "manager" | "employee";
  team: string;
  created_at: string;
}

export interface Agent {
  id: string;
  user_id: string;
  name: string;
  avatar_url: string;
  role_title: string;
  expertise_tags: string[];
  description: string;
  status: "active" | "idle" | "offline";
  llm_provider: string;
  llm_model: string;
  config: Record<string, unknown>;
  knowledge_count: number;
  created_at: string;
  updated_at: string;
}

export interface KnowledgeDoc {
  id: string;
  agent_id: string;
  filename: string;
  content_preview: string;
  chunk_count: number;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface Connection {
  id: string;
  source_agent_id: string;
  target_agent_id: string;
  connection_type: "collaboration" | "reporting" | "advisory" | "custom";
  permissions: {
    auto_respond: boolean;
    require_approval: boolean;
  };
  created_at: string;
}

export interface CanvasState {
  id: string;
  user_id: string;
  name: string;
  nodes: CanvasNode[];
  edges: CanvasEdge[];
  viewport: { x: number; y: number; zoom: number };
  created_at: string;
  updated_at: string;
}

export interface CanvasNode {
  id: string;
  type: "agent";
  position: { x: number; y: number };
  data: {
    agent: Agent;
    isActive: boolean;
  };
}

export interface CanvasEdge {
  id: string;
  source: string;
  target: string;
  type: "communication";
  animated: boolean;
  data: {
    connection: Connection;
    messageCount: number;
  };
}

export interface Message {
  id: string;
  from_agent_id: string;
  to_agent_id: string;
  query_text: string;
  response_text: string;
  message_type: "query" | "response" | "broadcast";
  created_at: string;
}

export interface SwarmQuery {
  id: string;
  user_id: string;
  query_text: string;
  target_agent_ids: string[];
  synthesized_response: string;
  individual_responses: {
    agent_id: string;
    agent_name: string;
    response: string;
    relevance_score: number;
  }[];
  created_at: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  agent_id?: string;
  agent_name?: string;
  timestamp: string;
}

export interface AuditEntry {
  id: string;
  user_id: string;
  agent_id: string;
  action: string;
  details: Record<string, unknown>;
  created_at: string;
}

export interface ActivityItem {
  id: string;
  type: "query" | "communication" | "knowledge_update" | "agent_created";
  description: string;
  agents_involved: string[];
  timestamp: string;
}

export interface OrgMetrics {
  total_agents: number;
  active_agents: number;
  total_queries: number;
  total_connections: number;
  queries_today: number;
  top_agents: { id: string; name: string; query_count: number }[];
  top_topics: { topic: string; count: number }[];
  knowledge_coverage: { area: string; coverage: number }[];
}
