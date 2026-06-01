import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  Camera,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Download,
  FileText,
  Filter,
  Gauge,
  MapPin,
  MessageSquare,
  PoundSterling,
  Search,
  ShieldCheck,
  Signature,
  SlidersHorizontal,
  Truck,
  UserRound,
  Wrench,
  XCircle,
} from "lucide-react";

const statusStyles = {
  Pending: "bg-amber-50 text-amber-700 ring-amber-200",
  Approved: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Queried: "bg-blue-50 text-blue-700 ring-blue-200",
  Rejected: "bg-rose-50 text-rose-700 ring-rose-200",
};

const priorityStyles = {
  Normal: "bg-slate-100 text-slate-700",
  High: "bg-orange-100 text-orange-700",
  Urgent: "bg-red-100 text-red-700",
};

export const initialJobs = [
  {
    id: "ST-10245",
    type: "Streetlight repair",
    client: "Suffolk Highways",
    location: "Ipswich Road, Suffolk",
    operative: "Palak Patel",
    submittedAt: "27 May 2026, 14:05",
    status: "Pending",
    priority: "Normal",
    arrival: "09:00",
    departure: "13:30",
    siteHours: 4.5,
    operatives: 2,
    labourRate: 38,
    vehicle: {
      type: "Service van",
      ownership: "Hired/leased",
      registration: "MC24 VAN",
      distanceSource: "Manual entry",
      mileage: 22,
      mileageRate: 0.45,
      hourlyRate: 18,
      routeEstimate: 21.4,
    },
    tools: [
      { name: "MEWP / Cherry Picker", ownership: "Company-owned", qty: 1, hours: 2, rate: 42 },
      { name: "Cable locator", ownership: "Company-owned", qty: 1, hours: 1, rate: 12 },
    ],
    materials: [
      { name: "LED lantern unit", qty: 1, unitCost: 145 },
      { name: "Fixings pack", qty: 1, unitCost: 8.5 },
    ],
    evidence: {
      beforePhoto: true,
      afterPhoto: true,
      signature: true,
      riskCheck: true,
      gps: true,
    },
    notes: "Lantern replaced and tested. Site left safe. Photos uploaded for QS evidence.",
    qsNotes: "",
    adjustment: 0,
    adjustmentReason: "",
    audit: [
      { time: "09:00", action: "Operative arrived on site" },
      { time: "13:30", action: "Operative departed site" },
      { time: "14:05", action: "Job submitted for QS review" },
    ],
  },
  {
    id: "EM-20410",
    type: "Emergency call-out",
    client: "Emergency Response",
    location: "Bury Road, Newmarket",
    operative: "A. Smith",
    submittedAt: "27 May 2026, 12:22",
    status: "Queried",
    priority: "Urgent",
    arrival: "07:30",
    departure: "12:00",
    siteHours: 4.5,
    operatives: 3,
    labourRate: 52,
    vehicle: {
      type: "MEWP vehicle",
      ownership: "Company-owned",
      registration: "MC21 MEW",
      distanceSource: "GPS tracked",
      mileage: 48,
      mileageRate: 0.3,
      hourlyRate: 25,
      routeEstimate: 36,
    },
    tools: [
      { name: "MEWP / Cherry Picker", ownership: "Company-owned", qty: 1, hours: 4, rate: 42 },
      { name: "Generator", ownership: "Company-owned", qty: 1, hours: 3.5, rate: 28 },
    ],
    materials: [
      { name: "Warning signage", qty: 3, unitCost: 18 },
      { name: "Wiring kit", qty: 2, unitCost: 22 },
    ],
    evidence: {
      beforePhoto: true,
      afterPhoto: false,
      signature: false,
      riskCheck: true,
      gps: true,
    },
    notes: "Emergency response. Temporary safe isolation completed. After photo needed.",
    qsNotes: "Mileage appears higher than route estimate. Need after-photo before approval.",
    adjustment: -12,
    adjustmentReason: "Cable/location support reduced after operative clarification.",
    audit: [
      { time: "07:30", action: "Operative arrived on site" },
      { time: "12:00", action: "Operative departed site" },
      { time: "12:22", action: "Job submitted for QS review" },
      { time: "12:40", action: "QS requested clarification" },
    ],
  },
  {
    id: "IN-33891",
    type: "Inspection",
    client: "Suffolk Highways",
    location: "Felixstowe Road, Ipswich",
    operative: "R. Khan",
    submittedAt: "26 May 2026, 16:10",
    status: "Approved",
    priority: "Normal",
    arrival: "14:15",
    departure: "15:45",
    siteHours: 1.5,
    operatives: 1,
    labourRate: 38,
    vehicle: {
      type: "Supervisor car",
      ownership: "Employee-owned",
      registration: "RK22 CAR",
      distanceSource: "Odometer",
      mileage: 18,
      mileageRate: 0.55,
      hourlyRate: 0,
      routeEstimate: 17.5,
    },
    tools: [{ name: "Cable locator", ownership: "Company-owned", qty: 1, hours: 0.75, rate: 12 }],
    materials: [],
    evidence: {
      beforePhoto: true,
      afterPhoto: true,
      signature: true,
      riskCheck: true,
      gps: true,
    },
    notes: "Inspection completed. No repair required.",
    qsNotes: "Approved; no materials used.",
    adjustment: 0,
    adjustmentReason: "",
    audit: [
      { time: "14:15", action: "Operative arrived on site" },
      { time: "15:45", action: "Operative departed site" },
      { time: "16:10", action: "Job submitted for QS review" },
      { time: "16:30", action: "QS approved cost" },
    ],
  },
  {
    id: "PL-55129",
    type: "Planned installation",
    client: "Capital Works",
    location: "Lowestoft High Street",
    operative: "J. Williams",
    submittedAt: "27 May 2026, 15:42",
    status: "Pending",
    priority: "High",
    arrival: "08:00",
    departure: "15:30",
    siteHours: 7.5,
    operatives: 4,
    labourRate: 38,
    vehicle: {
      type: "Truck",
      ownership: "Hired/leased",
      registration: "HW25 TRK",
      distanceSource: "Route estimate",
      mileage: 64,
      mileageRate: 0.55,
      hourlyRate: 36,
      routeEstimate: 64,
    },
    tools: [
      { name: "MEWP / Cherry Picker", ownership: "Rented", qty: 1, hours: 7, rate: 60 },
      { name: "Torque wrench", ownership: "Company-owned", qty: 1, hours: 2, rate: 8 },
    ],
    materials: [
      { name: "LED lantern unit", qty: 2, unitCost: 145 },
      { name: "Column bracket", qty: 2, unitCost: 34 },
      { name: "Wiring kit", qty: 2, unitCost: 22 },
    ],
    evidence: {
      beforePhoto: true,
      afterPhoto: true,
      signature: false,
      riskCheck: true,
      gps: true,
    },
    notes: "Two lantern units installed. Signature still pending due to client absence.",
    qsNotes: "",
    adjustment: 0,
    adjustmentReason: "",
    audit: [
      { time: "08:00", action: "Operative arrived on site" },
      { time: "15:30", action: "Operative departed site" },
      { time: "15:42", action: "Job submitted for QS review" },
    ],
  },
];

