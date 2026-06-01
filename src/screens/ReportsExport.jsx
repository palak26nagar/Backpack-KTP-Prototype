import React, { useMemo, useState } from "react";
import {
  AlertTriangle, BarChart3, CheckCircle2, ClipboardList, Download, FileSpreadsheet,
  FileText, Filter, Gauge, Package, PoundSterling, Search, SlidersHorizontal,
  Truck, UserRound, Wrench, XCircle
} from "lucide-react";

const demoJobs = [
  {
    id: "ST-10245", type: "Streetlight repair", client: "Suffolk Highways",
    location: "Ipswich Road, Suffolk", operative: "Palak Patel",
    submittedAt: "27 May 2026, 14:05", status: "Pending", priority: "Normal",
    siteHours: 4.5, operatives: 2, labourRate: 38,
    vehicle: { type: "Service van", ownership: "Hired/leased", registration: "MC24 VAN", distanceSource: "Manual entry", mileage: 22, mileageRate: 0.45, hourlyRate: 18, routeEstimate: 21.4 },
    tools: [
      { name: "MEWP / Cherry Picker", ownership: "Company-owned", qty: 1, hours: 2, rate: 42 },
      { name: "Cable locator", ownership: "Company-owned", qty: 1, hours: 1, rate: 12 },
    ],
    materials: [
      { name: "LED lantern unit", qty: 1, unitCost: 145 },
      { name: "Fixings pack", qty: 1, unitCost: 8.5 },
    ],
    evidence: { beforePhoto: true, afterPhoto: true, signature: true, riskCheck: true, gps: true },
    adjustment: 0, adjustmentReason: "", qsNotes: "",
  },
  {
    id: "EM-20410", type: "Emergency call-out", client: "Emergency Response",
    location: "Bury Road, Newmarket", operative: "A. Smith",
    submittedAt: "27 May 2026, 12:22", status: "Queried", priority: "Urgent",
    siteHours: 4.5, operatives: 3, labourRate: 52,
    vehicle: { type: "MEWP vehicle", ownership: "Company-owned", registration: "MC21 MEW", distanceSource: "GPS tracked", mileage: 48, mileageRate: 0.3, hourlyRate: 25, routeEstimate: 36 },
    tools: [
      { name: "MEWP / Cherry Picker", ownership: "Company-owned", qty: 1, hours: 4, rate: 42 },
      { name: "Generator", ownership: "Company-owned", qty: 1, hours: 3.5, rate: 28 },
    ],
    materials: [
      { name: "Warning signage", qty: 3, unitCost: 18 },
      { name: "Wiring kit", qty: 2, unitCost: 22 },
    ],
    evidence: { beforePhoto: true, afterPhoto: false, signature: false, riskCheck: true, gps: true },
    adjustment: -12, adjustmentReason: "QS reduced support cost after operative clarification.",
    qsNotes: "Mileage appears higher than route estimate. Need after-photo before approval.",
  },
  {
    id: "IN-33891", type: "Inspection", client: "Suffolk Highways",
    location: "Felixstowe Road, Ipswich", operative: "R. Khan",
    submittedAt: "26 May 2026, 16:10", status: "Approved", priority: "Normal",
    siteHours: 1.5, operatives: 1, labourRate: 38,
    vehicle: { type: "Supervisor car", ownership: "Employee-owned", registration: "RK22 CAR", distanceSource: "Odometer", mileage: 18, mileageRate: 0.55, hourlyRate: 0, routeEstimate: 17.5 },
    tools: [{ name: "Cable locator", ownership: "Company-owned", qty: 1, hours: 0.75, rate: 12 }],
    materials: [],
    evidence: { beforePhoto: true, afterPhoto: true, signature: true, riskCheck: true, gps: true },
    adjustment: 0, adjustmentReason: "", qsNotes: "Approved; no materials used.",
  },
  {
    id: "PL-55129", type: "Planned installation", client: "Capital Works",
    location: "Lowestoft High Street", operative: "J. Williams",
    submittedAt: "27 May 2026, 15:42", status: "Approved", priority: "High",
    siteHours: 7.5, operatives: 4, labourRate: 38,
    vehicle: { type: "Truck", ownership: "Hired/leased", registration: "HW25 TRK", distanceSource: "Route estimate", mileage: 64, mileageRate: 0.55, hourlyRate: 36, routeEstimate: 64 },
    tools: [
      { name: "MEWP / Cherry Picker", ownership: "Rented", qty: 1, hours: 7, rate: 60 },
      { name: "Torque wrench", ownership: "Company-owned", qty: 1, hours: 2, rate: 8 },
    ],
    materials: [
      { name: "LED lantern unit", qty: 2, unitCost: 145 },
      { name: "Column bracket", qty: 2, unitCost: 34 },
      { name: "Wiring kit", qty: 2, unitCost: 22 },
    ],
    evidence: { beforePhoto: true, afterPhoto: true, signature: false, riskCheck: true, gps: true },
    adjustment: 0, adjustmentReason: "", qsNotes: "Approved with signature follow-up recorded.",
  },
];

