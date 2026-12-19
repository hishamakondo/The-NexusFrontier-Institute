"use client";

import { ArrowUpRight, Pin, PinOff, Plus } from "lucide-react";
import { formatShortDate } from "@/lib/storage";
import type { StemResource } from "@/lib/types";

interface ResourceTableProps {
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

export default function ResourceTable({
  items,
  emptyTitle,
  emptyDescription,
  onSelect,
  onTogglePin,
  onAddNew,
}: ResourceTableProps) {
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
    <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 text-[12px] font-medium text-slate-500 dark:text-slate-400">
              <th className="py-2.5 pl-4 pr-3 font-medium">Resource</th>
              <th className="py-2.5 px-3 font-medium whitespace-nowrap">
                Discipline
              </th>
              <th className="py-2.5 px-3 font-medium whitespace-nowrap">
                Status
              </th>
              <th className="py-2.5 px-3 font-medium whitespace-nowrap text-right">
                Year
              </th>
              <th className="py-2.5 px-3 font-medium whitespace-nowrap text-right hidden xl:table-cell">
                Updated
              </th>
              <th className="py-2.5 pl-2 pr-4 font-medium whitespace-nowrap text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/80 text-sm">
            {items.map((item) => (
              <tr
                key={item.id}
                onClick={() => onSelect(item)}
                className="group cursor-pointer hover:bg-slate-50/90 dark:hover:bg-slate-800/40 transition-colors"
              >
                <td className="py-3 pl-4 pr-3 min-w-[260px] max-w-[460px]">
                  <div className="font-medium text-slate-900 dark:text-slate-100 group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors truncate">
                    {item.title}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 truncate">
                    <span>{KIND_LABELS[item.kind]}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{item.sourceLabel}</span>
                    {item.tags.length > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">
                          {item.tags.slice(0, 2).join(", ")}
                        </span>
                      </>
                    )}
                  </div>
                </td>
                <td className="py-3 px-3 text-[13px] text-slate-600 dark:text-slate-300 whitespace-nowrap">
                  {item.discipline}
                </td>
                <td className="py-3 px-3 whitespace-nowrap">
                  <span
                    className={`text-[13px] font-medium ${statusTextClass(
                      item.status
                    )}`}
                  >
                    {item.status}
                  </span>
                </td>
                <td className="py-3 px-3 font-mono text-[13px] text-slate-600 dark:text-slate-400 tabular-nums text-right whitespace-nowrap">
                  {item.year}
                </td>
                <td className="py-3 px-3 font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums text-right whitespace-nowrap hidden xl:table-cell">
                  {formatShortDate(item.updatedAt)}
                </td>
                <td
                  className="py-3 pl-2 pr-4 whitespace-nowrap text-right"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onTogglePin(item.id)}
                      aria-label={item.pinned ? "Unpin resource" : "Pin resource"}
                      title={item.pinned ? "Unpin" : "Pin"}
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
                        aria-label={`Open ${item.title} in new tab`}
                        title="Open source link"
                        className="p-1.5 rounded-md text-slate-400 hover:text-slate-800 hover:bg-slate-100 dark:text-slate-500 dark:hover:text-slate-200 dark:hover:bg-slate-800 transition-colors"
                      >
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