function money(value) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(Number.isFinite(value) ? value : 0);
}

function calculateJob(job) {
  const labour = job.operatives * job.siteHours * job.labourRate;
  const vehicleTime = job.siteHours * job.vehicle.hourlyRate;
  const mileage = job.vehicle.mileage * job.vehicle.mileageRate;
  const tools = job.tools.reduce((sum, item) => sum + item.qty * item.hours * item.rate, 0);
  const materials = job.materials.reduce((sum, item) => sum + item.qty * item.unitCost, 0);
  const subtotal = labour + vehicleTime + mileage + tools + materials;
  const contingency = subtotal * 0.05;
  const approvedTotal = subtotal + contingency + Number(job.adjustment || 0);

  return { labour, vehicleTime, mileage, tools, materials, subtotal, contingency, approvedTotal };
}

function getWarnings(job) {
  const warnings = [];
  const missingEvidence = Object.entries(job.evidence)
    .filter(([, value]) => !value)
    .map(([key]) => key);

  if (missingEvidence.length) {
    warnings.push({
      level: "High",
      title: "Missing evidence",
      detail: missingEvidence.map(formatEvidenceLabel).join(", "),
    });
  }

  if (job.vehicle.routeEstimate > 0 && job.vehicle.mileage > job.vehicle.routeEstimate * 1.15) {
    warnings.push({
      level: "Medium",
      title: "High mileage",
      detail: `${job.vehicle.mileage} miles vs ${job.vehicle.routeEstimate} route estimate`,
    });
  }

  if (job.siteHours > 6) {
    warnings.push({
      level: "Medium",
      title: "Long time on site",
      detail: `${job.siteHours} hours recorded`,
    });
  }

  if (job.adjustment !== 0 && !job.adjustmentReason) {
    warnings.push({
      level: "Medium",
      title: "Adjustment reason needed",
      detail: "QS adjustment has no reason.",
    });
  }

  if (!warnings.length) {
    warnings.push({
      level: "OK",
      title: "No critical issues",
      detail: "Cost and evidence look consistent.",
    });
  }

  return warnings;
}

