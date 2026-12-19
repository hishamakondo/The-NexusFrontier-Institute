"use client";

import {
  ArrowRight,
  BarChart3,
  Bookmark,
  Clock,
  FileText,
  FlaskConical,
  LayoutGrid,
  Moon,
  Plus,
  Search,
  Sparkles,
  Sun,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  DISCIPLINES,
  type ActiveView,
  type Discipline,
  type ResourceKind,
  type StemResource,
} from "@/lib/types";

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  resources: StemResource[];
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onNavigate: (view: ActiveView) => void;
  onSelectDiscipline: (discipline: Discipline | "All") => void;
  onSelectResource: (resource: StemResource) => void;
  onCreateResource: (kind: ResourceKind) => void;
}

interface CommandItem {
  id: string;
  group: "Actions" | "Navigate" | "Disciplines" | "Resources";
  label: string;
  subtitle?: string;
  icon: typeof Search;
  onRun: () => void;
}

export default function CommandPalette({
  open,
  onClose,
  resources,
  theme,
  onToggleTheme,
  onNavigate,
  onSelectDiscipline,
  onSelectResource,
  onCreateResource,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setActiveIndex(0);
    const id = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => window.clearTimeout(id);
  }, [open]);

  const items = useMemo<CommandItem[]>(() => {
    const q = query.trim().toLowerCase();

    const actions: CommandItem[] = [
      {
        id: "act-add-bm",
        group: "Actions",
        label: "Add Technical Bookmark",
        subtitle: "Create a new reference link",
        icon: Plus,
        onRun: () => {
          onClose();
          onCreateResource("bookmark");
        },
      },
      {
        id: "act-add-res",
        group: "Actions",
        label: "Add Research Work Note",
        subtitle: "Log literature synthesis or lab notes",
        icon: Plus,
        onRun: () => {
          onClose();
          onCreateResource("research");
        },
      },
      {
        id: "act-add-inn",
        group: "Actions",
        label: "Add Innovation Build",
        subtitle: "Track a prototype and milestones",
        icon: Plus,
        onRun: () => {
          onClose();
          onCreateResource("innovation");
        },
      },
      {
        id: "act-theme",
        group: "Actions",
        label: theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode",
        subtitle: "Toggle interface appearance",
        icon: theme === "dark" ? Sun : Moon,
        onRun: () => {
          onToggleTheme();
          onClose();
        },
      },
    ];

    const nav: CommandItem[] = [
      {
        id: "nav-overview",
        group: "Navigate",
        label: "Go to Overview",
        icon: LayoutGrid,
        onRun: () => {
          onNavigate("overview");
          onClose();
        },
      },
      {
        id: "nav-analytics",
        group: "Navigate",
        label: "Go to Analytics Dashboard",
        subtitle: "Charts for research, milestones & categories",
        icon: BarChart3,
        onRun: () => {
          onNavigate("analytics");
          onClose();
        },
      },
      {
        id: "nav-summarizer",
        group: "Navigate",
        label: "Open AI Summary Studio",
        subtitle: "Analyze technical notes & suggest abstracts",
        icon: Sparkles,
        onRun: () => {
          onNavigate("summarizer");
          onClose();
        },
      },
      {
        id: "nav-bookmarks",
        group: "Navigate",
        label: "Go to Bookmarks",
        icon: Bookmark,
        onRun: () => {
          onNavigate("bookmarks");
          onClose();
        },
      },
      {
        id: "nav-research",
        group: "Navigate",
        label: "Go to Research Work",
        icon: FileText,
        onRun: () => {
          onNavigate("research");
          onClose();
        },
      },
      {
        id: "nav-innovations",
        group: "Navigate",
        label: "Go to Innovations",
        icon: FlaskConical,
        onRun: () => {
          onNavigate("innovations");
          onClose();
        },
      },
      {
        id: "nav-queue",
        group: "Navigate",
        label: "Go to Reading Queue",
        icon: Clock,
        onRun: () => {
          onNavigate("queue");
          onClose();
        },
      },
    ];

    const disciplineItems: CommandItem[] = DISCIPLINES.map((discipline) => ({
      id: `disc-${discipline}`,
      group: "Disciplines",
      label: `Filter: ${discipline}`,
      icon: ArrowRight,
      onRun: () => {
        onSelectDiscipline(discipline);
        onClose();
      },
    }));

    const resourceItems: CommandItem[] = resources.map((res) => ({
      id: `res-${res.id}`,
      group: "Resources",
      label: res.title,
      subtitle: `${res.discipline} · ${res.sourceLabel} · ${res.year}`,
      icon:
        res.kind === "bookmark"
          ? Bookmark
          : res.kind === "research"
          ? FileText
          : FlaskConical,
      onRun: () => {
        onSelectResource(res);
        onClose();
      },
    }));

    const all = [...actions, ...nav, ...disciplineItems, ...resourceItems];
    if (!q) {
      return [...actions, ...nav, ...resourceItems.slice(0, 6)];
    }
    return all
      .filter((item) => {
        const hay = `${item.label} ${item.subtitle ?? ""} ${item.group}`.toLowerCase();
        return hay.includes(q);
      })
      .slice(0, 14);
  }, [
    query,
    resources,
    theme,
    onClose,
    onCreateResource,
    onToggleTheme,
    onNavigate,
    onSelectDiscipline,
    onSelectResource,
  ]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (items.length ? (prev + 1) % items.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) =>
        items.length ? (prev - 1 + items.length) % items.length : 0
      );
    } else if (e.key === "Enter" && items[activeIndex]) {
      e.preventDefault();
      items[activeIndex].onRun();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Quick command palette"
        >
          <motion.button
            type="button"
            aria-label="Close command palette"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/45"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: -6 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded-lg shadow-2xl overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 h-14 border-b border-slate-200 dark:border-slate-800">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Jump to a resource, switch view, or run an action..."
                className="flex-1 bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
              />
              <kbd className="font-mono text-[11px] text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 rounded px-1.5 py-0.5">
                Esc
              </kbd>
            </div>

            <div className="max-h-[58vh] overflow-y-auto p-2">
              {items.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                  No commands or resources match &ldquo;{query}&rdquo;.
                </p>
              ) : (
                <ul className="space-y-0.5">
                  {items.map((item, idx) => {
                    const Icon = item.icon;
                    const active = idx === activeIndex;
                    const prevGroup = idx > 0 ? items[idx - 1].group : null;
                    return (
                      <li key={item.id}>
                        {item.group !== prevGroup && (
                          <p className="px-3 pt-2.5 pb-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            {item.group}
                          </p>
                        )}
                        <button
                          type="button"
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={item.onRun}
                          className={`w-full flex items-center gap-3 px-3 py-2 text-left rounded-md transition-colors ${
                            active
                              ? "bg-blue-50 text-blue-800 dark:bg-blue-950/60 dark:text-blue-200"
                              : "text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70"
                          }`}
                        >
                          <Icon className="w-4 h-4 shrink-0 opacity-75" />
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-medium truncate">
                              {item.label}
                            </div>
                            {item.subtitle && (
                              <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                {item.subtitle}
                              </div>
                            )}
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
