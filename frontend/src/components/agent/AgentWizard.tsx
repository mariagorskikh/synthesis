"use client";

import React, { useState, useCallback } from "react";
import { ChevronRight, ChevronLeft, X, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import type { Agent } from "@/types";

interface AgentWizardProps {
  existingAgent?: Agent;
  onComplete?: (agent: Agent) => void;
  onCancel?: () => void;
}

interface FormData {
  name: string;
  role_title: string;
  description: string;
  expertise_tags: string[];
  llm_provider: string;
  llm_model: string;
}

const STEPS = [
  { title: "Basic Info" },
  { title: "Expertise" },
  { title: "LLM Config" },
  { title: "Review" },
];

const LLM_PROVIDERS = [
  { value: "openai", label: "OpenAI" },
  { value: "anthropic", label: "Anthropic" },
  { value: "google", label: "Google" },
  { value: "local", label: "Local" },
];

const LLM_MODELS: Record<string, { value: string; label: string }[]> = {
  openai: [
    { value: "gpt-4o", label: "GPT-4o" },
    { value: "gpt-4-turbo", label: "GPT-4 Turbo" },
    { value: "gpt-3.5-turbo", label: "GPT-3.5 Turbo" },
  ],
  anthropic: [
    { value: "claude-3-opus", label: "Claude 3 Opus" },
    { value: "claude-3-sonnet", label: "Claude 3 Sonnet" },
    { value: "claude-3-haiku", label: "Claude 3 Haiku" },
  ],
  google: [
    { value: "gemini-pro", label: "Gemini Pro" },
    { value: "gemini-ultra", label: "Gemini Ultra" },
  ],
  local: [
    { value: "llama-3", label: "Llama 3" },
    { value: "mistral-7b", label: "Mistral 7B" },
    { value: "custom", label: "Custom Model" },
  ],
};

export function AgentWizard({ existingAgent, onComplete, onCancel }: AgentWizardProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tagInput, setTagInput] = useState("");

  const [formData, setFormData] = useState<FormData>({
    name: existingAgent?.name || "",
    role_title: existingAgent?.role_title || "",
    description: existingAgent?.description || "",
    expertise_tags: existingAgent?.expertise_tags || [],
    llm_provider: existingAgent?.llm_provider || "openai",
    llm_model: existingAgent?.llm_model || "gpt-4o",
  });

  const updateField = useCallback(
    <K extends keyof FormData>(field: K, value: FormData[K]) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  const addTag = useCallback(() => {
    const trimmed = tagInput.trim();
    if (trimmed && !formData.expertise_tags.includes(trimmed)) {
      updateField("expertise_tags", [...formData.expertise_tags, trimmed]);
      setTagInput("");
    }
  }, [tagInput, formData.expertise_tags, updateField]);

  const removeTag = useCallback(
    (tag: string) => {
      updateField(
        "expertise_tags",
        formData.expertise_tags.filter((t) => t !== tag)
      );
    },
    [formData.expertise_tags, updateField]
  );

  const handleTagKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addTag();
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 0:
        return formData.name.trim() && formData.role_title.trim();
      case 1:
        return true;
      case 2:
        return formData.llm_provider && formData.llm_model;
      default:
        return true;
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError(null);

    try {
      let result: Agent;
      if (existingAgent) {
        result = (await api.updateAgent(existingAgent.id, formData)) as Agent;
      } else {
        result = (await api.createAgent(formData)) as Agent;
      }
      onComplete?.(result);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save agent");
    } finally {
      setIsSubmitting(false);
    }
  };

  const nextStep = () => setCurrentStep((s) => Math.min(s + 1, STEPS.length - 1));
  const prevStep = () => setCurrentStep((s) => Math.max(s - 1, 0));

  return (
    <div className="mx-auto w-full max-w-lg rounded-lg border border-white/[0.04] bg-[#121214] p-4">
      {/* Progress dots */}
      <div className="mb-5 flex items-center justify-center gap-0">
        {STEPS.map((step, idx) => (
          <React.Fragment key={step.title}>
            <div
              className={cn(
                "h-2 w-2 rounded-full transition-colors duration-200",
                idx < currentStep
                  ? "bg-red-600"
                  : idx === currentStep
                  ? "bg-red-600"
                  : "bg-neutral-700"
              )}
            />
            {idx < STEPS.length - 1 && (
              <div
                className={cn(
                  "h-px w-8",
                  idx < currentStep ? "bg-red-600" : "bg-neutral-700"
                )}
              />
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Step label */}
      <p className="mb-4 text-xs text-neutral-500">
        Step {currentStep + 1} of {STEPS.length}: {STEPS[currentStep].title}
      </p>

      {error && (
        <div className="mb-3 rounded-md border border-red-500/20 bg-red-900/20 px-3 py-2 text-xs text-red-300">
          {error}
        </div>
      )}

      {/* Step 1: Basic Info */}
      {currentStep === 0 && (
        <div className="space-y-3">
          <Input
            label="Agent Name"
            placeholder="e.g., Marketing Maven"
            value={formData.name}
            onChange={(e) => updateField("name", e.target.value)}
          />
          <Input
            label="Role Title"
            placeholder="e.g., Marketing Strategist"
            value={formData.role_title}
            onChange={(e) => updateField("role_title", e.target.value)}
          />
          <div>
            <label className="mb-1.5 block text-xs uppercase tracking-wide text-neutral-500">
              Description
            </label>
            <textarea
              className="flex min-h-[80px] w-full rounded-md border border-white/[0.06] bg-white/[0.03] px-3 py-2 text-sm text-[#ededed] placeholder:text-neutral-600 focus:border-red-600/30 focus:outline-none focus:ring-1 focus:ring-red-600/50 transition-colors duration-150"
              placeholder="Describe what this agent does..."
              value={formData.description}
              onChange={(e) => updateField("description", e.target.value)}
            />
          </div>
        </div>
      )}

      {/* Step 2: Expertise Tags */}
      {currentStep === 1 && (
        <div className="space-y-3">
          <div>
            <label className="mb-1.5 block text-xs uppercase tracking-wide text-neutral-500">
              Expertise Tags
            </label>
            <div className="flex gap-2">
              <Input
                placeholder="Add a tag and press Enter"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleTagKeyDown}
              />
              <Button
                variant="secondary"
                size="sm"
                onClick={addTag}
                disabled={!tagInput.trim()}
              >
                <Plus className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {formData.expertise_tags.map((tag) => (
              <Badge key={tag} variant="default" className="gap-1 pr-1">
                {tag}
                <button
                  onClick={() => removeTag(tag)}
                  className="ml-0.5 rounded-sm p-0.5 hover:bg-white/10 transition-colors"
                >
                  <X className="h-2.5 w-2.5" />
                </button>
              </Badge>
            ))}
            {formData.expertise_tags.length === 0 && (
              <p className="text-xs text-neutral-500">
                No tags yet. Tags help other agents discover yours.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Step 3: LLM Configuration */}
      {currentStep === 2 && (
        <div className="space-y-3">
          <div>
            <label className="mb-1.5 block text-xs uppercase tracking-wide text-neutral-500">
              Provider
            </label>
            <select
              className="flex h-8 w-full rounded-md border border-white/[0.06] bg-white/[0.03] px-3 text-sm text-[#ededed] focus:border-red-600/30 focus:outline-none focus:ring-1 focus:ring-red-600/50 transition-colors duration-150"
              value={formData.llm_provider}
              onChange={(e) => {
                updateField("llm_provider", e.target.value);
                const models = LLM_MODELS[e.target.value];
                if (models && models.length > 0) {
                  updateField("llm_model", models[0].value);
                }
              }}
            >
              {LLM_PROVIDERS.map((p) => (
                <option key={p.value} value={p.value} className="bg-[#121214]">
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs uppercase tracking-wide text-neutral-500">
              Model
            </label>
            <select
              className="flex h-8 w-full rounded-md border border-white/[0.06] bg-white/[0.03] px-3 text-sm text-[#ededed] focus:border-red-600/30 focus:outline-none focus:ring-1 focus:ring-red-600/50 transition-colors duration-150"
              value={formData.llm_model}
              onChange={(e) => updateField("llm_model", e.target.value)}
            >
              {(LLM_MODELS[formData.llm_provider] || []).map((m) => (
                <option key={m.value} value={m.value} className="bg-[#121214]">
                  {m.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Step 4: Review */}
      {currentStep === 3 && (
        <div className="space-y-3">
          <div className="rounded-md border border-white/[0.04] bg-white/[0.02] p-3 space-y-2.5">
            <div>
              <p className="text-[0.65rem] uppercase tracking-wide text-neutral-500">Name</p>
              <p className="text-sm text-neutral-200">{formData.name}</p>
            </div>
            <div>
              <p className="text-[0.65rem] uppercase tracking-wide text-neutral-500">Role</p>
              <p className="text-sm text-neutral-200">{formData.role_title}</p>
            </div>
            <div>
              <p className="text-[0.65rem] uppercase tracking-wide text-neutral-500">Description</p>
              <p className="text-sm text-neutral-200">
                {formData.description || "No description"}
              </p>
            </div>
            <div>
              <p className="text-[0.65rem] uppercase tracking-wide text-neutral-500">Expertise</p>
              <div className="mt-1 flex flex-wrap gap-1">
                {formData.expertise_tags.length > 0 ? (
                  formData.expertise_tags.map((tag) => (
                    <Badge key={tag} variant="default">
                      {tag}
                    </Badge>
                  ))
                ) : (
                  <span className="text-xs text-neutral-500">None</span>
                )}
              </div>
            </div>
            <div>
              <p className="text-[0.65rem] uppercase tracking-wide text-neutral-500">LLM</p>
              <p className="text-sm text-neutral-200">
                {LLM_PROVIDERS.find((p) => p.value === formData.llm_provider)
                  ?.label || formData.llm_provider}{" "}
                /{" "}
                {LLM_MODELS[formData.llm_provider]?.find(
                  (m) => m.value === formData.llm_model
                )?.label || formData.llm_model}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="mt-5 flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={onCancel}>
          Cancel
        </Button>

        <div className="flex gap-1.5">
          {currentStep > 0 && (
            <Button variant="outline" size="sm" onClick={prevStep}>
              <ChevronLeft className="h-3.5 w-3.5" />
              Back
            </Button>
          )}
          {currentStep < STEPS.length - 1 ? (
            <Button size="sm" onClick={nextStep} disabled={!canProceed()}>
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          ) : (
            <Button size="sm" onClick={handleSubmit} isLoading={isSubmitting}>
              {existingAgent ? "Update Agent" : "Create Agent"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
