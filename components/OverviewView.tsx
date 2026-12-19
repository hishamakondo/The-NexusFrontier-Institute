"use client";

import { ArrowRight, ArrowUpRight, Plus, Search } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { formatShortDate } from "@/lib/storage";
import {
  DISCIPLINES,
  type ActiveView,
  type Discipline,
  type ResourceKind,
  type StemResource,
} from "@/lib/types";

interface OverviewViewProps {
  resources: StemResource[];
  filteredResources: StemResource[];
  selectedDiscipline: Discipline | "All";
  onSelectDiscipline: (discipline: Discipline | "All") => void;
  onNavigate: (view: ActiveView) => void;
  onSelect: (item: StemResource) => void;
  onOpenNewWithKind: (kind: ResourceKind) => void;
  onOpenCommandPalette: () => void;
  onToggleMilestone: (resourceId: string, milestoneId: string) => void;
}

export default function OverviewView({
  resources,
  filteredResources,
  selectedDiscipline,
  onSelectDiscipline,
  onNavigate,
  onSelect,
  onOpenNewWithKind,
  onOpenCommandPalette,
  onToggleMilestone,
}: OverviewViewProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const bookmarkCount = resources.filter((r) => r.kind === "bookmark").length;
  const researchCount = resources.filter((r) => r.kind === "research").length;
  const innovationCount = resources.filter((r) => r.kind === "innovation").length;
  const queuedCount = resources.filter((r) => r.status === "Queued").length;

  const pinned = filteredResources.filter((r) => r.pinned).slice(0, 6);
  const activeResearch = filteredResources
    .filter((r) => r.kind === "research")
    .slice(0, 4);
  const innovations = filteredResources
    .filter((r) => r.kind === "innovation")
    .slice(0, 3);

  const disciplineCounts = DISCIPLINES.map((discipline) => ({
    discipline,
    count: resources.filter((r) => r.discipline === discipline).length,
  })).sort((a, b) => b.count - a.count);

  const maxDisciplineCount = Math.max(
    1,
    ...disciplineCounts.map((item) => item.count)
  );

  const summaryItems: {
    label: string;
    value: number;
    detail: string;
    view: ActiveView;
  }[] = [
    {
      label: "Technical Bookmarks",
      value: bookmarkCount,
      detail: "Reference libraries & archives",
      view: "bookmarks",
    },
    {
      label: "Research Work",
      value: researchCount,
      detail: "Paper syntheses & lab logs",
      view: "research",
    },
    {
      label: "Active Innovations",
      value: innovationCount,
      detail: "Engineering builds & prototypes",
      view: "innovations",
    },
    {
      label: "Reading Queue",
      value: queuedCount,
      detail: "Items waiting for review",
      view: "queue",
    },
  ];

  return (
    <div className="space-y-7">
      <section className="relative overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-900 text-white min-h-[220px] flex flex-col justify-end">
        {!heroImgFailed ? (
          <Image
            src="/images/nexusfrontier-hero.jpg"
            alt="Minimalist optical research bench inside The NexusFrontier Institute"
            fill
            priority
            sizes="(max-width: 1320px) 100vw, 1280px"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFailed(true)}
            className="object-cover object-center"
          />
        ) : (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-slate-950/25"
        />

        <div className="relative z-10 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <h1 className="text-[clamp(1.75rem,3vw,2.35rem)] font-bold tracking-tight text-white leading-tight text-balance">
              The NexusFrontier Institute
            </h1>
            <p className="mt-2 text-[15px] leading-relaxed text-slate-200">
              Central control panel and repository for advanced STEM resources —
              streamlining technical bookmarks, research work, and applied
              engineering innovations in one workspace.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenCommandPalette}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-100 bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/25 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Quick Jump</span>
              <kbd className="font-mono text-[10px] opacity-80">⌘K</kbd>
            </button>
            <button
              type="button"
              onClick={() => onOpenNewWithKind("research")}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-100 bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/25 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              Research Note
            </button>
            <button
              type="button"
              onClick={() => onOpenNewWithKind("innovation")}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              New Innovation
            </button>
          </div>
        </div>
      </section>

      <section
        aria-label="Repository overview counts"
        className="grid grid-cols-2 lg:grid-cols-4 border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] rounded-lg divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800 overflow-hidden"
      >
        {summaryItems.map((metric) => (
          <button
            key={metric.label}
            type="button"
            onClick={() => onNavigate(metric.view)}
            className="p-5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-blue-600"
          >
            <p className="text-[13px] font-medium text-slate-600 dark:text-slate-400">
              {metric.label}
            </p>
            <p className="mt-2 font-mono text-3xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums tracking-tight">
              {metric.value}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {metric.detail}
            </p>
          </button>
        ))}
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        <div className="xl:col-span-7 space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                Pinned Resources
              </h2>
              <button
                type="button"
                onClick={() => onNavigate("bookmarks")}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 whitespace-nowrap shrink-0"
              >
                View bookmarks
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {pinned.length === 0 ? (
              <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-lg p-8 text-sm text-slate-600 dark:text-slate-400">
                No pinned resources match the current filter. Pin any bookmark,
                research note, or innovation build to keep it accessible here.
              </div>
            ) : (
              <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-lg divide-y divide-slate-200 dark:divide-slate-800">
                {pinned.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => onSelect(item)}
                    className="p-4 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer flex items-start justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <h3 className="text-[15px] font-medium text-slate-900 dark:text-slate-100 truncate">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-[13px] text-slate-600 dark:text-slate-400 line-clamp-2">
                        {item.summary}
                      </p>
                      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                        <span>{item.discipline}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{item.sourceLabel}</span>
                        <span aria-hidden="true"> · </span>
                        <span className="font-mono tabular-nums">{item.year}</span>
                      </p>
                    </div>
                    {item.url && (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        aria-label={`Open ${item.title}`}
                        className="p-2 text-slate-400 hover:text-slate-900 dark:text-slate-500 dark:hover:text-slate-100 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
                      >
                        <ArrowUpRight className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                Recent Research Work
              </h2>
              <button
                type="button"
                onClick={() => onNavigate("research")}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 whitespace-nowrap shrink-0"
              >
                Open research log
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {activeResearch.length === 0 ? (
              <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-lg p-8 text-sm text-slate-600 dark:text-slate-400">
                No research notes match the current filter.
              </div>
            ) : (
              <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-lg divide-y divide-slate-200 dark:divide-slate-800">
                {activeResearch.map((entry) => (
                  <div
                    key={entry.id}
                    onClick={() => onSelect(entry)}
                    className="p-4 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="text-[14px] font-medium text-slate-900 dark:text-slate-100 truncate">
                        {entry.title}
                      </h3>
                      <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                        {formatShortDate(entry.updatedAt)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      <span>{entry.discipline}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{entry.status}</span>
                      {entry.authors && (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span>{entry.authors}</span>
                        </>
                      )}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="xl:col-span-5 space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                Repository by Discipline
              </h2>
              <div className="flex items-center gap-3 shrink-0">
                {selectedDiscipline !== "All" && (
                  <button
                    type="button"
                    onClick={() => onSelectDiscipline("All")}
                    className="text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 whitespace-nowrap"
                  >
                    Show all
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onNavigate("analytics")}
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 whitespace-nowrap"
                >
                  Analytics
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-3">
              {disciplineCounts.map(({ discipline, count }) => {
                const widthPct = Math.round((count / maxDisciplineCount) * 100);
                const isSelected = selectedDiscipline === discipline;
                return (
                  <button
                    key={discipline}
                    type="button"
                    onClick={() =>
                      onSelectDiscipline(isSelected ? "All" : discipline)
                    }
                    className={`w-full text-left space-y-1.5 rounded-md p-1.5 -mx-1.5 transition-colors ${
                      isSelected
                        ? "bg-blue-50 dark:bg-blue-950/40"
                        : "hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[13px]">
                      <span
                        className={
                          isSelected
                            ? "font-semibold text-blue-700 dark:text-blue-300"
                            : "text-slate-700 dark:text-slate-300"
                        }
                      >
                        {discipline}
                      </span>
                      <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                        {count}
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-200 ${
                          isSelected
                            ? "bg-blue-700 dark:bg-blue-400"
                            : "bg-slate-400 dark:bg-slate-500"
                        }`}
                        style={{ width: `${count === 0 ? 0 : Math.max(8, widthPct)}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                Innovation Builds
              </h2>
              <button
                type="button"
                onClick={() => onNavigate("innovations")}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 whitespace-nowrap shrink-0"
              >
                View all builds
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {innovations.length === 0 ? (
              <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-lg p-8 text-sm text-slate-600 dark:text-slate-400">
                No innovation projects match the current filter.
              </div>
            ) : (
              <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-lg divide-y divide-slate-200 dark:divide-slate-800">
                {innovations.map((project) => {
                  const milestones = project.milestones ?? [];
                  const completed = milestones.filter((m) => m.done).length;
                  const percent =
                    milestones.length > 0
                      ? Math.round((completed / milestones.length) * 100)
                      : 0;
                  return (
                    <div key={project.id} className="p-5 space-y-3">
                      <div
                        onClick={() => onSelect(project)}
                        className="cursor-pointer group"
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="text-[15px] font-semibold text-slate-900 dark:text-slate-100 group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">
                            {project.title}
                          </h3>
                          <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                            {completed}/{milestones.length}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          <span>{project.discipline}</span>
                          <span aria-hidden="true"> · </span>
                          <span>{project.status}</span>
                        </p>
                      </div>

                      {milestones.length > 0 && (
                        <>
                          <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-blue-700 dark:bg-blue-500 transition-all duration-200"
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                          <ul className="space-y-2 pt-1">
                            {milestones.slice(0, 3).map((m) => (
                              <li key={m.id}>
                                <label className="flex items-start gap-2.5 text-[13px] cursor-pointer text-slate-700 dark:text-slate-300">
                                  <input
                                    type="checkbox"
                                    checked={m.done}
                                    onChange={() =>
                                      onToggleMilestone(project.id, m.id)
                                    }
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
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
