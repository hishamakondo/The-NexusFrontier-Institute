"use client";

import {
  Check,
  Copy,
  FilePlus2,
  Loader2,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { useMemo, useState } from "react";
import { DISCIPLINES, type Discipline, type StemResource } from "@/lib/types";

interface SummaryResult {
  suggestedTitle: string;
  abstract: string;
  keyFindings: string[];
  openQuestions: string[];
  suggestedKeywords: string[];
}

type ToneOption = "concise" | "academic" | "executive";

interface SummaryStudioViewProps {
  resources: StemResource[];
  onApplyToResource: (
    resourceId: string,
    updates: { summary: string; tags: string[]; title?: string }
  ) => void;
  onSaveAsNewResearch: (resource: StemResource) => void;
}

const TONE_OPTIONS: { id: ToneOption; label: string }[] = [
  { id: "concise", label: "Concise" },
  { id: "academic", label: "Academic" },
  { id: "executive", label: "Executive" },
];

export default function SummaryStudioView({
  resources,
  onApplyToResource,
  onSaveAsNewResearch,
}: SummaryStudioViewProps) {
  const [selectedResourceId, setSelectedResourceId] = useState<string>("");
  const [title, setTitle] = useState("");
  const [discipline, setDiscipline] = useState<Discipline>("Computing & AI");
  const [tone, setTone] = useState<ToneOption>("concise");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SummaryResult | null>(null);
  const [copiedAbstract, setCopiedAbstract] = useState(false);
  const [appliedState, setAppliedState] = useState(false);

  const selectedResource = useMemo(
    () => resources.find((r) => r.id === selectedResourceId) ?? null,
    [resources, selectedResourceId]
  );

  const handleLoadResource = (id: string) => {
    setSelectedResourceId(id);
    setResult(null);
    setError(null);
    setAppliedState(false);
    if (!id) return;
    const item = resources.find((r) => r.id === id);
    if (!item) return;
    setTitle(item.title);
    setDiscipline(item.discipline);
    setNotes(
      [item.notes.trim(), item.summary.trim()].filter(Boolean).join("\n\n")
    );
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setAppliedState(false);

    if (notes.trim().length < 20) {
      setError("Enter at least 20 characters of technical notes to analyze.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          discipline,
          notes,
          tone,
        }),
      });
      const data = (await response.json()) as Partial<SummaryResult> & {
        error?: string;
      };
      if (!response.ok) {
        setError(data.error || "Unable to generate research summary.");
        return;
      }
      setResult({
        suggestedTitle: data.suggestedTitle || title || "Research Synthesis",
        abstract: data.abstract || "",
        keyFindings: data.keyFindings || [],
        openQuestions: data.openQuestions || [],
        suggestedKeywords: data.suggestedKeywords || [],
      });
    } catch {
      setError("Network error while contacting the summary service.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopyAbstract = async () => {
    if (!result?.abstract) return;
    try {
      await navigator.clipboard.writeText(result.abstract);
      setCopiedAbstract(true);
      window.setTimeout(() => setCopiedAbstract(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleApply = () => {
    if (!selectedResource || !result) return;
    const mergedTags = Array.from(
      new Set([...selectedResource.tags, ...result.suggestedKeywords])
    );
    onApplyToResource(selectedResource.id, {
      summary: result.abstract,
      tags: mergedTags,
    });
    setAppliedState(true);
  };

  const handleSaveNew = () => {
    if (!result) return;
    const now = new Date().toISOString();
    const record: StemResource = {
      id: `res-${Date.now()}`,
      kind: "research",
      title: result.suggestedTitle || title.trim() || "Research Synthesis",
      summary: result.abstract,
      discipline,
      url: selectedResource?.url ?? "",
      sourceLabel: "Summary Studio",
      authors: selectedResource?.authors,
      year: new Date().getUTCFullYear(),
      status: "Active",
      pinned: false,
      tags: result.suggestedKeywords,
      notes: [
        notes.trim(),
        result.keyFindings.length
          ? `\nKey findings:\n${result.keyFindings.map((f) => `- ${f}`).join("\n")}`
          : "",
        result.openQuestions.length
          ? `\nOpen questions:\n${result.openQuestions.map((q) => `- ${q}`).join("\n")}`
          : "",
      ]
        .filter(Boolean)
        .join("\n"),
      createdAt: now,
      updatedAt: now,
    };
    onSaveAsNewResearch(record);
    setAppliedState(true);
  };

  const handleClear = () => {
    setSelectedResourceId("");
    setTitle("");
    setNotes("");
    setResult(null);
    setError(null);
    setAppliedState(false);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={handleGenerate}
        className="xl:col-span-6 bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-4"
      >
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Source Notes
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Load an existing entry or paste raw observations
            </p>
          </div>
          {(title || notes || result) && (
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Clear
            </button>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="sum-load-resource"
            className="text-xs font-medium text-slate-600 dark:text-slate-400"
          >
            Load from Repository (optional)
          </label>
          <select
            id="sum-load-resource"
            value={selectedResourceId}
            onChange={(e) => handleLoadResource(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="">Start from blank notes…</option>
            {resources.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title} ({item.discipline})
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="sum-title"
              className="text-xs font-medium text-slate-600 dark:text-slate-400"
            >
              Working Title
            </label>
            <input
              id="sum-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Solid-State Electrolyte Notes"
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="sum-discipline"
              className="text-xs font-medium text-slate-600 dark:text-slate-400"
            >
              Discipline
            </label>
            <select
              id="sum-discipline"
              value={discipline}
              onChange={(e) => setDiscipline(e.target.value as Discipline)}
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              {DISCIPLINES.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="sum-notes"
              className="text-xs font-medium text-slate-600 dark:text-slate-400"
            >
              Technical Notes
            </label>
            <span className="font-mono text-[11px] text-slate-400 tabular-nums">
              {notes.length} chars
            </span>
          </div>
          <textarea
            id="sum-notes"
            rows={10}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Paste experimental logs, bullet observations, benchmark measurements, or literature excerpts…"
            className="w-full px-3 py-2.5 text-sm leading-relaxed bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Style
            </span>
            <div className="inline-flex items-center gap-0.5 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-md">
              {TONE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTone(opt.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                    tone === opt.id
                      ? "bg-white dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            {loading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            {loading ? "Analyzing Notes…" : "Generate Summary"}
          </button>
        </div>

        {error && (
          <p className="text-sm text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 rounded-md px-3 py-2">
            {error}
          </p>
        )}
      </form>

      <section className="xl:col-span-6 bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-5 min-h-[420px]">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Suggested Abstract & Synthesis
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Grounded strictly in the technical notes you submit
            </p>
          </div>
          {result?.abstract && (
            <button
              type="button"
              onClick={handleCopyAbstract}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              {copiedAbstract ? (
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              {copiedAbstract ? "Copied" : "Copy Abstract"}
            </button>
          )}
        </div>

        {!result && !loading && (
          <div className="py-16 text-center space-y-2">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Ready to synthesize your notes
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
              Select a saved resource or paste raw technical observations on the
              left to generate a structured abstract, key findings, open
              questions, and keywords.
            </p>
          </div>
        )}

        {loading && (
          <div className="py-16 text-center space-y-3">
            <Loader2 className="w-5 h-5 animate-spin text-blue-700 dark:text-blue-400 mx-auto" />
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Drafting abstract and extracting technical findings…
            </p>
          </div>
        )}

        {result && !loading && (
          <div className="space-y-5">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Suggested Title
              </p>
              <h3 className="mt-1 text-base font-semibold text-slate-900 dark:text-slate-100">
                {result.suggestedTitle}
              </h3>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                Abstract
              </p>
              <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-md p-4">
                {result.abstract}
              </p>
            </div>

            {result.keyFindings.length > 0 && (
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                  Key Findings
                </p>
                <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
                  {result.keyFindings.map((finding, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {finding}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {result.openQuestions.length > 0 && (
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                  Open Questions
                </p>
                <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
                  {result.openQuestions.map((question, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {question}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {result.suggestedKeywords.length > 0 && (
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                  Suggested Keywords
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  {result.suggestedKeywords.join(" · ")}
                </p>
              </div>
            )}

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-2">
              {selectedResource && (
                <button
                  type="button"
                  onClick={handleApply}
                  disabled={appliedState}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  {appliedState ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  {appliedState
                    ? "Applied to Resource"
                    : "Apply Abstract to Selected Resource"}
                </button>
              )}
              <button
                type="button"
                onClick={handleSaveNew}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-800 dark:text-slate-100 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                <FilePlus2 className="w-3.5 h-3.5" />
                Save as New Research Note
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
