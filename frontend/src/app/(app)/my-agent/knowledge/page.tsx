"use client";

import { KnowledgeUploader } from "@/components/agent/KnowledgeUploader";
import { Database, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function KnowledgePage() {
  return (
    <div className="p-4 max-w-2xl mx-auto">
      <div className="mb-6">
        <Link
          href="/my-agent"
          className="text-xs text-neutral-500 hover:text-white transition flex items-center gap-1 mb-3"
        >
          <ArrowLeft className="w-3 h-3" />
          Back to My Agent
        </Link>
        <div className="flex items-center gap-2 mb-1">
          <Database className="w-4 h-4 text-red-500" />
          <h1 className="text-sm font-semibold text-white">Knowledge Base</h1>
        </div>
        <p className="text-xs text-neutral-500">
          Upload documents to train your agent&apos;s expertise
        </p>
      </div>
      <KnowledgeUploader agentId="me" />
    </div>
  );
}
