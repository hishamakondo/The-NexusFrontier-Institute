"use client";

import { Plus } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  DISCIPLINES,
  type ActiveView,
  type Discipline,
  type ResourceKind,
  type StemResource,
} from "@/lib/types";

interface AnalyticsViewProps {
  resources: StemResource[];
  selectedDiscipline: Discipline | "All";
  theme: "light" | "dark";
  onSelectDiscipline: (discipline: Discipline | "All") => void;
  onSelectResource: (resource: StemResource) => void;
  onNavigate: (view: ActiveView) => void;
  onOpenNewWithKind: (kind: ResourceKind) => void;
}

const DISCIPLINE_COLORS = [
  "#1D4ED8", // blue-700
  "#0F766E", // teal-700
  "#4F46E5", // indigo-600
  "#B45309", // amber-700
  "#334155", // slate-700
  "#0369A1", // sky-700
];

const DISCIPLINE_COLORS_DARK = [
  "#3B82F6", // blue-500
  "#14B8A6", // teal-500
  "#818CF8", // indigo-400
  "#F59E0B", // amber-500
  "#94A3B8", // slate-400
  "#38BDF8", // sky-400
];

interface TooltipPayloadEntry {
  name?: string;
  value?: number | string;
  color?: string;
}

interface CustomTooltipProps {
  active?: boolean;
  label?: string;
  payload?: TooltipPayloadEntry[];
}

