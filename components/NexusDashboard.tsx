"use client";

import {
  LayoutGrid,
  List,
  Menu,
  Moon,
  Plus,
  Search,
  Sun,
  X,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { STARTER_RESOURCES } from "@/lib/seed-data";
import {
  exportAsCsv,
  exportAsJson,
  loadResources,
  loadTheme,
  saveResources,
  saveTheme,
} from "@/lib/storage";
import type {
  ActiveView,
  Discipline,
  ResourceKind,
  ResourceStatus,
  SortOption,
  StemResource,
} from "@/lib/types";
import AnalyticsView from "./AnalyticsView";
import CommandPalette from "./CommandPalette";
import InnovationView from "./InnovationView";
import OverviewView from "./OverviewView";
import ResourceDrawer from "./ResourceDrawer";
import ResourceGrid from "./ResourceGrid";
import ResourceModal from "./ResourceModal";
import ResourceTable from "./ResourceTable";
import Sidebar from "./Sidebar";
import SummaryStudioView from "./SummaryStudioView";

const VIEW_META: Record<ActiveView, { title: string; subtitle: string }> = {
  overview: {
    title: "Overview",
    subtitle: "Institute",
  },
  analytics: {
    title: "Analytics",
    subtitle: "Live metrics for research progress, milestones, and STEM categories",
  },
  summarizer: {
    title: "Summary Studio",
    subtitle: "Analyze technical notes and generate structured research abstracts",
  },
  bookmarks: {
    title: "Bookmarks",
    subtitle: "Technical references & open-access archives",
  },
  research: {
    title: "Research Work",
    subtitle: "Literature reviews, syntheses, and experimental logs",
  },
  innovations: {
    title: "Innovations",
    subtitle: "Applied engineering builds, simulations, and milestones",
  },
  queue: {
    title: "Reading Queue",
    subtitle: "Saved items waiting to be reviewed",
  },
};

export default function NexusDashboard() {
  const [resources, setResources] = useState<StemResource[]>(STARTER_RESOURCES);
  const [hydrated, setHydrated] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [activeView, setActiveView] = useState<ActiveView>("overview");
  const [selectedDiscipline, setSelectedDiscipline] = useState<
    Discipline | "All"
  >("All");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<ResourceStatus | "All">(
    "All"
  );
  const [layoutMode, setLayoutMode] = useState<"list" | "grid">("list");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("updated");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [commandOpen, setCommandOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalKind, setModalKind] = useState<ResourceKind>("bookmark");
  const [editingResource, setEditingResource] = useState<StemResource | null>(
    null
  );
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);

  // Hydrate persisted repository & theme from localStorage after mount
  useEffect(() => {
    const initialItems = loadResources();
    const initialTheme = loadTheme();
    setResources(initialItems);
    setTheme(initialTheme);
    document.documentElement.classList.toggle("dark", initialTheme === "dark");
    setHydrated(true);
  }, []);

  // Persist repository changes
  useEffect(() => {
    if (!hydrated) return;
    saveResources(resources);
  }, [resources, hydrated]);

  // Global keyboard shortcuts: Cmd/Ctrl+K palette, / to search, Escape to dismiss
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
        return;
      }

      const target = e.target as HTMLElement | null;
      const inInput =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT" ||
        target?.isContentEditable;

      if (e.key === "Escape") {
        setCommandOpen(false);
        setModalOpen(false);
        setSelectedId(null);
        setResetConfirmOpen(false);
        setMobileMenuOpen(false);
        return;
      }

      if (!inInput && e.key === "/") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 2800);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.classList.toggle("dark", next === "dark");
    saveTheme(next);
  };

  const selectedResource = useMemo(
    () => resources.find((r) => r.id === selectedId) ?? null,
    [resources, selectedId]
  );

  // Popular tags for the active view
  const availableTags = useMemo(() => {
    const counts = new Map<string, number>();
    resources.forEach((item) => {
      if (activeView === "bookmarks" && item.kind !== "bookmark") return;
      if (activeView === "research" && item.kind !== "research") return;
      if (activeView === "innovations" && item.kind !== "innovation") return;
      if (activeView === "queue" && item.status !== "Queued") return;
      if (selectedDiscipline !== "All" && item.discipline !== selectedDiscipline)
        return;
      item.tags.forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1));
    });
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 8)
      .map(([tag]) => tag);
  }, [resources, activeView, selectedDiscipline]);

  const filteredResources = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = resources.filter((item) => {
      if (activeView === "bookmarks" && item.kind !== "bookmark") return false;
      if (activeView === "research" && item.kind !== "research") return false;
      if (activeView === "innovations" && item.kind !== "innovation")
        return false;
      if (activeView === "queue" && item.status !== "Queued") return false;

      if (selectedDiscipline !== "All" && item.discipline !== selectedDiscipline)
        return false;

      if (selectedTag && !item.tags.includes(selectedTag)) return false;

      if (
        activeView !== "overview" &&
        activeView !== "analytics" &&
        activeView !== "queue" &&
        statusFilter !== "All" &&
        item.status !== statusFilter
      ) {
        return false;
      }

      if (q) {
        const haystack = [
          item.title,
          item.summary,
          item.discipline,
          item.sourceLabel,
          item.authors ?? "",
          item.notes,
          item.tags.join(" "),
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "pinned" && a.pinned !== b.pinned) {
        return a.pinned ? -1 : 1;
      }
      if (sortBy === "title") {
        return a.title.localeCompare(b.title);
      }
      if (sortBy === "year") {
        return b.year - a.year || a.title.localeCompare(b.title);
      }
      return b.updatedAt.localeCompare(a.updatedAt);
    });
  }, [
    resources,
    activeView,
    selectedDiscipline,
    selectedTag,
    statusFilter,
    searchQuery,
    sortBy,
  ]);

  const handleSelectView = (view: ActiveView) => {
    setActiveView(view);
    setStatusFilter("All");
    setSelectedTag(null);
  };

  const handleOpenNew = (kind?: ResourceKind) => {
    const defaultKind: ResourceKind =
      kind ??
      (activeView === "research"
        ? "research"
        : activeView === "innovations"
        ? "innovation"
        : "bookmark");
    setEditingResource(null);
    setModalKind(defaultKind);
    setModalOpen(true);
  };

  const handleEdit = (resource: StemResource) => {
    setEditingResource(resource);
    setModalKind(resource.kind);
    setSelectedId(null);
    setModalOpen(true);
  };

  const handleSaveResource = (record: StemResource) => {
    setResources((prev) => {
      const exists = prev.some((item) => item.id === record.id);
      if (exists) {
        return prev.map((item) => (item.id === record.id ? record : item));
      }
      return [record, ...prev];
    });
    setNotice(
      editingResource ? "Resource updated." : "Resource added to repository."
    );
  };

  const handleDelete = (id: string) => {
    setResources((prev) => prev.filter((item) => item.id !== id));
    if (selectedId === id) setSelectedId(null);
    setNotice("Resource removed.");
  };

  const handleTogglePin = (id: string) => {
    setResources((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, pinned: !item.pinned, updatedAt: new Date().toISOString() }
          : item
      )
    );
  };

  const handleChangeStatus = (id: string, status: ResourceStatus) => {
    setResources((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status, updatedAt: new Date().toISOString() }
          : item
      )
    );
  };

  const handleToggleMilestone = (resourceId: string, milestoneId: string) => {
    setResources((prev) =>
      prev.map((item) => {
        if (item.id !== resourceId || !item.milestones) return item;
        return {
          ...item,
          updatedAt: new Date().toISOString(),
          milestones: item.milestones.map((m) =>
            m.id === milestoneId ? { ...m, done: !m.done } : m
          ),
        };
      })
    );
  };

  const handleApplyAbstract = (
    resourceId: string,
    updates: { summary: string; tags: string[] }
  ) => {
    setResources((prev) =>
      prev.map((item) =>
        item.id === resourceId
          ? {
              ...item,
              summary: updates.summary,
              tags: updates.tags,
              updatedAt: new Date().toISOString(),
            }
          : item
      )
    );
    setNotice("Suggested abstract applied to resource.");
  };

  const handleImportJson = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed)) {
        setNotice("Import failed: expected a JSON array of resources.");
        return;
      }
      const valid = parsed.filter(
        (item): item is StemResource =>
          Boolean(item) &&
          typeof item.id === "string" &&
          typeof item.title === "string" &&
          (item.kind === "bookmark" ||
            item.kind === "research" ||
            item.kind === "innovation")
      );
      if (valid.length === 0) {
        setNotice("Import failed: no valid resource records found.");
        return;
      }
      setResources(valid);
      setNotice(`Imported ${valid.length} resources.`);
    } catch {
      setNotice("Import failed: invalid JSON file.");
    }
  };

  const handleReset = () => {
    setResources(STARTER_RESOURCES);
    setResetConfirmOpen(false);
    setSelectedId(null);
    setSelectedTag(null);
    setSelectedDiscipline("All");
    setNotice("Repository reset to starter STEM library.");
  };

  const statusFilterOptions: (ResourceStatus | "All")[] =
    activeView === "innovations"
      ? ["All", "Concept", "Prototype", "Validated"]
      : ["All", "Queued", "Active", "Reviewed"];

  const showListGridToggle =
    activeView === "bookmarks" ||
    activeView === "research" ||
    activeView === "queue";

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] dark:bg-[#0B1120]">
      <Sidebar
        activeView={activeView}
        onSelectView={handleSelectView}
        selectedDiscipline={selectedDiscipline}
        onSelectDiscipline={(discipline) => {
          setSelectedDiscipline(discipline);
          setSelectedTag(null);
        }}
        resources={resources}
        onExportJson={() => {
          exportAsJson(resources);
          setNotice("Exported JSON backup.");
        }}
        onExportCsv={() => {
          exportAsCsv(resources);
          setNotice("Exported CSV spreadsheet.");
        }}
        onImportJson={handleImportJson}
        onRequestReset={() => setResetConfirmOpen(true)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0 whitespace-nowrap">
              <span className="text-slate-500 dark:text-slate-400 hidden sm:inline">
                Institute
              </span>
              <span
                aria-hidden="true"
                className="text-slate-300 dark:text-slate-600 hidden sm:inline"
              >
                /
              </span>
              <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                {VIEW_META[activeView].title}
              </span>
              {selectedDiscipline !== "All" && (
                <>
                  <span
                    aria-hidden="true"
                    className="text-slate-300 dark:text-slate-600 hidden md:inline"
                  >
                    /
                  </span>
                  <span className="text-slate-600 dark:text-slate-300 truncate hidden md:inline">
                    {selectedDiscipline}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="relative hidden sm:block w-52 md:w-68">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search (/)"
                aria-label="Search repository"
                className="w-full pl-9 pr-12 py-1.5 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white dark:focus:bg-slate-900"
              />
              <button
                type="button"
                onClick={() => setCommandOpen(true)}
                aria-label="Open quick command palette"
                title="Quick jump (Ctrl/Cmd+K)"
                className="absolute right-2 top-1/2 -translate-y-1/2 font-mono text-[10px] text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 rounded px-1.5 py-0.5 hover:text-slate-900 dark:hover:text-slate-100"
              >
                ⌘K
              </button>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
              }
              title={theme === "dark" ? "Light mode" : "Dark mode"}
              className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors shrink-0"
            >
              {theme === "dark" ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => handleOpenNew()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Resource</span>
            </button>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
          {/* Mobile search bar */}
          <div className="sm:hidden flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search repository"
                aria-label="Search repository"
                className="w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100"
              />
            </div>
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              aria-label="Quick command palette"
              className="px-3 py-2 text-xs font-mono text-slate-700 dark:text-slate-200 bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded-md shrink-0"
            >
              ⌘K
            </button>
          </div>

          {activeView !== "overview" && activeView !== "summarizer" && (
            <div className="space-y-4 pb-5 border-b border-slate-200 dark:border-slate-800">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                    {VIEW_META[activeView].title}
                  </h1>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    {VIEW_META[activeView].subtitle}
                    <span aria-hidden="true"> · </span>
                    <span className="font-mono tabular-nums">
                      {filteredResources.length}{" "}
                      {filteredResources.length === 1 ? "item" : "items"}
                    </span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {activeView !== "queue" && activeView !== "analytics" && (
                    <div className="inline-flex items-center gap-1 p-0.5 bg-slate-200/60 dark:bg-slate-800 rounded-md">
                      {statusFilterOptions.map((opt) => {
                        const active = statusFilter === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setStatusFilter(opt)}
                            className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                              active
                                ? "bg-white dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 shadow-xs"
                                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {showListGridToggle && (
                    <div
                      className="inline-flex items-center gap-0.5 p-0.5 bg-slate-200/60 dark:bg-slate-800 rounded-md"
                      role="group"
                      aria-label="Layout mode"
                    >
                      <button
                        type="button"
                        onClick={() => setLayoutMode("list")}
                        aria-label="List view"
                        title="List view"
                        className={`p-1.5 rounded transition-colors ${
                          layoutMode === "list"
                            ? "bg-white dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 shadow-xs"
                            : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                        }`}
                      >
                        <List className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setLayoutMode("grid")}
                        aria-label="Grid view"
                        title="Grid view"
                        className={`p-1.5 rounded transition-colors ${
                          layoutMode === "grid"
                            ? "bg-white dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 shadow-xs"
                            : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                        }`}
                      >
                        <LayoutGrid className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  {activeView !== "analytics" && (
                    <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                      <span>Sort</span>
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as SortOption)}
                        aria-label="Sort resources"
                        className="px-2.5 py-1.5 text-xs font-medium bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded-md text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
                      >
                        <option value="updated">Recently updated</option>
                        <option value="pinned">Pinned first</option>
                        <option value="year">Newest year</option>
                        <option value="title">Title (A–Z)</option>
                      </select>
                    </label>
                  )}

                  {activeView === "analytics" && selectedDiscipline !== "All" && (
                    <button
                      type="button"
                      onClick={() => setSelectedDiscipline("All")}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 rounded-md whitespace-nowrap shrink-0"
                    >
                      <X className="w-3.5 h-3.5" />
                      Clear discipline
                    </button>
                  )}
                </div>
              </div>

              {(availableTags.length > 0 || selectedDiscipline !== "All") &&
                activeView !== "analytics" && (
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-slate-500 dark:text-slate-400">
                    Keywords:
                  </span>
                  {availableTags.map((tag) => {
                    const active = selectedTag === tag;
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setSelectedTag(active ? null : tag)}
                        className={`px-2 py-1 rounded transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? "bg-blue-700 text-white"
                            : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200/70 dark:hover:bg-slate-800"
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                  {(selectedDiscipline !== "All" || selectedTag) && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDiscipline("All");
                        setSelectedTag(null);
                      }}
                      className="inline-flex items-center gap-1 ml-auto px-2 py-1 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 rounded whitespace-nowrap shrink-0"
                    >
                      <X className="w-3 h-3" />
                      Reset filters
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          <motion.div
            key={activeView}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          >
            {activeView === "overview" && (
              <OverviewView
                resources={resources}
                filteredResources={filteredResources}
                selectedDiscipline={selectedDiscipline}
                onSelectDiscipline={setSelectedDiscipline}
                onNavigate={handleSelectView}
                onSelect={(item) => setSelectedId(item.id)}
                onOpenNewWithKind={handleOpenNew}
                onOpenCommandPalette={() => setCommandOpen(true)}
                onToggleMilestone={handleToggleMilestone}
              />
            )}

            {activeView === "analytics" && (
              <AnalyticsView
                resources={resources}
                selectedDiscipline={selectedDiscipline}
                theme={theme}
                onSelectDiscipline={setSelectedDiscipline}
                onSelectResource={(item) => setSelectedId(item.id)}
                onNavigate={handleSelectView}
                onOpenNewWithKind={handleOpenNew}
              />
            )}

            {activeView === "summarizer" && (
              <div className="space-y-6">
                <div className="pb-5 border-b border-slate-200 dark:border-slate-800">
                  <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                    Summary Studio
                  </h1>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    {VIEW_META.summarizer.subtitle}
                  </p>
                </div>
                <SummaryStudioView
                  resources={resources}
                  onApplyToResource={handleApplyAbstract}
                  onSaveAsNewResearch={(record) => {
                    setResources((prev) => [record, ...prev]);
                    setNotice("Saved synthesis as a new research note.");
                  }}
                />
              </div>
            )}

            {activeView === "innovations" && (
              <InnovationView
                items={filteredResources}
                onSelect={(item) => setSelectedId(item.id)}
                onTogglePin={handleTogglePin}
                onToggleMilestone={handleToggleMilestone}
                onChangeStatus={handleChangeStatus}
                onAddNew={() => handleOpenNew("innovation")}
              />
            )}

            {showListGridToggle &&
              (layoutMode === "grid" ? (
                <ResourceGrid
                  items={filteredResources}
                  emptyTitle={
                    searchQuery.trim()
                      ? "No matching resources"
                      : `No items in ${VIEW_META[activeView].title}`
                  }
                  emptyDescription={
                    searchQuery.trim()
                      ? "Try adjusting your search query or clearing the discipline filter."
                      : "Add a technical bookmark, paper review, or lab note to build your repository."
                  }
                  onSelect={(item) => setSelectedId(item.id)}
                  onTogglePin={handleTogglePin}
                  onAddNew={() => handleOpenNew()}
                />
              ) : (
                <ResourceTable
                  items={filteredResources}
                  emptyTitle={
                    searchQuery.trim()
                      ? "No matching resources"
                      : `No items in ${VIEW_META[activeView].title}`
                  }
                  emptyDescription={
                    searchQuery.trim()
                      ? "Try adjusting your search query or clearing the discipline filter."
                      : "Add a technical bookmark, paper review, or lab note to build your repository."
                  }
                  onSelect={(item) => setSelectedId(item.id)}
                  onTogglePin={handleTogglePin}
                  onAddNew={() => handleOpenNew()}
                />
              ))}
          </motion.div>
        </main>

        <footer className="mt-auto border-t border-slate-200 dark:border-slate-800 px-4 sm:px-6 lg:px-8 py-4 text-xs text-slate-500 dark:text-slate-400 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span>
            The NexusFrontier Institute · Local repository (browser storage)
          </span>
          <span>MIT License · Open-access starter index</span>
        </footer>
      </div>

      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        resources={resources}
        theme={theme}
        onToggleTheme={toggleTheme}
        onNavigate={handleSelectView}
        onSelectDiscipline={(discipline) => {
          setSelectedDiscipline(discipline);
          setSelectedTag(null);
        }}
        onSelectResource={(item) => setSelectedId(item.id)}
        onCreateResource={handleOpenNew}
      />

      <ResourceDrawer
        resource={selectedResource}
        onClose={() => setSelectedId(null)}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onTogglePin={handleTogglePin}
        onChangeStatus={handleChangeStatus}
        onToggleMilestone={handleToggleMilestone}
        onApplyAbstract={handleApplyAbstract}
      />

      <ResourceModal
        open={modalOpen}
        initialKind={modalKind}
        editing={editingResource}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveResource}
      />

      {resetConfirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
        >
          <button
            type="button"
            aria-label="Cancel reset"
            onClick={() => setResetConfirmOpen(false)}
            className="fixed inset-0 bg-slate-950/40"
          />
          <div className="relative z-10 w-full max-w-md bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-lg p-6 shadow-xl">
            <h2
              id="reset-dialog-title"
              className="text-base font-semibold text-slate-900 dark:text-slate-100"
            >
              Reset repository?
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              This will replace your current browser-stored resources with the
              starter STEM library. Export a JSON backup first if you want to
              keep your edits.
            </p>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setResetConfirmOpen(false)}
                className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="px-4 py-2 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-md"
              >
                Reset Library
              </button>
            </div>
          </div>
        </div>
      )}

      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 text-xs font-medium px-4 py-2.5 rounded-md shadow-lg"
        >
          {notice}
        </div>
      )}
    </div>
  );
}
