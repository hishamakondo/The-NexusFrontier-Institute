"use client";

import { ArrowUpRight, Pin, PinOff, Plus } from "lucide-react";
import { formatShortDate } from "@/lib/storage";
import type { StemResource } from "@/lib/types";

interface ResourceGridProps {
  items: StemResource[];
  emptyTitle: string;
  emptyDescription: string;
  onSelect: (item: StemResource) => void;
  onTogglePin: (id: string) => void;
  onAddNew: () => void;
}

const KIND_LABELS: Record<StemResource["kind"], string> = {
  bookmark: "Bookmark",
  research: "Research",
  innovation: "Innovation",
};

function statusTextClass(status: StemResource["status"]): string {
  switch (status) {
    case "Validated":
    case "Reviewed":
      return "text-emerald-700 dark:text-emerald-400";
    case "Active":
    case "Prototype":
      return "text-blue-700 dark:text-blue-400";
    case "Queued":
    case "Concept":
    default:
      return "text-slate-600 dark:text-slate-400";
  }
}

export default function ResourceGrid({
  items,
  emptyTitle,
  emptyDescription,
  onSelect,
  onTogglePin,
  onAddNew,
}: ResourceGridProps) {
  if (items.length === 0) {
    return (
      <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-lg px-6 py-16 text-center">
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          {emptyTitle}
        </h3>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
          {emptyDescription}
        </p>
        <button
          type="button"
          onClick={onAddNew}
          className="mt-5 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Resource
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {items.map((item) => (
        <article
          key={item.id}
          onClick={() => onSelect(item)}
          className="group bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-lg p-5 flex flex-col gap-3 cursor-pointer transition-colors"
        >
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              <span>{KIND_LABELS[item.kind]}</span>
              <span aria-hidden="true"> · </span>
              <span>{item.discipline}</span>
            </p>
            <div
              className="flex items-center gap-0.5 shrink-0 -mt-1 -mr-1.5"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => onTogglePin(item.id)}
                aria-label={item.pinned ? "Unpin resource" : "Pin resource"}
                className={`p-1.5 rounded-md transition-colors ${
                  item.pinned
                    ? "text-blue-700 bg-blue-50 dark:text-blue-300 dark:bg-blue-950/60"
                    : "text-slate-400 hover:text-slate-800 hover:bg-slate-100 dark:text-slate-500 dark:hover:text-slate-200 dark:hover:bg-slate-800"
                }`}
              >
                {item.pinned ? (
                  <PinOff className="w-3.5 h-3.5" />
                ) : (
                  <Pin className="w-3.5 h-3.5" />
                )}
              </button>
              {item.url && (
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${item.title}`}
                  className="p-1.5 rounded-md text-slate-400 hover:text-slate-800 hover:bg-slate-100 dark:text-slate-500 dark:hover:text-slate-200 dark:hover:bg-slate-800"
                >
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>

          <h3 className="text-[15px] font-semibold leading-snug text-slate-900 dark:text-slate-100 group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors line-clamp-2">
            {item.title}
          </h3>

          <p className="text-[13px] leading-relaxed text-slate-600 dark:text-slate-400 line-clamp-3 flex-1">
            {item.summary}
          </p>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2 text-xs">
            <span className="text-slate-500 dark:text-slate-400 truncate">
              <span>{item.sourceLabel}</span>
              <span aria-hidden="true"> · </span>
              <span className="font-mono tabular-nums">{item.year}</span>
            </span>
            <span
              className={`font-medium whitespace-nowrap shrink-0 ${statusTextClass(
                item.status
              )}`}
            >
              {item.status}
            </span>
          </div>
          <p className="font-mono text-[11px] text-slate-400 dark:text-slate-500 tabular-nums -mt-1">
            Updated {formatShortDate(item.updatedAt)}
          </p>
        </article>
      ))}
    </div>
  );
}