function ChartTooltip({ active, label, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded-md px-3 py-2 shadow-lg text-xs">
      {label && (
        <p className="font-semibold text-slate-900 dark:text-slate-100 mb-1.5">
          {label}
        </p>
      )}
      <ul className="space-y-1">
        {payload.map((entry, idx) => (
          <li
            key={`${entry.name ?? "series"}-${idx}`}
            className="flex items-center justify-between gap-4 text-slate-600 dark:text-slate-300"
          >
            <span className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-xs shrink-0"
                style={{ backgroundColor: entry.color || "#1D4ED8" }}
                aria-hidden="true"
              />
              <span>{entry.name}</span>
            </span>
            <span className="font-mono font-medium tabular-nums text-slate-900 dark:text-slate-100">
              {entry.value}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ChartSkeleton() {
  return (
    <div className="h-full w-full flex items-center justify-center rounded-md bg-slate-50 dark:bg-slate-900/40 text-xs text-slate-400 dark:text-slate-500">
      Loading chart...
    </div>
  );
}

export default function AnalyticsView({
  resources,
  selectedDiscipline,
  theme,
  onSelectDiscipline,
  onSelectResource,
  onNavigate,
  onOpenNewWithKind,
}: AnalyticsViewProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = theme === "dark";
  const axisColor = isDark ? "#94A3B8" : "#64748B";
  const gridColor = isDark ? "#1E293B" : "#E2E8F0";
  const palette = isDark ? DISCIPLINE_COLORS_DARK : DISCIPLINE_COLORS;

  const activeResources = useMemo(
    () =>
      selectedDiscipline === "All"
        ? resources
        : resources.filter((r) => r.discipline === selectedDiscipline),
    [resources, selectedDiscipline]
  );

  const stats = useMemo(() => {
    const total = activeResources.length;
    const research = activeResources.filter((r) => r.kind === "research");
    const researchReviewed = research.filter((r) => r.status === "Reviewed").length;
    const researchActiveOrReviewed = research.filter(
      (r) => r.status === "Active" || r.status === "Reviewed"
    ).length;

    const innovations = activeResources.filter((r) => r.kind === "innovation");
    const allMilestones = innovations.flatMap((r) => r.milestones ?? []);
    const doneMilestones = allMilestones.filter((m) => m.done).length;
    const milestonePct =
      allMilestones.length > 0
        ? Math.round((doneMilestones / allMilestones.length) * 100)
        : 0;

    const researchCompletionPct =
      research.length > 0
        ? Math.round((researchReviewed / research.length) * 100)
        : 0;

    const activeDisciplines = new Set(activeResources.map((r) => r.discipline)).size;

    return {
      total,
      allTotal: resources.length,
      researchCount: research.length,
      researchReviewed,
      researchActiveOrReviewed,
      researchCompletionPct,
      innovationCount: innovations.length,
      doneMilestones,
      totalMilestones: allMilestones.length,
      milestonePct,
      activeDisciplines,
    };
  }, [activeResources, resources.length]);

  // 1. Progress by Status stacked across Bookmarks / Research / Innovations
  const statusProgressData = useMemo(() => {
    const statuses = [
      "Queued",
      "Active",
      "Reviewed",
      "Concept",
      "Prototype",
      "Validated",
    ] as const;

    return statuses.map((status) => ({
      status,
      Bookmarks: activeResources.filter(
        (r) => r.kind === "bookmark" && r.status === status
      ).length,
      Research: activeResources.filter(
        (r) => r.kind === "research" && r.status === status
      ).length,
      Innovations: activeResources.filter(
        (r) => r.kind === "innovation" && r.status === status
      ).length,
    }));
  }, [activeResources]);

  // 2. STEM Resource Categories (Disciplines) Donut Data (always full repository so clicking slices stays interactive)
  const categoryData = useMemo(() => {
    return DISCIPLINES.map((discipline, index) => ({
      name: discipline,
      value: resources.filter((r) => r.discipline === discipline).length,
      color: palette[index % palette.length],
    })).filter((entry) => entry.value > 0);
  }, [resources, palette]);

  // 3. Innovation Milestones Completion (per project)
  const milestoneData = useMemo(() => {
    return activeResources
      .filter((r) => r.kind === "innovation")
      .map((project) => {
        const list = project.milestones ?? [];
        const completed = list.filter((m) => m.done).length;
        const remaining = list.length - completed;
        const shortName =
          project.title.length > 26
            ? `${project.title.slice(0, 26).trim()}…`
            : project.title;
        return {
          id: project.id,
          name: shortName,
          fullTitle: project.title,
          Completed: completed,
          Remaining: remaining,
          total: list.length,
          resource: project,
        };
      });
  }, [activeResources]);

  // 4. Repository Resources by Year & Type
  const timelineData = useMemo(() => {
    const years = Array.from(new Set(activeResources.map((r) => r.year))).sort(
      (a, b) => a - b
    );
    return years.map((year) => ({
      year: String(year),
      Bookmarks: activeResources.filter(
        (r) => r.year === year && r.kind === "bookmark"
      ).length,
      Research: activeResources.filter(
        (r) => r.year === year && r.kind === "research"
      ).length,
      Innovations: activeResources.filter(
        (r) => r.year === year && r.kind === "innovation"
      ).length,
    }));
  }, [activeResources]);

  if (resources.length === 0) {
    return (
      <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-lg px-6 py-16 text-center">
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          No data to visualize yet
        </h3>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
          Add technical bookmarks, research notes, or innovation projects to
          populate live charts across disciplines and milestones.
        </p>
        <button
          type="button"
          onClick={() => onOpenNewWithKind("bookmark")}
          className="mt-5 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Resource
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <section
        aria-label="Analytics key metrics"
        className="grid grid-cols-2 lg:grid-cols-4 border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] rounded-lg divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800 overflow-hidden"
      >
        <div className="p-5">
          <p className="text-[13px] font-medium text-slate-600 dark:text-slate-400">
            Total Indexed Resources
          </p>
          <p className="mt-2 font-mono text-3xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums tracking-tight">
            {stats.total}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Across {stats.activeDisciplines} of {DISCIPLINES.length} disciplines
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate("research")}
          className="p-5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
        >
          <p className="text-[13px] font-medium text-slate-600 dark:text-slate-400">
            Research Reviewed
          </p>
          <p className="mt-2 font-mono text-3xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums tracking-tight">
            {stats.researchCompletionPct}%
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            {stats.researchReviewed}/{stats.researchCount} notes reviewed
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("innovations")}
          className="p-5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
        >
          <p className="text-[13px] font-medium text-slate-600 dark:text-slate-400">
            Milestone Completion
          </p>
          <p className="mt-2 font-mono text-3xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums tracking-tight">
            {stats.milestonePct}%
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            {stats.doneMilestones}/{stats.totalMilestones} milestones done
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("innovations")}
          className="p-5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
        >
          <p className="text-[13px] font-medium text-slate-600 dark:text-slate-400">
            Active Innovations
          </p>
          <p className="mt-2 font-mono text-3xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums tracking-tight">
            {stats.innovationCount}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Tracked engineering builds
          </p>
        </button>
      </section>

      {/* Row 1: Research & Resource Progress + STEM Resource Categories Donut */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        <section className="xl:col-span-7 bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-lg p-5 flex flex-col">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Research & Pipeline Progress
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Resource counts across workflow stages by category
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-xs"
                  style={{ backgroundColor: isDark ? "#3B82F6" : "#1D4ED8" }}
                />
                Bookmarks
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-xs"
                  style={{ backgroundColor: isDark ? "#14B8A6" : "#0F766E" }}
                />
                Research
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-xs"
                  style={{ backgroundColor: isDark ? "#818CF8" : "#4F46E5" }}
                />
                Innovations
              </span>
            </div>
          </div>

          <div className="h-[300px] w-full">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={statusProgressData}
                  margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke={gridColor}
                  />
                  <XAxis
                    dataKey="status"
                    tick={{ fill: axisColor, fontSize: 12 }}
                    axisLine={{ stroke: gridColor }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: axisColor, fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    content={<ChartTooltip />}
                    cursor={{
                      fill: isDark
                        ? "rgba(148, 163, 184, 0.08)"
                        : "rgba(15, 23, 42, 0.04)",
                    }}
                  />
                  <Bar
                    dataKey="Bookmarks"
                    stackId="a"
                    fill={isDark ? "#3B82F6" : "#1D4ED8"}
                    radius={[0, 0, 0, 0]}
                    maxBarSize={44}
                  />
                  <Bar
                    dataKey="Research"
                    stackId="a"
                    fill={isDark ? "#14B8A6" : "#0F766E"}
                    radius={[0, 0, 0, 0]}
                    maxBarSize={44}
                  />
                  <Bar
                    dataKey="Innovations"
                    stackId="a"
                    fill={isDark ? "#818CF8" : "#4F46E5"}
                    radius={[3, 3, 0, 0]}
                    maxBarSize={44}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <ChartSkeleton />
            )}
          </div>
        </section>

        <section className="xl:col-span-5 bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-lg p-5 flex flex-col">
          <div className="flex items-baseline justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                STEM Resource Categories
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Click a discipline below to filter the workspace
              </p>
            </div>
            {selectedDiscipline !== "All" && (
              <button
                type="button"
                onClick={() => onSelectDiscipline("All")}
                className="text-xs font-medium text-blue-700 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 whitespace-nowrap shrink-0"
              >
                Show all
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center flex-1">
            <div className="h-[220px] w-full relative">
              {mounted ? (
                <>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius="60%"
                        outerRadius="86%"
                        paddingAngle={2}
                        stroke="none"
                      >
                        {categoryData.map((entry) => (
                          <Cell
                            key={entry.name}
                            fill={entry.color}
                            opacity={
                              selectedDiscipline === "All" ||
                              selectedDiscipline === entry.name
                                ? 1
                                : 0.35
                            }
                            className="cursor-pointer outline-none"
                            onClick={() =>
                              onSelectDiscipline(
                                selectedDiscipline === entry.name
                                  ? "All"
                                  : (entry.name as Discipline)
                              )
                            }
                          />
                        ))}
                      </Pie>
                      <Tooltip content={<ChartTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-mono text-2xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                      {stats.total}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      total
                    </span>
                  </div>
                </>
              ) : (
                <ChartSkeleton />
              )}
            </div>

            <ul className="space-y-1.5">
              {categoryData.map((entry) => {
                const active = selectedDiscipline === entry.name;
                const pct =
                  stats.allTotal > 0
                    ? Math.round((entry.value / stats.allTotal) * 100)
                    : 0;
                return (
                  <li key={entry.name}>
                    <button
                      type="button"
                      onClick={() =>
                        onSelectDiscipline(
                          active ? "All" : (entry.name as Discipline)
                        )
                      }
                      className={`w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-md text-xs transition-colors ${
                        active
                          ? "bg-blue-50 text-blue-800 dark:bg-blue-950/50 dark:text-blue-200 font-medium"
                          : "text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-xs shrink-0"
                          style={{ backgroundColor: entry.color }}
                          aria-hidden="true"
                        />
                        <span className="truncate">{entry.name}</span>
                      </span>
                      <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                        {entry.value} ({pct}%)
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      </div>

      {/* Row 2: Innovation Milestones + Repository Timeline */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        <section className="xl:col-span-7 bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-lg p-5 flex flex-col">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Innovation Milestones
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Completed vs. remaining build milestones per project
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-xs"
                  style={{ backgroundColor: isDark ? "#10B981" : "#059669" }}
                />
                Completed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-xs"
                  style={{ backgroundColor: isDark ? "#334155" : "#CBD5E1" }}
                />
                Remaining
              </span>
            </div>
          </div>

          {milestoneData.length === 0 ? (
            <div className="flex-1 min-h-[240px] flex items-center justify-center text-sm text-slate-500 dark:text-slate-400">
              No innovation projects in the current filter.
            </div>
          ) : (
            <div className="h-[260px] w-full">
              {mounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={milestoneData}
                    layout="vertical"
                    margin={{ top: 4, right: 16, left: 8, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      horizontal={false}
                      stroke={gridColor}
                    />
                    <XAxis
                      type="number"
                      allowDecimals={false}
                      tick={{ fill: axisColor, fontSize: 12 }}
                      axisLine={{ stroke: gridColor }}
                      tickLine={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={165}
                      tick={{ fill: axisColor, fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      content={<ChartTooltip />}
                      cursor={{
                        fill: isDark
                          ? "rgba(148, 163, 184, 0.08)"
                          : "rgba(15, 23, 42, 0.04)",
                      }}
                    />
                    <Bar
                      dataKey="Completed"
                      stackId="ms"
                      fill={isDark ? "#10B981" : "#059669"}
                      maxBarSize={28}
                      className="cursor-pointer"
                      onClick={(data) => {
                        const row = data?.payload as
                          | { resource?: StemResource }
                          | undefined;
                        if (row?.resource) onSelectResource(row.resource);
                      }}
                    />
                    <Bar
                      dataKey="Remaining"
                      stackId="ms"
                      fill={isDark ? "#334155" : "#CBD5E1"}
                      radius={[0, 3, 3, 0]}
                      maxBarSize={28}
                      className="cursor-pointer"
                      onClick={(data) => {
                        const row = data?.payload as
                          | { resource?: StemResource }
                          | undefined;
                        if (row?.resource) onSelectResource(row.resource);
                      }}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <ChartSkeleton />
              )}
            </div>
          )}
        </section>

        <section className="xl:col-span-5 bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-lg p-5 flex flex-col">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Repository by Publication Year
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Annual distribution of indexed resources
            </p>
          </div>

          <div className="h-[260px] w-full">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={timelineData}
                  margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke={gridColor}
                  />
                  <XAxis
                    dataKey="year"
                    tick={{ fill: axisColor, fontSize: 12 }}
                    axisLine={{ stroke: gridColor }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: axisColor, fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<ChartTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="Bookmarks"
                    stackId="y"
                    stroke={isDark ? "#3B82F6" : "#1D4ED8"}
                    fill={isDark ? "#3B82F6" : "#1D4ED8"}
                    fillOpacity={0.2}
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="Research"
                    stackId="y"
                    stroke={isDark ? "#14B8A6" : "#0F766E"}
                    fill={isDark ? "#14B8A6" : "#0F766E"}
                    fillOpacity={0.2}
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="Innovations"
                    stackId="y"
                    stroke={isDark ? "#818CF8" : "#4F46E5"}
                    fill={isDark ? "#818CF8" : "#4F46E5"}
                    fillOpacity={0.2}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <ChartSkeleton />
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
