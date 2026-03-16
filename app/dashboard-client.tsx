"use client";

import { useMemo, useState } from "react";
import {
  PROJECT_TYPES,
  type ProjectType,
  type DashboardRecord,
} from "@/lib/dashboard-shared";

function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 1 }).format(value);
}

function hasLead(record: DashboardRecord): boolean {
  return Boolean(record.contactNumber || record.email || record.decisionMaker);
}

type DashboardClientProps = {
  records: DashboardRecord[];
};

export default function DashboardClient({ records }: DashboardClientProps) {
  const [projectType, setProjectType] = useState<ProjectType>("All");
  const [zone, setZone] = useState("All");
  const [stateDistrict, setStateDistrict] = useState("All");
  const [viewMode, setViewMode] = useState<"monthly" | "weekly">("monthly");
  const [selectedWeek, setSelectedWeek] = useState("Week 1");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const zoneOptions = useMemo(
    () => ["All", ...new Set(records.map((r) => r.zone).filter(Boolean))].sort(),
    [records],
  );

  const stateOptions = useMemo(() => {
    const filtered = zone === "All" ? records : records.filter((r) => r.zone === zone);
    return ["All", ...new Set(filtered.map((r) => r.stateDistrict).filter(Boolean))].sort();
  }, [records, zone]);

  const filteredRecords = useMemo(() => {
    return records.filter((item) => {
      if (projectType !== "All" && item.projectType !== projectType) return false;
      if (zone !== "All" && item.zone !== zone) return false;
      if (stateDistrict !== "All" && item.stateDistrict !== stateDistrict) return false;
      if (viewMode === "weekly" && item.weekLabel !== selectedWeek) return false;
      return true;
    });
  }, [records, projectType, zone, stateDistrict, viewMode, selectedWeek]);

  const kpis = useMemo(() => {
    const totalProjects = filteredRecords.length;
    const leadCount = filteredRecords.filter(hasLead).length;
    const totalCapacity = filteredRecords.reduce((sum, r) => sum + r.capacityMw, 0);
    const totalEpcValue = filteredRecords.reduce((sum, r) => sum + r.estimatedEpcValue, 0);
    return { totalProjects, leadCount, totalCapacity, totalEpcValue };
  }, [filteredRecords]);

  return (
    <div className="flex h-screen flex-col bg-[#f4f8fb] text-slate-800">
      {/* Header */}
      <header className="shrink-0 border-b border-[#dbe7f1] bg-white px-8 py-4">
        <div className="flex items-center">
          <div className="flex items-center border-r border-[#dbe7f1] pr-8">
            <img src="/logo.png" alt="Coherent Market Insights" className="h-12 w-auto" />
          </div>
          <div className="flex-1 text-center">
            <h1 className="text-xl font-bold text-[#1a3a5c]">Coherent Weekly Customer Intelligence</h1>
            <p className="mt-0.5 text-sm text-slate-400">Solar Project Leads</p>
          </div>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        {/* Sidebar */}
        <aside
          className={`shrink-0 overflow-hidden border-r border-[#dbe7f1] bg-white transition-all duration-300 ${sidebarOpen ? "w-[280px]" : "w-0"}`}
        >
          <div className="p-4">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-[#123a5a]">Filters</h2>
                <p className="text-xs text-slate-400">Configure your view</p>
              </div>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="text-slate-400 hover:text-slate-600"
                title="Collapse filters"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M10 12L6 8l4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </button>
            </div>

            <div className="space-y-3">
              <FilterSelect
                label="Project Type"
                value={projectType}
                onChange={(v) => setProjectType(v as ProjectType)}
                options={[...PROJECT_TYPES]}
              />
              <FilterSelect label="Zone" value={zone} onChange={(v) => { setZone(v); setStateDistrict("All"); }} options={zoneOptions} />
              <FilterSelect label="State / District" value={stateDistrict} onChange={setStateDistrict} options={stateOptions} />
            </div>

            {/* Current Selection */}
            <div className="mt-5 rounded-xl border border-[#d9f4f1] bg-[#f0fffd] p-3">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#0f8f84]">Current Selection</p>
              <ul className="space-y-1 text-xs text-slate-600">
                <li className="flex justify-between"><span>Type</span><span className="font-semibold text-[#123a5a]">{projectType}</span></li>
                <li className="flex justify-between"><span>Zone</span><span className="font-semibold text-[#123a5a]">{zone}</span></li>
                <li className="flex justify-between"><span>State</span><span className="font-semibold text-[#123a5a]">{stateDistrict}</span></li>
                <li className="flex justify-between"><span>View</span><span className="font-semibold text-[#123a5a]">{viewMode === "monthly" ? "Monthly" : selectedWeek}</span></li>
              </ul>
            </div>
          </div>
        </aside>

        {/* Sidebar toggle when collapsed */}
        {!sidebarOpen && (
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="fixed left-0 top-1/2 z-10 -translate-y-1/2 rounded-r-lg border border-l-0 border-[#dbe7f1] bg-white px-1.5 py-3 text-slate-400 shadow-sm hover:text-slate-600"
            title="Open filters"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>
        )}

        {/* Main Content */}
        <main className="min-w-0 flex-1 overflow-y-auto p-5">
          {/* Breadcrumb + View Toggle */}
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <span>Dashboard</span>
              <span className="text-slate-300">&gt;</span>
              <span className="font-medium text-[#123a5a]">Selected Tender Leads</span>
              <span className="ml-2 rounded-full bg-[#e8f5f3] px-2.5 py-0.5 text-xs font-medium text-[#0f8f84]">
                awarded
              </span>
            </div>
          </div>

          {/* Monthly / Weekly Toggle */}
          <div className="mb-4 flex items-center gap-4 rounded-xl border border-[#dbe7f1] bg-white px-4 py-3">
            <div className="flex rounded-lg border border-[#dbe7f1] bg-[#f4f8fb] p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("monthly")}
                className={`rounded-md px-4 py-1.5 text-sm font-medium transition ${
                  viewMode === "monthly"
                    ? "bg-[#123a5a] text-white shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setViewMode("weekly")}
                className={`rounded-md px-4 py-1.5 text-sm font-medium transition ${
                  viewMode === "weekly"
                    ? "bg-[#123a5a] text-white shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                Weekly
              </button>
            </div>

            {viewMode === "weekly" && (
              <select
                value={selectedWeek}
                onChange={(e) => setSelectedWeek(e.target.value)}
                className="rounded-lg border border-[#d7e5f2] bg-white px-3 py-1.5 text-sm font-medium text-[#123a5a] outline-none transition focus:border-[#0dc9b7]"
              >
                <option value="Week 1">Week 1</option>
                <option value="Week 2">Week 2</option>
                <option value="Week 3">Week 3</option>
                <option value="Week 4">Week 4</option>
              </select>
            )}
          </div>

          {/* Disclaimer */}
          <div className="mb-4 rounded-lg border border-[#f5dfa0] bg-[#fef9e7] px-4 py-2.5 text-xs text-[#8a6d1b]">
            <span className="mr-1.5 font-semibold">Disclaimer:</span>
            This is a demo dashboard for demonstration purposes only. All data shown is sample data and does not represent actual projects or tenders.
          </div>

          {/* KPI Cards */}
          <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard label="Total Projects" value={String(kpis.totalProjects)} accent="#123a5a" />
            <KpiCard label="Leads Count" value={String(kpis.leadCount)} accent="#0f8f84" />
            <KpiCard label="Total Capacity" value={`${formatNumber(kpis.totalCapacity)} MW`} accent="#1d5d94" />
            <KpiCard label="Est. EPC Value" value={`₹${formatNumber(kpis.totalEpcValue)} Cr`} accent="#8b5e3c" />
          </div>

          {/* Leads Table */}
          <section className="rounded-2xl border border-[#dbe7f1] bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-[#edf3f9] px-5 py-3">
              <div>
                <h3 className="text-base font-semibold text-[#123a5a]">Selected Tender Leads</h3>
                <p className="text-xs text-slate-400">
                  {filteredRecords.length} project{filteredRecords.length !== 1 ? "s" : ""} found
                  {viewMode === "weekly" ? ` — ${selectedWeek}` : ""}
                </p>
              </div>
            </div>

            {filteredRecords.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-400">
                No records found for the selected filters.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="border-b border-[#edf3f9] bg-[#f8fbff] text-left text-xs uppercase tracking-wide text-slate-400">
                      <th className="px-4 py-2.5 font-semibold">Project</th>
                      <th className="px-4 py-2.5 font-semibold">Type</th>
                      <th className="px-4 py-2.5 font-semibold">Zone / Location</th>
                      <th className="px-4 py-2.5 font-semibold">Capacity</th>
                      <th className="px-4 py-2.5 font-semibold">Tender Date</th>
                      <th className="px-4 py-2.5 font-semibold">Decision Maker</th>
                      <th className="px-4 py-2.5 font-semibold">Contact</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRecords.map((record) => (
                      <tr
                        key={record.projectNo}
                        className="border-b border-[#f2f6fa] transition hover:bg-[#f8fbff]"
                      >
                        <td className="px-4 py-3">
                          <p className="font-medium text-[#123a5a]">{record.projectName}</p>
                          <p className="text-xs text-slate-400">{record.developer}</p>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
                            record.projectType === "Commercial" ? "bg-[#eef4ff] text-[#1d5d94]" :
                            record.projectType === "Industrial" ? "bg-[#fef3e2] text-[#8a6d1b]" :
                            record.projectType === "Utility" ? "bg-[#e8f5f3] text-[#0f8f84]" :
                            "bg-[#f3eeff] text-[#6b4c9a]"
                          }`}>
                            {record.projectType}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-slate-700">{record.zone}</p>
                          <p className="text-xs text-slate-400">{record.stateDistrict}</p>
                        </td>
                        <td className="px-4 py-3 font-medium">{formatNumber(record.capacityMw)} MW</td>
                        <td className="px-4 py-3 text-xs text-slate-600">{record.tenderDate}</td>
                        <td className="px-4 py-3">
                          <p className="text-slate-700">{record.decisionMaker || "N/A"}</p>
                          <p className="text-xs text-slate-400">{record.designation || "N/A"}</p>
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-slate-700">{record.contactNumber || "N/A"}</p>
                          <p className="text-xs text-slate-400">{record.email || "N/A"}</p>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}

/* ── Sub-components ── */

type FilterSelectProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
};

function FilterSelect({ label, value, onChange, options }: FilterSelectProps) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</span>
      <select
        className="w-full rounded-lg border border-[#d7e5f2] bg-[#fbfdff] px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-[#0dc9b7]"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
      </select>
    </label>
  );
}

type KpiCardProps = {
  label: string;
  value: string;
  accent: string;
};

function KpiCard({ label, value, accent }: KpiCardProps) {
  return (
    <article className="rounded-xl border border-[#dbe7f1] bg-white p-4 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-2 text-2xl font-bold" style={{ color: accent }}>{value}</p>
    </article>
  );
}