const statusClasses = {
  All: "bg-slate-100 text-slate-700 ring-slate-200",
  Pending: "bg-amber-50 text-amber-700 ring-amber-200",
  Approved: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Queried: "bg-blue-50 text-blue-700 ring-blue-200",
  Rejected: "bg-rose-50 text-rose-700 ring-rose-200",
};

const inputClass = "w-full rounded-2xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200";

function n(v) { return Number.isFinite(Number(v)) ? Number(v) : 0; }
function money(v) { return new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(n(v)); }

function calculateJob(job) {
  const labour = n(job.operatives) * n(job.siteHours) * n(job.labourRate);
  const vehicleTime = n(job.siteHours) * n(job.vehicle?.hourlyRate);
  const mileage = n(job.vehicle?.mileage) * n(job.vehicle?.mileageRate);
  const tools = (job.tools || []).reduce((s, x) => s + n(x.qty) * n(x.hours) * n(x.rate), 0);
  const materials = (job.materials || []).reduce((s, x) => s + n(x.qty) * n(x.unitCost), 0);
  const subtotal = labour + vehicleTime + mileage + tools + materials;
  const contingency = subtotal * 0.05;
  const adjustment = n(job.adjustment);
  return { labour, vehicleTime, mileage, tools, materials, subtotal, contingency, adjustment, finalTotal: subtotal + contingency + adjustment };
}

function evidenceComplete(job) {
  const e = job.evidence || {};
  return ["beforePhoto", "afterPhoto", "signature", "riskCheck", "gps"].every((k) => Boolean(e[k]));
}

function hasWarning(job) {
  const highMileage = n(job.vehicle?.routeEstimate) > 0 && n(job.vehicle?.mileage) > n(job.vehicle?.routeEstimate) * 1.15;
  return !evidenceComplete(job) || highMileage || n(job.siteHours) > 6 || n(job.adjustment) !== 0;
}