function formatEvidenceLabel(key) {
  return {
    beforePhoto: "Before photo",
    afterPhoto: "After photo",
    signature: "Signature",
    riskCheck: "Risk check",
    gps: "GPS location",
  }[key] || key;
}

export default function QSReviewDashboard({ jobs = initialJobs, setJobs = () => {}, selectedJobId }) {
  const [selectedId, setSelectedId] = useState(selectedJobId || initialJobs[0].id);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [jobTypeFilter, setJobTypeFilter] = useState("All");
  const [riskOnly, setRiskOnly] = useState(false);
  const [draftAdjustment, setDraftAdjustment] = useState(initialJobs[0].adjustment);
  const [draftReason, setDraftReason] = useState(initialJobs[0].adjustmentReason);
  const [draftNotes, setDraftNotes] = useState(initialJobs[0].qsNotes);

  const selectedJob = jobs.find((job) => job.id === selectedId) || jobs[0];
  const selectedTotals = calculateJob(selectedJob);
  const selectedWarnings = getWarnings(selectedJob);

  // When the Job List asks QS to review a specific job, select it here.
  useEffect(() => {
    if (selectedJobId) {
      setSelectedId(selectedJobId);
    }
  }, [selectedJobId]);

  // Keep the selected job and QS draft fields aligned when the parent shared job list changes.
  useEffect(() => {
    if (!selectedJob) return;

    if (selectedId !== selectedJob.id) {
      setSelectedId(selectedJob.id);
    }

    setDraftAdjustment(selectedJob.adjustment || 0);
    setDraftReason(selectedJob.adjustmentReason || "");
    setDraftNotes(selectedJob.qsNotes || "");
  }, [selectedJob?.id]);

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const text = `${job.id} ${job.type} ${job.location} ${job.operative} ${job.client} ${job.vehicle.registration}`.toLowerCase();
      const matchesSearch = text.includes(query.toLowerCase());
      const matchesStatus = statusFilter === "All" || job.status === statusFilter;
      const matchesType = jobTypeFilter === "All" || job.type === jobTypeFilter;
      const hasRisk = getWarnings(job).some((warning) => warning.level !== "OK");
      return matchesSearch && matchesStatus && matchesType && (!riskOnly || hasRisk);
    });
  }, [jobs, jobTypeFilter, query, riskOnly, statusFilter]);

  const dashboardTotals = useMemo(() => {
    const pending = jobs.filter((job) => job.status === "Pending").length;
    const approved = jobs.filter((job) => job.status === "Approved").length;
    const queried = jobs.filter((job) => job.status === "Queried").length;
    const rejected = jobs.filter((job) => job.status === "Rejected").length;
    const pendingValue = jobs
      .filter((job) => job.status === "Pending")
      .reduce((sum, job) => sum + calculateJob(job).approvedTotal, 0);
    const totalValue = jobs.reduce((sum, job) => sum + calculateJob(job).approvedTotal, 0);
    const averageCost = totalValue / jobs.length;

    return { pending, approved, queried, rejected, pendingValue, averageCost };
  }, [jobs]);

  function selectJob(job) {
    setSelectedId(job.id);
    setDraftAdjustment(job.adjustment);
    setDraftReason(job.adjustmentReason);
    setDraftNotes(job.qsNotes);
  }

  function updateSelectedJob(updater) {
    setJobs((prev) =>
      prev.map((job) => {
        if (job.id !== selectedJob.id) return job;
        const updated = typeof updater === "function" ? updater(job) : { ...job, ...updater };
        return updated;
      })
    );
  }

  function saveReview() {
    updateSelectedJob((job) => ({
      ...job,
      adjustment: Number(draftAdjustment || 0),
      adjustmentReason: draftReason,
      qsNotes: draftNotes,
      audit: [
        ...job.audit,
        {
          time: new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }),
          action: "QS saved notes and adjustment",
        },
      ],
    }));
  }

  function setDecision(nextStatus) {
    updateSelectedJob((job) => ({
      ...job,
      status: nextStatus,
      adjustment: Number(draftAdjustment || 0),
      adjustmentReason: draftReason,
      qsNotes: draftNotes,
      audit: [
        ...job.audit,
        {
          time: new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }),
          action:
            nextStatus === "Approved"
              ? "QS approved cost"
              : nextStatus === "Queried"
                ? "QS requested clarification"
                : "QS rejected cost",
        },
      ],
    }));
  }

  function exportSelectedCsv() {
    const totals = calculateJob(selectedJob);
    const rows = [
      ["Job ID", selectedJob.id],
      ["Status", selectedJob.status],
      ["Type", selectedJob.type],
      ["Client", selectedJob.client],
      ["Location", selectedJob.location],
      ["Operative", selectedJob.operative],
      ["Labour", totals.labour.toFixed(2)],
      ["Vehicle time", totals.vehicleTime.toFixed(2)],
      ["Mileage", totals.mileage.toFixed(2)],
      ["Tools", totals.tools.toFixed(2)],
      ["Materials", totals.materials.toFixed(2)],
      ["Subtotal", totals.subtotal.toFixed(2)],
      ["Contingency", totals.contingency.toFixed(2)],
      ["QS adjustment", Number(draftAdjustment || 0).toFixed(2)],
      ["Approved total", (totals.subtotal + totals.contingency + Number(draftAdjustment || 0)).toFixed(2)],
      ["QS notes", draftNotes],
    ];

    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${selectedJob.id}-qs-cost-review.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="min-h-screen bg-slate-100 p-4 text-slate-900 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-[1500px] space-y-6">
        <header className="relative overflow-hidden rounded-[2rem] bg-slate-950 p-6 text-white shadow-xl sm:p-8">
          <div className="absolute right-[-120px] top-[-140px] h-80 w-80 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute bottom-[-140px] left-[25%] h-80 w-80 rounded-full bg-white/5 blur-3xl" />
          <div className="relative z-10 flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm text-slate-200 ring-1 ring-white/10">
                <ShieldCheck className="h-4 w-4" />
                Backpack · QS Review Dashboard
              </div>
              <h1 className="text-3xl font-black tracking-tight sm:text-5xl">Review submitted job costs</h1>
              <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300 sm:text-base">
                Designed for quantity surveyors to verify job information, evidence, mileage, tool usage,
                cost formulas, warnings, adjustments and approval decisions in one place.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 xl:min-w-[640px] xl:grid-cols-4">
              <HeroMetric label="Pending review" value={dashboardTotals.pending} icon={<Clock />} />
              <HeroMetric label="Approved" value={dashboardTotals.approved} icon={<CheckCircle2 />} />
              <HeroMetric label="Queried" value={dashboardTotals.queried} icon={<MessageSquare />} />
              <HeroMetric label="Pending value" value={money(dashboardTotals.pendingValue)} icon={<PoundSterling />} />
            </div>
          </div>
        </header>

        <section className="grid gap-6 xl:grid-cols-[500px_1fr]">
          <aside className="space-y-6">
            <section className="rounded-[2rem] bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <div className="mb-4 flex items-center justify-between gap-3">
                <SectionTitle icon={<Filter />} title="Review queue" subtitle={`${filteredJobs.length} jobs shown`} />
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-black text-slate-600">
                  Avg {money(dashboardTotals.averageCost)}
                </span>
              </div>

              <div className="space-y-3">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <input
                    className={inputClass + " pl-9"}
                    placeholder="Search job ID, location, operative, vehicle..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Status">
                    <select className={inputClass} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                      <option>All</option>
                      <option>Pending</option>
                      <option>Approved</option>
                      <option>Queried</option>
                      <option>Rejected</option>
                    </select>
                  </Field>
                  <Field label="Job type">
                    <select className={inputClass} value={jobTypeFilter} onChange={(e) => setJobTypeFilter(e.target.value)}>
                      <option>All</option>
                      {[...new Set(jobs.map((job) => job.type))].map((type) => (
                        <option key={type}>{type}</option>
                      ))}
                    </select>
                  </Field>
                </div>

                <label className="flex cursor-pointer items-center justify-between rounded-2xl bg-slate-50 px-4 py-3 text-sm font-bold text-slate-700 ring-1 ring-slate-200">
                  <span className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-amber-600" />
                    Show flagged jobs only
                  </span>
                  <input
                    type="checkbox"
                    checked={riskOnly}
                    onChange={(e) => setRiskOnly(e.target.checked)}
                    className="h-4 w-4 accent-slate-900"
                  />
                </label>
              </div>
            </section>

            <section className="space-y-3">
              {filteredJobs.map((job) => {
                const totals = calculateJob(job);
                const warnings = getWarnings(job);
                const hasRisk = warnings.some((warning) => warning.level !== "OK");
                const isSelected = job.id === selectedJob.id;

                return (
                  <button
                    key={job.id}
                    onClick={() => selectJob(job)}
                    className={`w-full rounded-[1.5rem] bg-white p-4 text-left shadow-sm ring-1 transition hover:-translate-y-0.5 hover:shadow-md ${
                      isSelected ? "ring-slate-900" : "ring-slate-200"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg font-black">{job.id}</h3>
                          <Badge className={statusStyles[job.status]}>{job.status}</Badge>
                          <Badge className={priorityStyles[job.priority]}>{job.priority}</Badge>
                        </div>
                        <p className="mt-1 text-sm font-bold text-slate-600">{job.type}</p>
                        <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                          <MapPin className="h-3.5 w-3.5" /> {job.location}
                        </p>
                      </div>
                      <ChevronRight className="mt-1 h-5 w-5 text-slate-400" />
                    </div>

                    <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
                      <MiniFact label="Operative" value={job.operative} />
                      <MiniFact label="Hours" value={`${job.siteHours}h`} />
                      <MiniFact label="Total" value={money(totals.approvedTotal)} />
                    </div>

                    {hasRisk && (
                      <div className="mt-3 flex items-start gap-2 rounded-2xl bg-amber-50 p-3 text-xs font-bold text-amber-800 ring-1 ring-amber-100">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{warnings.filter((w) => w.level !== "OK").map((w) => w.title).join(" · ")}</span>
                      </div>
                    )}
                  </button>
                );
              })}
            </section>
          </aside>

          <section className="space-y-6">
            <section className="rounded-[2rem] bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-3xl font-black tracking-tight">{selectedJob.id}</h2>
                    <Badge className={statusStyles[selectedJob.status]}>{selectedJob.status}</Badge>
                    <Badge className={priorityStyles[selectedJob.priority]}>{selectedJob.priority}</Badge>
                  </div>
                  <p className="mt-2 text-sm font-bold text-slate-600">{selectedJob.type} · {selectedJob.client}</p>
                  <p className="mt-1 flex items-center gap-1 text-sm text-slate-500">
                    <MapPin className="h-4 w-4" /> {selectedJob.location}
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-3 lg:min-w-[520px]">
                  <TopFact icon={<UserRound />} label="Operative" value={selectedJob.operative} />
                  <TopFact icon={<Clock />} label="Time on site" value={`${selectedJob.siteHours}h`} />
                  <TopFact icon={<PoundSterling />} label="Approved total" value={money(selectedTotals.approvedTotal)} />
                </div>
              </div>
            </section>

            <section className="grid gap-6 2xl:grid-cols-[1fr_420px]">
              <div className="space-y-6">
                <section className="rounded-[2rem] bg-white p-5 shadow-sm ring-1 ring-slate-200">
                  <SectionTitle icon={<PoundSterling />} title="Cost breakdown with formulas" subtitle="Every line shows the calculation used to reach the final amount." />

                  <div className="mt-5 space-y-3">
                    <FormulaRow
                      label="Labour"
                      formula={`${selectedJob.operatives} operatives × ${selectedJob.siteHours}h × ${money(selectedJob.labourRate)}/h`}
                      value={selectedTotals.labour}
                    />
                    <FormulaRow
                      label="Vehicle time"
                      formula={`${selectedJob.siteHours}h × ${money(selectedJob.vehicle.hourlyRate)}/h`}
                      value={selectedTotals.vehicleTime}
                    />
                    <FormulaRow
                      label="Mileage"
                      formula={`${selectedJob.vehicle.mileage} miles × ${money(selectedJob.vehicle.mileageRate)}/mile`}
                      value={selectedTotals.mileage}
                    />
                    <FormulaRow label="Plant/tools" formula="Sum of quantity × hours × rate for each tool" value={selectedTotals.tools} />
                    <FormulaRow label="Materials" formula="Sum of quantity × unit cost for each material" value={selectedTotals.materials} />
                    <div className="border-t border-slate-200 pt-3">
                      <FormulaRow label="Subtotal" formula="Labour + vehicle + mileage + plant/tools + materials" value={selectedTotals.subtotal} strong />
                      <FormulaRow label="Contingency" formula="5% of subtotal" value={selectedTotals.contingency} />
                      <FormulaRow label="QS adjustment" formula={selectedJob.adjustmentReason || "Adjustment entered by QS"} value={Number(draftAdjustment || 0)} />
                    </div>
                    <div className="rounded-3xl bg-slate-950 p-5 text-white">
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <p className="text-sm font-bold text-slate-400">Final approved estimate</p>
                          <p className="mt-1 text-4xl font-black tracking-tight">
                            {money(selectedTotals.subtotal + selectedTotals.contingency + Number(draftAdjustment || 0))}
                          </p>
                        </div>
                        <BarChart3 className="h-10 w-10 text-slate-400" />
                      </div>
                    </div>
                  </div>
                </section>

                <section className="rounded-[2rem] bg-white p-5 shadow-sm ring-1 ring-slate-200">
                  <SectionTitle icon={<Truck />} title="Vehicle and mileage review" subtitle="Ownership, distance source and mileage are visible for audit." />
                  <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                    <InfoCard label="Vehicle type" value={selectedJob.vehicle.type} />
                    <InfoCard label="Ownership" value={selectedJob.vehicle.ownership} />
                    <InfoCard label="Registration" value={selectedJob.vehicle.registration} />
                    <InfoCard label="Distance source" value={selectedJob.vehicle.distanceSource} />
                    <InfoCard label="Mileage" value={`${selectedJob.vehicle.mileage} miles`} />
                    <InfoCard label="Route estimate" value={`${selectedJob.vehicle.routeEstimate} miles`} />
                    <InfoCard label="Hourly rate" value={`${money(selectedJob.vehicle.hourlyRate)}/h`} />
                    <InfoCard label="Mileage rate" value={`${money(selectedJob.vehicle.mileageRate)}/mile`} />
                  </div>
                </section>

                <section className="rounded-[2rem] bg-white p-5 shadow-sm ring-1 ring-slate-200">
                  <SectionTitle icon={<Wrench />} title="Plant/tools and materials" subtitle="Detailed QS view of equipment and materials used." />

                  <div className="mt-5 overflow-hidden rounded-3xl border border-slate-200">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 text-xs font-black uppercase tracking-wide text-slate-500">
                        <tr>
                          <th className="px-4 py-3">Tool/plant</th>
                          <th className="px-4 py-3">Ownership</th>
                          <th className="px-4 py-3">Qty</th>
                          <th className="px-4 py-3">Hours</th>
                          <th className="px-4 py-3">Rate</th>
                          <th className="px-4 py-3 text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {selectedJob.tools.map((tool) => (
                          <tr key={`${tool.name}-${tool.hours}`} className="bg-white">
                            <td className="px-4 py-3 font-bold">{tool.name}</td>
                            <td className="px-4 py-3 text-slate-600">{tool.ownership}</td>
                            <td className="px-4 py-3">{tool.qty}</td>
                            <td className="px-4 py-3">{tool.hours}</td>
                            <td className="px-4 py-3">{money(tool.rate)}/h</td>
                            <td className="px-4 py-3 text-right font-black">{money(tool.qty * tool.hours * tool.rate)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="mt-4 overflow-hidden rounded-3xl border border-slate-200">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 text-xs font-black uppercase tracking-wide text-slate-500">
                        <tr>
                          <th className="px-4 py-3">Material</th>
                          <th className="px-4 py-3">Qty</th>
                          <th className="px-4 py-3">Unit cost</th>
                          <th className="px-4 py-3 text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {selectedJob.materials.length ? (
                          selectedJob.materials.map((item) => (
                            <tr key={item.name} className="bg-white">
                              <td className="px-4 py-3 font-bold">{item.name}</td>
                              <td className="px-4 py-3">{item.qty}</td>
                              <td className="px-4 py-3">{money(item.unitCost)}</td>
                              <td className="px-4 py-3 text-right font-black">{money(item.qty * item.unitCost)}</td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td className="px-4 py-4 text-slate-500" colSpan={4}>No materials used.</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>
              </div>

              <aside className="space-y-6">
                <section className="rounded-[2rem] bg-white p-5 shadow-sm ring-1 ring-slate-200">
                  <SectionTitle icon={<AlertTriangle />} title="Warnings and validation" subtitle="Automatic checks help QS focus attention." />
                  <div className="mt-4 space-y-3">
                    {selectedWarnings.map((warning) => (
                      <div
                        key={warning.title}
                        className={`rounded-3xl p-4 ring-1 ${
                          warning.level === "OK"
                            ? "bg-emerald-50 text-emerald-700 ring-emerald-100"
                            : warning.level === "High"
                              ? "bg-rose-50 text-rose-700 ring-rose-100"
                              : "bg-amber-50 text-amber-800 ring-amber-100"
                        }`}
                      >
                        <p className="flex items-center gap-2 font-black">
                          {warning.level === "OK" ? <CheckCircle2 className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
                          {warning.title}
                        </p>
                        <p className="mt-1 text-sm opacity-80">{warning.detail}</p>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="rounded-[2rem] bg-white p-5 shadow-sm ring-1 ring-slate-200">
                  <SectionTitle icon={<Camera />} title="Evidence" subtitle="Proof attached by operative." />
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <EvidenceCard icon={<Camera />} label="Before photo" done={selectedJob.evidence.beforePhoto} />
                    <EvidenceCard icon={<Camera />} label="After photo" done={selectedJob.evidence.afterPhoto} />
                    <EvidenceCard icon={<Signature />} label="Signature" done={selectedJob.evidence.signature} />
                    <EvidenceCard icon={<ClipboardCheck />} label="Risk check" done={selectedJob.evidence.riskCheck} />
                    <EvidenceCard icon={<MapPin />} label="GPS location" done={selectedJob.evidence.gps} />
                  </div>
                </section>

                <section className="rounded-[2rem] bg-white p-5 shadow-sm ring-1 ring-slate-200">
                  <SectionTitle icon={<SlidersHorizontal />} title="QS adjustment and notes" subtitle="Controlled changes with reason for audit." />
                  <div className="mt-4 space-y-4">
                    <Field label="Adjustment amount">
                      <input
                        className={inputClass}
                        type="number"
                        step="0.01"
                        value={draftAdjustment}
                        onChange={(e) => setDraftAdjustment(e.target.value)}
                      />
                    </Field>
                    <Field label="Adjustment reason">
                      <input
                        className={inputClass}
                        value={draftReason}
                        onChange={(e) => setDraftReason(e.target.value)}
                        placeholder="Required if adjustment is made"
                      />
                    </Field>
                    <Field label="QS notes">
                      <textarea
                        className={inputClass + " min-h-28 resize-y"}
                        value={draftNotes}
                        onChange={(e) => setDraftNotes(e.target.value)}
                        placeholder="Add QS review comments..."
                      />
                    </Field>
                    <button
                      onClick={saveReview}
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black text-slate-700 hover:bg-slate-50"
                    >
                      Save QS notes
                    </button>
                  </div>
                </section>

                <section className="rounded-[2rem] bg-white p-5 shadow-sm ring-1 ring-slate-200">
                  <SectionTitle icon={<FileText />} title="Decision actions" subtitle="Update job workflow status." />
                  <div className="mt-4 grid gap-3">
                    <button
                      onClick={() => setDecision("Approved")}
                      className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-black text-white hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="h-4 w-4" /> Approve cost
                    </button>
                    <button
                      onClick={() => setDecision("Queried")}
                      className="flex items-center justify-center gap-2 rounded-2xl bg-blue-600 px-4 py-3 text-sm font-black text-white hover:bg-blue-700"
                    >
                      <MessageSquare className="h-4 w-4" /> Request clarification
                    </button>
                    <button
                      onClick={() => setDecision("Rejected")}
                      className="flex items-center justify-center gap-2 rounded-2xl bg-rose-600 px-4 py-3 text-sm font-black text-white hover:bg-rose-700"
                    >
                      <XCircle className="h-4 w-4" /> Reject cost
                    </button>
                    <button
                      onClick={exportSelectedCsv}
                      className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black text-slate-700 hover:bg-slate-50"
                    >
                      <Download className="h-4 w-4" /> Export cost sheet CSV
                    </button>
                  </div>
                </section>

                <section className="rounded-[2rem] bg-white p-5 shadow-sm ring-1 ring-slate-200">
                  <SectionTitle icon={<Clock />} title="Audit trail" subtitle="Who did what and when." />
                  <div className="mt-4 space-y-3">
                    {selectedJob.audit.map((item, index) => (
                      <div key={`${item.time}-${index}`} className="flex gap-3 rounded-2xl bg-slate-50 p-3 ring-1 ring-slate-200">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white text-xs font-black ring-1 ring-slate-200">
                          {item.time}
                        </div>
                        <p className="pt-2 text-sm font-bold text-slate-700">{item.action}</p>
                      </div>
                    ))}
                  </div>
                </section>
              </aside>
            </section>
          </section>
        </section>
      </div>
    </main>
  );
}

const inputClass =
  "w-full rounded-2xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200";

function SectionTitle({ icon, title, subtitle }) {
  return (
    <div className="flex items-center gap-3">
      <div className="rounded-2xl bg-slate-100 p-3 text-slate-700 [&_svg]:h-5 [&_svg]:w-5">{icon}</div>
      <div>
        <h2 className="text-xl font-black">{title}</h2>
        <p className="text-sm text-slate-500">{subtitle}</p>
      </div>
    </div>
  );
}

function HeroMetric({ icon, label, value }) {
  return (
    <div className="rounded-3xl bg-white/10 p-4 ring-1 ring-white/10 backdrop-blur">
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-slate-100 [&_svg]:h-5 [&_svg]:w-5">
        {icon}
      </div>

      <p className="text-xs font-black uppercase tracking-wide text-slate-400">
        {label}
      </p>

      <p className="mt-1 text-xl font-black leading-tight text-white sm:text-2xl">
        {value}
      </p>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-black uppercase tracking-wide text-slate-500">{label}</span>
      {children}
    </label>
  );
}

function Badge({ children, className }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-black ring-1 ${className}`}>
      {children}
    </span>
  );
}

function MiniFact({ label, value }) {
  return (
    <div className="rounded-2xl bg-slate-50 p-3 ring-1 ring-slate-200">
      <p className="text-[10px] font-black uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-1 truncate font-black text-slate-900">{value}</p>
    </div>
  );
}

function TopFact({ icon, label, value }) {
  return (
    <div className="rounded-3xl bg-slate-50 p-4 ring-1 ring-slate-200">
      <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-2xl bg-white text-slate-600 ring-1 ring-slate-200 [&_svg]:h-4 [&_svg]:w-4">
        {icon}
      </div>
      <p className="text-xs font-black uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-1 truncate text-sm font-black text-slate-900">{value}</p>
    </div>
  );
}

function FormulaRow({ label, formula, value, strong = false }) {
  return (
    <div className="flex flex-col gap-2 rounded-3xl bg-slate-50 p-4 ring-1 ring-slate-200 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className={`text-sm ${strong ? "font-black" : "font-bold"} text-slate-900`}>{label}</p>
        <p className="mt-1 text-xs leading-5 text-slate-500">{formula}</p>
      </div>
      <p className={`text-right text-lg ${strong ? "font-black" : "font-bold"} text-slate-950`}>{money(value)}</p>
    </div>
  );
}

function InfoCard({ label, value }) {
  return (
    <div className="rounded-3xl bg-slate-50 p-4 ring-1 ring-slate-200">
      <p className="text-xs font-black uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-1 font-black text-slate-900">{value}</p>
    </div>
  );
}

function EvidenceCard({ icon, label, done }) {
  return (
    <div className={`rounded-3xl p-4 ring-1 ${done ? "bg-emerald-50 ring-emerald-100" : "bg-rose-50 ring-rose-100"}`}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className={`rounded-2xl p-2 ${done ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"} [&_svg]:h-4 [&_svg]:w-4`}>
            {icon}
          </div>
          <p className={`text-sm font-black ${done ? "text-emerald-800" : "text-rose-800"}`}>{label}</p>
        </div>
        {done ? <CheckCircle2 className="h-5 w-5 text-emerald-600" /> : <XCircle className="h-5 w-5 text-rose-600" />}
      </div>
      <p className={`mt-2 text-xs font-bold ${done ? "text-emerald-700" : "text-rose-700"}`}>
        {done ? "Uploaded" : "Missing"}
      </p>
    </div>
  );
}