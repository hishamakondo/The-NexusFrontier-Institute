"use client";

import { Plus, Trash2, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { extractDomainLabel, normalizeExternalUrl } from "@/lib/storage";
import {
  DISCIPLINES,
  STATUS_BY_KIND,
  type Discipline,
  type MilestoneItem,
  type ResourceKind,
  type ResourceStatus,
  type StemResource,
} from "@/lib/types";

interface ResourceModalProps {
  open: boolean;
  initialKind: ResourceKind;
  editing: StemResource | null;
  onClose: () => void;
  onSave: (resource: StemResource) => void;
}

const KIND_OPTIONS: { id: ResourceKind; label: string }[] = [
  { id: "bookmark", label: "Bookmark" },
  { id: "research", label: "Research Work" },
  { id: "innovation", label: "Innovation" },
];

export default function ResourceModal({
  open,
  initialKind,
  editing,
  onClose,
  onSave,
}: ResourceModalProps) {
  const [kind, setKind] = useState<ResourceKind>(initialKind);
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [discipline, setDiscipline] = useState<Discipline>("Computing & AI");
  const [status, setStatus] = useState<ResourceStatus>("Active");
  const [url, setUrl] = useState("");
  const [sourceLabel, setSourceLabel] = useState("");
  const [authors, setAuthors] = useState("");
  const [year, setYear] = useState<string>(String(new Date().getFullYear()));
  const [tagsInput, setTagsInput] = useState("");
  const [notes, setNotes] = useState("");
  const [pinned, setPinned] = useState(false);
  const [milestones, setMilestones] = useState<MilestoneItem[]>([]);
  const [newMilestone, setNewMilestone] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setKind(editing.kind);
      setTitle(editing.title);
      setSummary(editing.summary);
      setDiscipline(editing.discipline);
      setStatus(editing.status);
      setUrl(editing.url);
      setSourceLabel(editing.sourceLabel);
      setAuthors(editing.authors ?? "");
      setYear(String(editing.year));
      setTagsInput(editing.tags.join(", "));
      setNotes(editing.notes);
      setPinned(editing.pinned);
      setMilestones(editing.milestones ?? []);
    } else {
      setKind(initialKind);
      setTitle("");
      setSummary("");
      setDiscipline("Computing & AI");
      setStatus(initialKind === "innovation" ? "Concept" : "Active");
      setUrl("");
      setSourceLabel("");
      setAuthors("");
      setYear(String(new Date().getFullYear()));
      setTagsInput("");
      setNotes("");
      setPinned(false);
      setMilestones([]);
    }
    setNewMilestone("");
    setError("");
  }, [open, editing, initialKind]);

  const handleKindChange = (nextKind: ResourceKind) => {
    setKind(nextKind);
    const valid = STATUS_BY_KIND[nextKind];
    if (!valid.includes(status)) {
      setStatus(valid[0]);
    }
  };

  const handleAddMilestone = () => {
    const label = newMilestone.trim();
    if (!label) return;
    setMilestones((prev) => [
      ...prev,
      { id: `ms-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, label, done: false },
    ]);
    setNewMilestone("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError("Please enter a title.");
      return;
    }

    const parsedYear = Number.parseInt(year, 10);
    const safeYear =
      Number.isFinite(parsedYear) && parsedYear >= 1900 && parsedYear <= 2100
        ? parsedYear
        : new Date().getFullYear();

    const normalizedUrl = normalizeExternalUrl(url);
    const fallbackLabel =
      kind === "research"
        ? "Research Work"
        : kind === "innovation"
        ? "Engineering Build"
        : "Reference";

    const now = new Date().toISOString();
    const tags = tagsInput
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    const record: StemResource = {
      id: editing?.id ?? `${kind.slice(0, 3)}-${Date.now()}`,
      kind,
      title: cleanTitle,
      summary: summary.trim() || "No summary provided yet.",
      discipline,
      url: normalizedUrl,
      sourceLabel:
        sourceLabel.trim() || extractDomainLabel(normalizedUrl, fallbackLabel),
      authors: authors.trim() || undefined,
      year: safeYear,
      status,
      pinned,
      tags,
      notes: notes.trim(),
      milestones: kind === "innovation" ? milestones : undefined,
      createdAt: editing?.createdAt ?? now,
      updatedAt: now,
    };

    onSave(record);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="resource-modal-title"
        >
          <motion.button
            type="button"
            aria-label="Close modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/40"
          />

          <motion.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0, scale: 0.98, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-2xl max-h-[90vh] flex flex-col bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-lg shadow-xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 h-14 border-b border-slate-200 dark:border-slate-800 shrink-0">
              <h2
                id="resource-modal-title"
                className="text-base font-semibold text-slate-900 dark:text-slate-100"
              >
                {editing ? "Edit Resource" : "Add Resource"}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="p-1.5 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {error && (
                <p className="text-sm text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 rounded-md px-3 py-2">
                  {error}
                </p>
              )}

              <div className="space-y-1.5">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  Type
                </span>
                <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-md">
                  {KIND_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleKindChange(opt.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                        kind === opt.id
                          ? "bg-white dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 shadow-xs"
                          : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="res-title"
                  className="text-xs font-medium text-slate-600 dark:text-slate-400"
                >
                  Title
                </label>
                <input
                  id="res-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Sparse Attention Kernel Benchmarks"
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5 sm:col-span-1">
                  <label
                    htmlFor="res-discipline"
                    className="text-xs font-medium text-slate-600 dark:text-slate-400"
                  >
                    Discipline
                  </label>
                  <select
                    id="res-discipline"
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

                <div className="space-y-1.5">
                  <label
                    htmlFor="res-status"
                    className="text-xs font-medium text-slate-600 dark:text-slate-400"
                  >
                    Status
                  </label>
                  <select
                    id="res-status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ResourceStatus)}
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    {STATUS_BY_KIND[kind].map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="res-year"
                    className="text-xs font-medium text-slate-600 dark:text-slate-400"
                  >
                    Year
                  </label>
                  <input
                    id="res-year"
                    type="number"
                    min={1900}
                    max={2100}
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="res-summary"
                  className="text-xs font-medium text-slate-600 dark:text-slate-400"
                >
                  Summary
                </label>
                <textarea
                  id="res-summary"
                  rows={2}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Concise practical description of what this resource covers."
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="res-url"
                    className="text-xs font-medium text-slate-600 dark:text-slate-400"
                  >
                    Source URL
                  </label>
                  <input
                    id="res-url"
                    type="text"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://arxiv.org/..."
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="res-source"
                    className="text-xs font-medium text-slate-600 dark:text-slate-400"
                  >
                    Source Label
                  </label>
                  <input
                    id="res-source"
                    type="text"
                    value={sourceLabel}
                    onChange={(e) => setSourceLabel(e.target.value)}
                    placeholder="Optional (auto-derived from URL)"
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="res-authors"
                    className="text-xs font-medium text-slate-600 dark:text-slate-400"
                  >
                    Authors / Group (optional)
                  </label>
                  <input
                    id="res-authors"
                    type="text"
                    value={authors}
                    onChange={(e) => setAuthors(e.target.value)}
                    placeholder="e.g., Lab Notes, A. Researcher"
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="res-tags"
                    className="text-xs font-medium text-slate-600 dark:text-slate-400"
                  >
                    Keywords (comma-separated)
                  </label>
                  <input
                    id="res-tags"
                    type="text"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    placeholder="control, simulation, benchmarks"
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="res-notes"
                  className="text-xs font-medium text-slate-600 dark:text-slate-400"
                >
                  Technical Notes
                </label>
                <textarea
                  id="res-notes"
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Key derivations, experimental caveats, or follow-up questions."
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              {kind === "innovation" && (
                <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                    Milestones
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newMilestone}
                      onChange={(e) => setNewMilestone(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddMilestone();
                        }
                      }}
                      placeholder="Add an engineering milestone"
                      className="flex-1 px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                    <button
                      type="button"
                      onClick={handleAddMilestone}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-800 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md whitespace-nowrap shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add
                    </button>
                  </div>
                  {milestones.length > 0 && (
                    <ul className="space-y-1.5">
                      {milestones.map((m) => (
                        <li
                          key={m.id}
                          className="flex items-center justify-between gap-2 text-sm py-1"
                        >
                          <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300 cursor-pointer min-w-0">
                            <input
                              type="checkbox"
                              checked={m.done}
                              onChange={() =>
                                setMilestones((prev) =>
                                  prev.map((x) =>
                                    x.id === m.id ? { ...x, done: !x.done } : x
                                  )
                                )
                              }
                              className="h-4 w-4 rounded border-slate-300 accent-blue-700 shrink-0"
                            />
                            <span className="truncate">{m.label}</span>
                          </label>
                          <button
                            type="button"
                            aria-label="Remove milestone"
                            onClick={() =>
                              setMilestones((prev) =>
                                prev.filter((x) => x.id !== m.id)
                              )
                            }
                            className="p-1 text-slate-400 hover:text-red-600 dark:hover:text-red-400"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={pinned}
                  onChange={(e) => setPinned(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 accent-blue-700"
                />
                Pin to overview dashboard
              </label>
            </div>

            <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 shrink-0">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 rounded-md transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors"
              >
                {editing ? "Save Changes" : "Save Resource"}
              </button>
            </div>
          </motion.form>
        </div>
      )}
    </AnimatePresence>
  );
}
