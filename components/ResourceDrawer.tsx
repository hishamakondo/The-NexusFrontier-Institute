"use client";

import {
  ArrowUpRight,
  Check,
  Copy,
  Loader2,
  Pencil,
  Pin,
  PinOff,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import {
  buildBibtexCitation,
  buildPlainCitation,
  formatShortDate,
} from "@/lib/storage";
import {
  STATUS_BY_KIND,
  type ResourceStatus,
  type StemResource,
} from "@/lib/types";

interface ResourceDrawerProps {
  resource: StemResource | null;
  onClose: () => void;
  onEdit: (resource: StemResource) => void;
  onDelete: (id: string) => void;
  onTogglePin: (id: string) => void;
  onChangeStatus: (id: string, status: ResourceStatus) => void;
  onToggleMilestone: (resourceId: string, milestoneId: string) => void;
  onApplyAbstract?: (
    resourceId: string,
    updates: { summary: string; tags: string[] }
  ) => void;
}

const KIND_LABELS: Record<StemResource["kind"], string> = {
  bookmark: "Technical Bookmark",
  research: "Research Work",
  innovation: "Innovation Build",
};

export default function ResourceDrawer({
  resource,
  onClose,
  onEdit,
  onDelete,
  onTogglePin,
  onChangeStatus,
  onToggleMilestone,
  onApplyAbstract,
}: ResourceDrawerProps) {
  const [copiedMode, setCopiedMode] = useState<"plain" | "bibtex" | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiDraft, setAiDraft] = useState<{
    abstract: string;
    keywords: string[];
  } | null>(null);

  const activeResourceId = resource?.id ?? "";
  useEffect(() => {
    setAiDraft(null);
    setAiError(null);
    setCopiedMode(null);
  }, [activeResourceId]);

  const handleSuggestAbstract = async (item: StemResource) => {
    const sourceText = [item.notes.trim(), item.summary.trim()]
      .filter(Boolean)
      .join("\n\n");
    if (sourceText.length < 20) {
      setAiError("Add at least 20 characters of technical notes first.");
      return;
    }
    setAiLoading(true);
    setAiError(null);
    setAiDraft(null);
    try {
      const res = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: item.title,
          discipline: item.discipline,
          notes: sourceText,
          tone: "concise",
        }),
      });
      const data = (await res.json()) as {
        abstract?: string;
        suggestedKeywords?: string[];
        error?: string;
      };
      if (!res.ok) {
        setAiError(data.error || "Could not generate an abstract.");
        return;
      }
      if (data.abstract) {
        setAiDraft({
          abstract: data.abstract,
          keywords: Array.isArray(data.suggestedKeywords)
            ? data.suggestedKeywords
            : [],
        });
      }
    } catch {
      setAiError("Network error while contacting the summary service.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleCopy = async (mode: "plain" | "bibtex", item: StemResource) => {
    const text =
      mode === "bibtex" ? buildBibtexCitation(item) : buildPlainCitation(item);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMode(mode);
      window.setTimeout(() => setCopiedMode(null), 1800);
    } catch {
      // Clipboard unavailable in restricted contexts
    }
  };

  return (
    <AnimatePresence>
      {resource && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="drawer-resource-title"
        >
          <motion.button
            type="button"
            aria-label="Close detail panel"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/35"
          />

          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-xl bg-white dark:bg-[#0F172A] border-l border-slate-200 dark:border-slate-800 h-full flex flex-col shadow-xl"
          >
            <div className="flex items-center justify-between gap-4 px-6 h-16 border-b border-slate-200 dark:border-slate-800 shrink-0">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {KIND_LABELS[resource.kind]}
                <span aria-hidden="true"> · </span>
                {resource.discipline}
              </p>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onTogglePin(resource.id)}
                  aria-label={resource.pinned ? "Unpin" : "Pin"}
                  className={`p-2 rounded-md transition-colors ${
                    resource.pinned
                      ? "text-blue-700 bg-blue-50 dark:text-blue-300 dark:bg-blue-950/60"
                      : "text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                  }`}
                >
                  {resource.pinned ? (
                    <PinOff className="w-4 h-4" />
                  ) : (
                    <Pin className="w-4 h-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onEdit(resource)}
                  aria-label="Edit resource"
                  className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close detail panel"
                  className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
              <div>
                <h2
                  id="drawer-resource-title"
                  className="text-xl font-bold text-slate-900 dark:text-slate-100 leading-snug text-balance"
                >
                  {resource.title}
                </h2>
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>{resource.sourceLabel}</span>
                  {resource.authors && (
                    <>
                      <span aria-hidden="true"> · </span>
                      <span>{resource.authors}</span>
                    </>
                  )}
                  <span aria-hidden="true"> · </span>
                  <span className="font-mono tabular-nums">{resource.year}</span>
                  <span aria-hidden="true"> · </span>
                  <span className="font-mono tabular-nums">
                    Updated {formatShortDate(resource.updatedAt)}
                  </span>
                </p>
              </div>

              <p className="text-[15px] leading-relaxed text-slate-700 dark:text-slate-300">
                {resource.summary}
              </p>

              <div className="space-y-2">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Status
                </p>
                <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-md">
                  {STATUS_BY_KIND[resource.kind].map((st) => {
                    const active = resource.status === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => onChangeStatus(resource.id, st)}
                        className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? "bg-white dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 shadow-xs"
                            : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
                        }`}
                      >
                        {st}
                      </button>
                    );
                  })}
                </div>
              </div>

              {resource.url && (
                <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                    External Source
                  </p>
                  <a
                    href={resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-medium text-blue-700 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 break-all"
                  >
                    <span>{resource.url}</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" />
                  </a>
                </div>
              )}

              {resource.milestones && resource.milestones.length > 0 && (
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Milestones
                    </p>
                    <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                      {resource.milestones.filter((m) => m.done).length}/
                      {resource.milestones.length} completed
                    </span>
                  </div>
                  <ul className="space-y-2.5">
                    {resource.milestones.map((m) => (
                      <li key={m.id}>
                        <label className="flex items-start gap-2.5 text-sm cursor-pointer text-slate-700 dark:text-slate-300">
                          <input
                            type="checkbox"
                            checked={m.done}
                            onChange={() => onToggleMilestone(resource.id, m.id)}
                            className="mt-0.5 h-4 w-4 rounded border-slate-300 dark:border-slate-600 accent-blue-700 shrink-0"
                          />
                          <span
                            className={
                              m.done
                                ? "line-through text-slate-400 dark:text-slate-500"
                                : ""
                            }
                          >
                            {m.label}
                          </span>
                        </label>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Technical Notes
                  </p>
                  {onApplyAbstract && (
                    <button
                      type="button"
                      disabled={aiLoading}
                      onClick={() => handleSuggestAbstract(resource)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-blue-700 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/50 rounded-md transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
                    >
                      {aiLoading ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5" />
                      )}
                      {aiLoading ? "Analyzing…" : "Suggest Abstract"}
                    </button>
                  )}
                </div>

                {aiError && (
                  <p className="text-xs text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 rounded-md px-3 py-2">
                    {aiError}
                  </p>
                )}

                {aiDraft && onApplyAbstract && (
                  <div className="bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/60 rounded-md p-3.5 space-y-2.5">
                    <p className="text-xs font-medium text-blue-800 dark:text-blue-300">
                      Suggested Abstract
                    </p>
                    <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                      {aiDraft.abstract}
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const mergedTags = Array.from(
                            new Set([...resource.tags, ...aiDraft.keywords])
                          );
                          onApplyAbstract(resource.id, {
                            summary: aiDraft.abstract,
                            tags: mergedTags,
                          });
                          setAiDraft(null);
                        }}
                        className="px-3 py-1.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors"
                      >
                        Apply as Summary
                      </button>
                      <button
                        type="button"
                        onClick={() => setAiDraft(null)}
                        className="px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 rounded-md transition-colors"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                )}

                {resource.notes.trim() ? (
                  <div className="text-sm leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-wrap bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-md p-4">
                    {resource.notes}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    No technical notes recorded yet. Click Edit to add observations
                    or citations.
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Citation
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy("plain", resource)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-md transition-colors whitespace-nowrap shrink-0"
                  >
                    {copiedMode === "plain" ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    {copiedMode === "plain" ? "Citation Copied" : "Copy Citation"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy("bibtex", resource)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-md transition-colors whitespace-nowrap shrink-0"
                  >
                    {copiedMode === "bibtex" ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    {copiedMode === "bibtex" ? "BibTeX Copied" : "Copy BibTeX"}
                  </button>
                </div>
              </div>

              {resource.tags.length > 0 && (
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Keywords
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {resource.tags.join(" · ")}
                  </p>
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0 bg-slate-50/70 dark:bg-slate-900/50">
              <button
                type="button"
                onClick={() => onDelete(resource.id)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40 rounded-md transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onEdit(resource)}
                  className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors"
                >
                  Edit Resource
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
