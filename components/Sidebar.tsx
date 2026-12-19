"use client";

import {
  BarChart3,
  Bookmark,
  Clock,
  Download,
  FileText,
  FlaskConical,
  LayoutGrid,
  RotateCcw,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { useRef } from "react";
import {
  DISCIPLINES,
  type ActiveView,
  type Discipline,
  type StemResource,
} from "@/lib/types";

interface SidebarProps {
  activeView: ActiveView;
  onSelectView: (view: ActiveView) => void;
  selectedDiscipline: Discipline | "All";
  onSelectDiscipline: (discipline: Discipline | "All") => void;
  resources: StemResource[];
  onExportJson: () => void;
  onExportCsv: () => void;
  onImportJson: (file: File) => void;
  onRequestReset: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: {
  id: ActiveView;
  label: string;
  icon: typeof LayoutGrid;
}[] = [
  { id: "overview", label: "Overview", icon: LayoutGrid },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "summarizer", label: "Summary Studio", icon: Sparkles },
  { id: "bookmarks", label: "Bookmarks", icon: Bookmark },
  { id: "research", label: "Research Work", icon: FileText },
  { id: "innovations", label: "Innovations", icon: FlaskConical },
  { id: "queue", label: "Reading Queue", icon: Clock },
];

export default function Sidebar({
  activeView,
  onSelectView,
  selectedDiscipline,
  onSelectDiscipline,
  resources,
  onExportJson,
  onExportCsv,
  onImportJson,
  onRequestReset,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const countForView = (view: ActiveView) => {
    if (view === "overview" || view === "analytics") return resources.length;
    if (view === "bookmarks")
      return resources.filter((r) => r.kind === "bookmark").length;
    if (view === "research")
      return resources.filter((r) => r.kind === "research").length;
    if (view === "innovations")
      return resources.filter((r) => r.kind === "innovation").length;
    return resources.filter((r) => r.status === "Queued").length;
  };

  const countForDiscipline = (discipline: Discipline | "All") => {
    if (discipline === "All") return resources.length;
    return resources.filter((r) => r.discipline === discipline).length;
  };

  const handleNavClick = (view: ActiveView) => {
    onSelectView(view);
    onCloseMobile();
  };

  const handleDisciplineClick = (discipline: Discipline | "All") => {
    onSelectDiscipline(discipline);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white dark:bg-[#0F172A] border-r border-slate-200 dark:border-slate-800">
      <div className="flex items-center justify-between px-5 h-16 border-b border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={() => handleNavClick("overview")}
          className="text-left text-[17px] font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 rounded"
        >
          NexusFrontier
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden p-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 rounded-md"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-5 space-y-7">
        <nav aria-label="Workspace sections" className="space-y-0.5">
          <p className="px-3 pb-2 text-[12px] font-medium text-slate-500 dark:text-slate-400">
            Workspace
          </p>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-blue-600 ${
                  active
                    ? "bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300"
                    : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70"
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id !== "summarizer" && (
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      active
                        ? "text-blue-700 dark:text-blue-300"
                        : "text-slate-400 dark:text-slate-500"
                    }`}
                  >
                    {countForView(item.id)}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="space-y-0.5">
          <p className="px-3 pb-2 text-[12px] font-medium text-slate-500 dark:text-slate-400">
            Disciplines
          </p>
          <button
            type="button"
            onClick={() => handleDisciplineClick("All")}
            className={`w-full flex items-center justify-between gap-2 px-3 py-1.5 text-[13px] rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-blue-600 ${
              selectedDiscipline === "All"
                ? "bg-slate-100 font-medium text-slate-900 dark:bg-slate-800 dark:text-slate-100"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-slate-200"
            }`}
          >
            <span className="truncate">All disciplines</span>
            <span className="font-mono text-xs tabular-nums text-slate-400 dark:text-slate-500">
              {countForDiscipline("All")}
            </span>
          </button>
          {DISCIPLINES.map((discipline) => {
            const active = selectedDiscipline === discipline;
            return (
              <button
                key={discipline}
                type="button"
                onClick={() => handleDisciplineClick(discipline)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-1.5 text-[13px] rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-blue-600 ${
                  active
                    ? "bg-slate-100 font-medium text-slate-900 dark:bg-slate-800 dark:text-slate-100"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-slate-200"
                }`}
              >
                <span className="truncate">{discipline}</span>
                <span className="font-mono text-xs tabular-nums text-slate-400 dark:text-slate-500">
                  {countForDiscipline(discipline)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-slate-200 dark:border-slate-800 p-3 space-y-1">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onExportJson}
            className="flex-1 flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0"
            title="Download JSON backup"
          >
            <Download className="w-3.5 h-3.5" />
            Export JSON
          </button>
          <button
            type="button"
            onClick={onExportCsv}
            className="flex-1 flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0"
            title="Download CSV spreadsheet"
          >
            Export CSV
          </button>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex-1 flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <Upload className="w-3.5 h-3.5" />
            Import
          </button>
          <button
            type="button"
            onClick={onRequestReset}
            className="flex-1 flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
              onImportJson(file);
            }
            e.target.value = "";
          }}
        />
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-[252px] shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <button
            type="button"
            aria-label="Close navigation backdrop"
            className="fixed inset-0 bg-slate-950/40"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 w-[264px] max-w-[85vw] h-full">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
