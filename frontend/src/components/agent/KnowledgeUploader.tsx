"use client";

import React, { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import {
  Upload,
  FileText,
  Trash2,
  CheckCircle,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { cn, formatDate } from "@/lib/utils";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import type { KnowledgeDoc } from "@/types";

interface KnowledgeUploaderProps {
  agentId: string;
  documents?: KnowledgeDoc[];
  onUploadComplete?: () => void;
  onDeleteComplete?: () => void;
}

interface UploadingFile {
  file: File;
  status: "uploading" | "success" | "error";
  error?: string;
}

const ACCEPTED_TYPES: Record<string, string[]> = {
  "application/pdf": [".pdf"],
  "text/plain": [".txt"],
  "text/markdown": [".md"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [
    ".docx",
  ],
};

export function KnowledgeUploader({
  agentId,
  documents,
  onUploadComplete,
  onDeleteComplete,
}: KnowledgeUploaderProps) {
  const [uploadingFiles, setUploadingFiles] = useState<UploadingFile[]>([]);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      const newUploads: UploadingFile[] = acceptedFiles.map((file) => ({
        file,
        status: "uploading" as const,
      }));
      setUploadingFiles((prev) => [...prev, ...newUploads]);

      for (const upload of newUploads) {
        try {
          await api.uploadKnowledge(agentId, upload.file);
          setUploadingFiles((prev) =>
            prev.map((u) =>
              u.file === upload.file ? { ...u, status: "success" } : u
            )
          );
          onUploadComplete?.();
        } catch (err: unknown) {
          setUploadingFiles((prev) =>
            prev.map((u) =>
              u.file === upload.file
                ? {
                    ...u,
                    status: "error",
                    error:
                      err instanceof Error ? err.message : "Upload failed",
                  }
                : u
            )
          );
        }
      }

      setTimeout(() => {
        setUploadingFiles((prev) => prev.filter((u) => u.status === "error"));
      }, 3000);
    },
    [agentId, onUploadComplete]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED_TYPES,
    multiple: true,
  });

  const handleDelete = async (docId: string) => {
    setDeletingId(docId);
    try {
      await api.deleteKnowledge(agentId, docId);
      onDeleteComplete?.();
    } catch {
      // Error handling could be expanded
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-3">
      {/* Drop zone */}
      <div
        {...getRootProps()}
        className={cn(
          "cursor-pointer rounded-md border border-dashed p-5 text-center transition-all duration-150",
          isDragActive
            ? "border-red-600/40 bg-red-600/5"
            : "border-white/[0.08] bg-white/[0.02] hover:border-white/[0.12] hover:bg-white/[0.03]"
        )}
      >
        <input {...getInputProps()} />
        <Upload
          className={cn(
            "mx-auto h-7 w-7 transition-colors",
            isDragActive ? "text-red-400" : "text-neutral-600"
          )}
        />
        <p className="mt-2 text-xs font-medium text-neutral-300">
          {isDragActive
            ? "Drop files here..."
            : "Drag & drop or click to browse"}
        </p>
        <p className="mt-0.5 text-[0.65rem] text-neutral-600">
          PDF, TXT, MD, DOCX
        </p>
      </div>

      {/* Uploading files */}
      {uploadingFiles.length > 0 && (
        <div className="space-y-1.5">
          {uploadingFiles.map((upload, idx) => (
            <div
              key={`upload-${idx}`}
              className="flex items-center gap-2 rounded-md border border-white/[0.04] bg-white/[0.02] px-2.5 py-1.5"
            >
              {upload.status === "uploading" && (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-red-400" />
              )}
              {upload.status === "success" && (
                <CheckCircle className="h-3.5 w-3.5 text-emerald-400" />
              )}
              {upload.status === "error" && (
                <AlertCircle className="h-3.5 w-3.5 text-red-400" />
              )}
              <span className="flex-1 truncate text-xs text-neutral-300">
                {upload.file.name}
              </span>
              {upload.error && (
                <span className="text-[0.65rem] text-red-400">{upload.error}</span>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Existing documents */}
      {documents && documents.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-[0.65rem] uppercase tracking-wide text-neutral-500">
            Documents ({documents.length})
          </p>
          {documents.map((doc) => (
            <div
              key={doc.id}
              className="flex items-center gap-2.5 rounded-md border border-white/[0.04] bg-white/[0.02] px-3 py-2 transition-colors hover:bg-white/[0.03]"
            >
              <FileText className="h-4 w-4 shrink-0 text-neutral-500" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-neutral-300">
                  {doc.filename}
                </p>
                <p className="text-[0.65rem] text-neutral-600">
                  {doc.chunk_count} chunks &middot; {formatDate(doc.created_at)}
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleDelete(doc.id)}
                disabled={deletingId === doc.id}
                className="shrink-0 text-neutral-600 hover:text-red-400 h-6 w-6 p-0"
              >
                {deletingId === doc.id ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" />
                )}
              </Button>
            </div>
          ))}
        </div>
      )}

      {(!documents || documents.length === 0) && uploadingFiles.length === 0 && (
        <p className="text-center text-xs text-neutral-600">
          No knowledge documents yet. Upload files to give your agent expertise.
        </p>
      )}
    </div>
  );
}