function submittedDate(job) {
  const d = new Date(job.submittedAt);
  if (Number.isNaN(d.getTime())) return job.submittedAt || "Not available";
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export default function ReportsExport({ jobs = [] }) {
  // In the full app, jobs is the shared master list from App.jsx.
  // The demo fallback only allows this screen to run standalone during testing.
  const sourceJobs = jobs.length ? jobs : demoJobs;

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [jobType, setJobType] = useState("All");
  const [client, setClient] = useState("All");
  const [operative, setOperative] = useState("All");
  const [minCost, setMinCost] = useState("");
  const [maxCost, setMaxCost] = useState("");
  const [missingEvidenceOnly, setMissingEvidenceOnly] = useState(false);
  const [warningsOnly, setWarningsOnly] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState("");

  const enrichedJobs = useMemo(() => sourceJobs.map((job) => ({
    ...job,
    totals: calculateJob(job),
    evidenceComplete: evidenceComplete(job),
    hasWarning: hasWarning(job),
    submittedDate: submittedDate(job),
  })), [sourceJobs]);

  const jobTypes = useMemo(() => ["All", ...new Set(enrichedJobs.map((j) => j.type).filter(Boolean))], [enrichedJobs]);
  const clients = useMemo(() => ["All", ...new Set(enrichedJobs.map((j) => j.client).filter(Boolean))], [enrichedJobs]);
  const operatives = useMemo(() => ["All", ...new Set(enrichedJobs.map((j) => j.operative).filter(Boolean))], [enrichedJobs]);

  const filteredJobs = useMemo(() => enrichedJobs.filter((job) => {
    const searchText = `${job.id} ${job.type} ${job.client} ${job.location} ${job.operative} ${job.status} ${job.vehicle?.registration || ""}`.toLowerCase();
    return (
      searchText.includes(search.toLowerCase()) &&
      (status === "All" || job.status === status) &&
      (jobType === "All" || job.type === jobType) &&
      (client === "All" || job.client === client) &&
      (operative === "All" || job.operative === operative) &&
      (minCost === "" || job.totals.finalTotal >= n(minCost)) &&
      (maxCost === "" || job.totals.finalTotal <= n(maxCost)) &&
      (!missingEvidenceOnly || !job.evidenceComplete) &&
      (!warningsOnly || job.hasWarning)
    );
  }), [client, enrichedJobs, jobType, maxCost, minCost, missingEvidenceOnly, operative, search, status, warningsOnly]);

  const selectedJob = filteredJobs.find((j) => j.id === selectedJobId) || filteredJobs[0] || enrichedJobs[0];

  const summary = useMemo(() => {
    const totalValue = filteredJobs.reduce((s, j) => s + j.totals.finalTotal, 0);
    const approvedValue = filteredJobs.filter((j) => j.status === "Approved").reduce((s, j) => s + j.totals.finalTotal, 0);
    const pendingValue = filteredJobs.filter((j) => j.status === "Pending").reduce((s, j) => s + j.totals.finalTotal, 0);
    const queriedValue = filteredJobs.filter((j) => j.status === "Queried").reduce((s, j) => s + j.totals.finalTotal, 0);
    return {
      totalValue,
      approvedValue,
      pendingValue,
      queriedValue,
      average: filteredJobs.length ? totalValue / filteredJobs.length : 0,
      warnings: filteredJobs.filter((j) => j.hasWarning).length,
      missingEvidence: filteredJobs.filter((j) => !j.evidenceComplete).length,
      count: filteredJobs.length,
    };
  }, [filteredJobs]);

  const costBreakdown = useMemo(() => {
    const totals = filteredJobs.reduce((a, j) => {
      a.labour += j.totals.labour; a.vehicle += j.totals.vehicleTime; a.mileage += j.totals.mileage;
      a.tools += j.totals.tools; a.materials += j.totals.materials; a.adjustments += j.totals.adjustment;
      return a;
    }, { labour: 0, vehicle: 0, mileage: 0, tools: 0, materials: 0, adjustments: 0 });
    return [
      { label: "Labour", value: totals.labour, icon: <UserRound /> },
      { label: "Vehicle", value: totals.vehicle, icon: <Truck /> },
      { label: "Mileage", value: totals.mileage, icon: <Gauge /> },
      { label: "Tools", value: totals.tools, icon: <Wrench /> },
      { label: "Materials", value: totals.materials, icon: <Package /> },
      { label: "QS adjustments", value: totals.adjustments, icon: <SlidersHorizontal /> },
    ];
  }, [filteredJobs]);

  const statusBreakdown = useMemo(() => ["Pending", "Approved", "Queried", "Rejected"].map((name) => {
    const rows = filteredJobs.filter((j) => j.status === name);
    return { label: name, count: rows.length, value: rows.reduce((s, j) => s + j.totals.finalTotal, 0) };
  }), [filteredJobs]);

  const jobTypeBreakdown = useMemo(() => {
    const map = {};
    filteredJobs.forEach((j) => { map[j.type] = (map[j.type] || 0) + j.totals.finalTotal; });
    return Object.entries(map).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
  }, [filteredJobs]);

  function resetFilters() {
    setSearch(""); setStatus("All"); setJobType("All"); setClient("All"); setOperative("All");
    setMinCost(""); setMaxCost(""); setMissingEvidenceOnly(false); setWarningsOnly(false);
  }

  function rowsForExport(rows) {
    return rows.map((job) => ({
      "Job ID": job.id, Date: job.submittedDate, Client: job.client, "Job type": job.type,
      Operative: job.operative, Status: job.status, Location: job.location, "Site hours": job.siteHours,
      "Vehicle type": job.vehicle?.type || "", "Vehicle ownership": job.vehicle?.ownership || "",
      "Vehicle registration": job.vehicle?.registration || "", Mileage: job.vehicle?.mileage || 0,
      Labour: job.totals.labour.toFixed(2), "Vehicle time": job.totals.vehicleTime.toFixed(2),
      "Mileage cost": job.totals.mileage.toFixed(2), "Tools cost": job.totals.tools.toFixed(2),
      "Materials cost": job.totals.materials.toFixed(2), Subtotal: job.totals.subtotal.toFixed(2),
      Contingency: job.totals.contingency.toFixed(2), "QS adjustment": job.totals.adjustment.toFixed(2),
      "Final total": job.totals.finalTotal.toFixed(2), "Evidence complete": job.evidenceComplete ? "Yes" : "No",
      "Warning flag": job.hasWarning ? "Yes" : "No", "QS notes": job.qsNotes || "",
    }));
  }

  function exportCsv(rows, filename) {
    const exportRows = rowsForExport(rows);
    if (!exportRows.length) return;
    const headers = Object.keys(exportRows[0]);
    const csv = [headers.join(","), ...exportRows.map((row) => headers.map((h) => `"${String(row[h] ?? "").replaceAll('"', '""')}"`).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  }

  function exportSummaryCsv() {
    const rows = [
      ["Metric", "Value"], ["Jobs included", summary.count], ["Total value", summary.totalValue.toFixed(2)],
      ["Approved value", summary.approvedValue.toFixed(2)], ["Pending value", summary.pendingValue.toFixed(2)],
      ["Queried value", summary.queriedValue.toFixed(2)], ["Average job cost", summary.average.toFixed(2)],
      ["Warning flags", summary.warnings], ["Missing evidence", summary.missingEvidence],
      ...costBreakdown.map((item) => [`Cost - ${item.label}`, item.value.toFixed(2)]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "qs-cost-summary-report.csv"; a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="min-h-screen bg-slate-100 p-4 text-slate-900 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-[1500px] space-y-6">
        <header className="relative overflow-hidden rounded-[2rem] bg-slate-950 p-6 text-white shadow-xl sm:p-8">
          <div className="absolute right-[-130px] top-[-150px] h-80 w-80 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute bottom-[-140px] left-[20%] h-80 w-80 rounded-full bg-white/5 blur-3xl" />
          <div className="relative z-10 flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm text-slate-200 ring-1 ring-white/10">
                <FileSpreadsheet className="h-4 w-4" /> Backpack · Reports and Export
              </div>
              <h1 className="text-3xl font-black tracking-tight sm:text-5xl">Cost reporting and export</h1>
              <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300 sm:text-base">
                Reads reviewed job data, applies filters, calculates totals, highlights warning flags and exports cost reports.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:min-w-[720px] xl:grid-cols-4">
              <HeroMetric icon={<ClipboardList />} label="Jobs included" value={summary.count} />
              <HeroMetric icon={<PoundSterling />} label="Total value" value={money(summary.totalValue)} />
              <HeroMetric icon={<CheckCircle2 />} label="Approved value" value={money(summary.approvedValue)} />
              <HeroMetric icon={<AlertTriangle />} label="Warnings" value={summary.warnings} />
            </div>
          </div>
        </header>

        <section className="grid gap-6 xl:grid-cols-[390px_1fr]">
          <aside className="space-y-6">
            <section className="rounded-[2rem] bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <SectionTitle icon={<Filter />} title="Filters" subtitle="Narrow the report before exporting." />
              <div className="mt-5 space-y-4">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <input className={inputClass + " pl-9"} placeholder="Search ID, location, operative, vehicle..." value={search} onChange={(e) => setSearch(e.target.value)} />
                </div>

                <Field label="Status"><select className={inputClass} value={status} onChange={(e) => setStatus(e.target.value)}>{["All","Pending","Approved","Queried","Rejected"].map(x => <option key={x}>{x}</option>)}</select></Field>
                <Field label="Job type"><select className={inputClass} value={jobType} onChange={(e) => setJobType(e.target.value)}>{jobTypes.map(x => <option key={x}>{x}</option>)}</select></Field>
                <Field label="Client / contract"><select className={inputClass} value={client} onChange={(e) => setClient(e.target.value)}>{clients.map(x => <option key={x}>{x}</option>)}</select></Field>
                <Field label="Operative"><select className={inputClass} value={operative} onChange={(e) => setOperative(e.target.value)}>{operatives.map(x => <option key={x}>{x}</option>)}</select></Field>

                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Min cost"><input className={inputClass} type="number" min="0" value={minCost} onChange={(e) => setMinCost(e.target.value)} /></Field>
                  <Field label="Max cost"><input className={inputClass} type="number" min="0" value={maxCost} onChange={(e) => setMaxCost(e.target.value)} /></Field>
                </div>

                <Toggle icon={<XCircle />} label="Missing evidence only" checked={missingEvidenceOnly} onChange={setMissingEvidenceOnly} />
                <Toggle icon={<AlertTriangle />} label="Warning flags only" checked={warningsOnly} onChange={setWarningsOnly} />

                <button onClick={resetFilters} className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black text-slate-700 hover:bg-slate-50">
                  Reset filters
                </button>
              </div>
            </section>

            <section className="rounded-[2rem] bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <SectionTitle icon={<Download />} title="Export actions" subtitle="CSV exports are generated from the current data." />
              <div className="mt-5 grid gap-3">
                <button onClick={() => exportCsv(filteredJobs, "qs-filtered-job-cost-report.csv")} className="flex items-center justify-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-sm font-black text-white hover:bg-slate-800">
                  <Download className="h-4 w-4" /> Export filtered jobs CSV
                </button>
                <button onClick={() => exportCsv(enrichedJobs, "qs-all-job-cost-report.csv")} className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black text-slate-700 hover:bg-slate-50">
                  <FileSpreadsheet className="h-4 w-4" /> Export all jobs CSV
                </button>
                <button onClick={() => exportCsv(filteredJobs.filter((j) => j.status === "Approved"), "qs-approved-jobs-report.csv")} className="flex items-center justify-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-black text-emerald-700 hover:bg-emerald-100">
                  <CheckCircle2 className="h-4 w-4" /> Export approved jobs
                </button>
                <button onClick={exportSummaryCsv} className="flex items-center justify-center gap-2 rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-black text-blue-700 hover:bg-blue-100">
                  <FileText className="h-4 w-4" /> Export summary report
                </button>
              </div>
            </section>
          </aside>

          <section className="space-y-6">
            <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <SummaryCard icon={<PoundSterling />} label="Pending value" value={money(summary.pendingValue)} sub="Awaiting QS decision" />
              <SummaryCard icon={<BarChart3 />} label="Average job cost" value={money(summary.average)} sub="Filtered average" />
              <SummaryCard icon={<XCircle />} label="Missing evidence" value={summary.missingEvidence} sub="Needs follow-up" />
              <SummaryCard icon={<Gauge />} label="Queried value" value={money(summary.queriedValue)} sub="Clarification requested" />
            </section>

            <section className="grid gap-6 2xl:grid-cols-[1fr_420px]">
              <div className="space-y-6">
                <section className="rounded-[2rem] bg-white p-5 shadow-sm ring-1 ring-slate-200">
                  <SectionTitle icon={<BarChart3 />} title="Cost breakdown" subtitle="Total cost categories for the filtered report." />
                  <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                    {costBreakdown.map((item) => {
                      const max = Math.max(...costBreakdown.map((x) => Math.abs(x.value)), 1);
                      const width = `${Math.min(100, (Math.abs(item.value) / max) * 100)}%`;
                      return (
                        <div key={item.label} className="rounded-3xl bg-slate-50 p-4 ring-1 ring-slate-200">
                          <div className="mb-3 flex items-center justify-between gap-3">
                            <div className="rounded-2xl bg-white p-2 text-slate-600 ring-1 ring-slate-200 [&_svg]:h-4 [&_svg]:w-4">{item.icon}</div>
                            <p className="text-right text-sm font-black text-slate-900">{money(item.value)}</p>
                          </div>
                          <p className="text-xs font-black uppercase tracking-wide text-slate-500">{item.label}</p>
                          <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
                            <div className="h-full rounded-full bg-slate-900" style={{ width }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                <section className="rounded-[2rem] bg-white p-5 shadow-sm ring-1 ring-slate-200">
                  <SectionTitle icon={<ClipboardList />} title="Export table" subtitle={`${filteredJobs.length} job records ready for export.`} />
                  <div className="mt-5 overflow-x-auto rounded-3xl border border-slate-200">
                    <table className="min-w-[1100px] w-full text-left text-sm">
                      <thead className="bg-slate-50 text-xs font-black uppercase tracking-wide text-slate-500">
                        <tr>
                          {["Job ID","Date","Client","Type","Operative","Status","Labour","Vehicle","Mileage","Tools","Materials","Adjustment","Final total","Flags"].map((h) => (
                            <th key={h} className={`px-4 py-3 ${["Labour","Vehicle","Mileage","Tools","Materials","Adjustment","Final total"].includes(h) ? "text-right" : ""}`}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredJobs.length ? filteredJobs.map((job) => (
                          <tr key={job.id} onClick={() => setSelectedJobId(job.id)} className={`cursor-pointer bg-white hover:bg-slate-50 ${selectedJob?.id === job.id ? "outline outline-2 outline-slate-900" : ""}`}>
                            <td className="px-4 py-3 font-black">{job.id}</td>
                            <td className="px-4 py-3 text-slate-600">{job.submittedDate}</td>
                            <td className="px-4 py-3 text-slate-600">{job.client}</td>
                            <td className="px-4 py-3 text-slate-600">{job.type}</td>
                            <td className="px-4 py-3 text-slate-600">{job.operative}</td>
                            <td className="px-4 py-3"><Badge className={statusClasses[job.status] || statusClasses.All}>{job.status}</Badge></td>
                            <td className="px-4 py-3 text-right">{money(job.totals.labour)}</td>
                            <td className="px-4 py-3 text-right">{money(job.totals.vehicleTime)}</td>
                            <td className="px-4 py-3 text-right">{money(job.totals.mileage)}</td>
                            <td className="px-4 py-3 text-right">{money(job.totals.tools)}</td>
                            <td className="px-4 py-3 text-right">{money(job.totals.materials)}</td>
                            <td className="px-4 py-3 text-right">{money(job.totals.adjustment)}</td>
                            <td className="px-4 py-3 text-right font-black">{money(job.totals.finalTotal)}</td>
                            <td className="px-4 py-3">{job.hasWarning ? <Flag tone="warn" text="Check" /> : <Flag tone="ok" text="OK" />}</td>
                          </tr>
                        )) : (
                          <tr><td colSpan={14} className="px-4 py-8 text-center text-slate-500">No jobs match the current filters.</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>
              </div>

              <aside className="space-y-6">
                <section className="rounded-[2rem] bg-white p-5 shadow-sm ring-1 ring-slate-200">
                  <SectionTitle icon={<BarChart3 />} title="Status breakdown" subtitle="Value and volume by QS status." />
                  <div className="mt-5 space-y-3">
                    {statusBreakdown.map((item) => <MiniBar key={item.label} label={item.label} value={item.value} count={`${item.count} jobs`} max={Math.max(...statusBreakdown.map((x) => x.value), 1)} badgeClass={statusClasses[item.label]} />)}
                  </div>
                </section>

                <section className="rounded-[2rem] bg-white p-5 shadow-sm ring-1 ring-slate-200">
                  <SectionTitle icon={<BarChart3 />} title="Cost by job type" subtitle="Highest value categories first." />
                  <div className="mt-5 space-y-3">
                    {jobTypeBreakdown.length ? jobTypeBreakdown.map((item) => <MiniBar key={item.label} label={item.label} value={item.value} max={Math.max(...jobTypeBreakdown.map((x) => x.value), 1)} />) : <p className="text-sm text-slate-500">No job type data available.</p>}
                  </div>
                </section>

                {selectedJob && (
                  <section className="rounded-[2rem] bg-white p-5 shadow-sm ring-1 ring-slate-200">
                    <SectionTitle icon={<FileText />} title="Selected job report" subtitle="Quick view of the highlighted row." />
                    <div className="mt-5 rounded-3xl bg-slate-950 p-5 text-white">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-sm text-slate-400">Job ID</p>
                          <h3 className="mt-1 text-2xl font-black">{selectedJob.id}</h3>
                          <p className="mt-1 text-sm text-slate-300">{selectedJob.type}</p>
                        </div>
                        <Badge className={statusClasses[selectedJob.status] || statusClasses.All}>{selectedJob.status}</Badge>
                      </div>
                      <p className="mt-5 text-sm text-slate-400">Final total</p>
                      <p className="mt-1 text-4xl font-black tracking-tight">{money(selectedJob.totals.finalTotal)}</p>
                    </div>

                    <div className="mt-4 space-y-3 text-sm">
                      <DetailRow label="Client" value={selectedJob.client} />
                      <DetailRow label="Operative" value={selectedJob.operative} />
                      <DetailRow label="Location" value={selectedJob.location} />
                      <DetailRow label="Evidence complete" value={selectedJob.evidenceComplete ? "Yes" : "No"} />
                      <DetailRow label="QS adjustment" value={money(selectedJob.totals.adjustment)} />
                      <DetailRow label="QS notes" value={selectedJob.qsNotes || "No notes recorded"} />
                    </div>

                    <button onClick={() => exportCsv([selectedJob], `${selectedJob.id}-cost-report.csv`)} className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-sm font-black text-white hover:bg-slate-800">
                      <Download className="h-4 w-4" /> Export selected job
                    </button>
                  </section>
                )}
              </aside>
            </section>
          </section>
        </section>
      </div>
    </main>
  );
}

function SectionTitle({ icon, title, subtitle }) {
  return (
    <div className="flex items-center gap-3">
      <div className="rounded-2xl bg-slate-100 p-3 text-slate-700 [&_svg]:h-5 [&_svg]:w-5">{icon}</div>
      <div><h2 className="text-xl font-black">{title}</h2><p className="text-sm text-slate-500">{subtitle}</p></div>
    </div>
  );
}

function HeroMetric({ icon, label, value }) {
  return (
    <div className="rounded-3xl bg-white/10 p-4 ring-1 ring-white/10 backdrop-blur">
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-slate-100 [&_svg]:h-5 [&_svg]:w-5">{icon}</div>
      <p className="text-xs font-black uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-1 text-xl font-black leading-tight text-white sm:text-2xl">{value}</p>
    </div>
  );
}

function SummaryCard({ icon, label, value, sub }) {
  return (
    <div className="rounded-[2rem] bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <div className="flex items-start justify-between gap-3">
        <div className="rounded-2xl bg-slate-100 p-3 text-slate-700 [&_svg]:h-5 [&_svg]:w-5">{icon}</div>
        <p className="text-right text-2xl font-black tracking-tight text-slate-900">{value}</p>
      </div>
      <p className="mt-4 text-xs font-black uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-sm text-slate-500">{sub}</p>
    </div>
  );
}

function Field({ label, children }) {
  return <label className="block"><span className="mb-1.5 block text-xs font-black uppercase tracking-wide text-slate-500">{label}</span>{children}</label>;
}

function Toggle({ icon, label, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl bg-slate-50 px-4 py-3 text-sm font-bold text-slate-700 ring-1 ring-slate-200">
      <span className="flex items-center gap-2 [&_svg]:h-4 [&_svg]:w-4">{icon}{label}</span>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-slate-900" />
    </label>
  );
}

function Badge({ children, className }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-black ring-1 ${className}`}>{children}</span>;
}

function Flag({ tone, text }) {
  const cls = tone === "ok" ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : "bg-amber-50 text-amber-700 ring-amber-200";
  return <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-black ring-1 ${cls}`}>{tone === "ok" ? <CheckCircle2 className="h-3.5 w-3.5" /> : <AlertTriangle className="h-3.5 w-3.5" />}{text}</span>;
}

function MiniBar({ label, value, count, max, badgeClass }) {
  const width = `${Math.min(100, (value / Math.max(max, 1)) * 100)}%`;
  return (
    <div className="rounded-3xl bg-slate-50 p-4 ring-1 ring-slate-200">
      <div className="flex items-center justify-between gap-3">
        {badgeClass ? <Badge className={badgeClass}>{label}</Badge> : <p className="text-sm font-black text-slate-900">{label}</p>}
        <p className="text-sm font-black text-slate-900">{money(value)}</p>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-slate-900" style={{ width }} /></div>
      {count && <p className="mt-2 text-xs font-bold text-slate-500">{count}</p>}
    </div>
  );
}

function DetailRow({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-2xl bg-slate-50 p-3 ring-1 ring-slate-200">
      <span className="text-slate-500">{label}</span>
      <span className="max-w-[220px] text-right font-black text-slate-900">{value}</span>
    </div>
  );
}
