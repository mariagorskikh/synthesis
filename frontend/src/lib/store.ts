import { create } from "zustand";
import type { Agent, CanvasNode, CanvasEdge, ChatMessage, ActivityItem } from "@/types";

interface SynapseStore {
  // Auth
  user: { id: string; email: string; name: string; role: string; team: string } | null;
  setUser: (user: SynapseStore["user"]) => void;

  // Agents
  agents: Agent[];
  setAgents: (agents: Agent[]) => void;
  selectedAgent: Agent | null;
  setSelectedAgent: (agent: Agent | null) => void;

  // Canvas
  canvasNodes: CanvasNode[];
  canvasEdges: CanvasEdge[];
  setCanvasNodes: (nodes: CanvasNode[]) => void;
  setCanvasEdges: (edges: CanvasEdge[]) => void;
  addCanvasNode: (node: CanvasNode) => void;
  updateNodePosition: (id: string, position: { x: number; y: number }) => void;

  // Chat
  chatMessages: ChatMessage[];
  addChatMessage: (msg: ChatMessage) => void;
  clearChat: () => void;
  isQuerying: boolean;
  setIsQuerying: (v: boolean) => void;

  // Activity
  activities: ActivityItem[];
  addActivity: (a: ActivityItem) => void;
  setActivities: (a: ActivityItem[]) => void;

  // UI
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  theme: "light" | "dark";
  toggleTheme: () => void;
}

export const useSynapseStore = create<SynapseStore>((set) => ({
  user: null,
  setUser: (user) => set({ user }),

  agents: [],
  setAgents: (agents) => set({ agents }),
  selectedAgent: null,
  setSelectedAgent: (selectedAgent) => set({ selectedAgent }),

  canvasNodes: [],
  canvasEdges: [],
  setCanvasNodes: (canvasNodes) => set({ canvasNodes }),
  setCanvasEdges: (canvasEdges) => set({ canvasEdges }),
  addCanvasNode: (node) =>
    set((s) => ({ canvasNodes: [...s.canvasNodes, node] })),
  updateNodePosition: (id, position) =>
    set((s) => ({
      canvasNodes: s.canvasNodes.map((n) =>
        n.id === id ? { ...n, position } : n
      ),
    })),

  chatMessages: [],
  addChatMessage: (msg) =>
    set((s) => ({ chatMessages: [...s.chatMessages, msg] })),
  clearChat: () => set({ chatMessages: [] }),
  isQuerying: false,
  setIsQuerying: (isQuerying) => set({ isQuerying }),

  activities: [],
  addActivity: (a) =>
    set((s) => ({ activities: [a, ...s.activities].slice(0, 100) })),
  setActivities: (activities) => set({ activities }),

  sidebarOpen: true,
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  theme: "dark",
  toggleTheme: () =>
    set((s) => ({ theme: s.theme === "dark" ? "light" : "dark" })),
}));
