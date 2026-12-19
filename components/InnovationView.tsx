"use client";

import { ArrowUpRight, Pin, PinOff, Plus } from "lucide-react";
import { STATUS_BY_KIND, type ResourceStatus, type StemResource } from "@/lib/types";

interface InnovationViewProps {
  items: StemResource[];
  onSelect: (item: StemResource) => void;
  onTogglePin: (id: string) => void;
  onToggleMilestone: (resourceId: string, milestoneId: string) => void;
  onChangeStatus: (id: string, status: ResourceStatus) => void;
  onAddNew: () => void;
}

export default function InnovationView({
  items,
  onSelect,
  onTogglePin,
  onToggleMilestone,
  onChangeStatus,
  onAddNew,
}: InnovationViewProps) {
  if (items.length === 0) {
    return (
      <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-lg px-6 py-16 text-center">
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          No innovation builds found
        </h3>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
          Track practical engineering prototypes, numerical benchmarks, and open
          hardware experiments with live milestones.
        </p>
        <button
          type="button"
          onClick={onAddNew}
          className="mt-5 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Innovation
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {items.map((project) => {
        const milestones = project.milestones ?? [];
        const completed = milestones.filter((m) => m.done).length;
        const pct =
          milestones.length > 0
            ? Math.round((completed / milestones.length) * 100)
            : 0;

        return (
          <article
            key={project.id}
            className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-lg p-5 flex flex-col gap-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div
                onClick={() => onSelect(project)}
                className="min-w-0 cursor-pointer group"
              >
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  <span>{project.discipline}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{project.sourceLabel}</span>
                  <span aria-hidden="true"> · </span>
                  <span className="font-mono tabular-nums">{project.year}</span>
                </p>
                <h3 className="mt-1 text-base font-semibold text-slate-900 dark:text-slate-100 group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">
                  {project.title}
                </h3>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => onTogglePin(project.id)}
                  aria-label={project.pinned ? "Unpin build" : "Pin build"}
                  className={`p-1.5 rounded-md transition-colors ${
                    project.pinned
                      ? "text-blue-700 bg-blue-50 dark:text-blue-300 dark:bg-blue-950/60"
                      : "text-slate-400 hover:text-slate-800 hover:bg-slate-100 dark:text-slate-500 dark:hover:text-slate-200 dark:hover:bg-slate-800"
                  }`}
                >
                  {project.pinned ? (
                    <PinOff className="w-3.5 h-3.5" />
                  ) : (
                    <Pin className="w-3.5 h-3.5" />
                  )}
                </button>
                {project.url && (
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${project.title}`}
                    className="p-1.5 rounded-md text-slate-400 hover:text-slate-800 hover:bg-slate-100 dark:text-slate-500 dark:hover:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>

            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {project.summary}
            </p>

            <div className="flex items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-1 p-0.5 bg-slate-100 dark:bg-slate-800/80 rounded-md">
                {STATUS_BY_KIND.innovation.map((stage) => {
                  const active = project.status === stage;
                  return (
                    <button
                      key={stage}
                      type="button"
                      onClick={() => onChangeStatus(project.id, stage)}
                      className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? "bg-white dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 shadow-xs"
                          : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
                      }`}
                    >
                      {stage}
                    </button>
                  );
                })}
              </div>
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                {completed}/{milestones.length} milestones
              </span>
            </div>

            {milestones.length > 0 && (
              <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-700 dark:bg-blue-500 transition-all duration-200"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <ul className="space-y-2">
                  {milestones.map((m) => (
                    <li key={m.id}>
                      <label className="flex items-start gap-2.5 text-[13px] cursor-pointer text-slate-700 dark:text-slate-300">
                        <input
                          type="checkbox"
                          checked={m.done}
                          onChange={() => onToggleMilestone(project.id, m.id)}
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
          </article>
        );
      })}
    </div>
  );
}
