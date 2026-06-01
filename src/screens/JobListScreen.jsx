import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileSpreadsheet,
  Filter,
  Gauge,
  ListChecks,
  LogOut,
  MapPin,
  MessageSquare,
  Plus,
  PoundSterling,
  Search,
  ShieldCheck,
  Sparkles,
  Truck,
  UserRound,
  Wrench,
  XCircle,
} from "lucide-react";

const demoJobs = [
  {
    id: "ST-10245",
    type: "Streetlight repair",
    client: "Suffolk Highways",
    location: "Ipswich Road, Suffolk",
    operative: "Palak Patel",
    submittedAt: "27 May 2026, 14:05",
    status: "Draft",
    priority: "Normal",
    siteHours: 4.5,
    operatives: 2,
    labourRate: 38,
    vehicle: { type: "Service van", ownership: "Hired/leased", registration: "MC24 VAN", mileage: 22, mileageRate: 0.45, hourlyRate: 18 },
    tools: [
      { name: "MEWP / Cherry Picker", ownership: "Company-owned", qty: 1, hours: 2, rate: 42 },
      { name: "Cable locator", ownership: "Company-owned", qty: 1, hours: 1, rate: 12 },
    ],
    materials: [
      { name: "LED lantern unit", qty: 1, unitCost: 145 },
      { name: "Fixings pack", qty: 1, unitCost: 8.5 },
    ],
    evidence: { beforePhoto: true, afterPhoto: true, signature: true, riskCheck: true, gps: true },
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
    siteHours: 4.5,
    operatives: 3,
    labourRate: 52,
    vehicle: { type: "MEWP vehicle", ownership: "Company-owned", registration: "MC21 MEW", mileage: 48, mileageRate: 0.3, hourlyRate: 25 },
    tools: [
      { name: "MEWP / Cherry Picker", ownership: "Company-owned", qty: 1, hours: 4, rate: 42 },
      { name: "Generator", ownership: "Company-owned", qty: 1, hours: 3.5, rate: 28 },
    ],
    materials: [
      { name: "Warning signage", qty: 3, unitCost: 18 },
      { name: "Wiring kit", qty: 2, unitCost: 22 },
    ],
    evidence: { beforePhoto: true, afterPhoto: false, signature: false, riskCheck: true, gps: true },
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
    siteHours: 1.5,
    operatives: 1,
    labourRate: 38,
    vehicle: { type: "Supervisor car", ownership: "Employee-owned", registration: "RK22 CAR", mileage: 18, mileageRate: 0.55, hourlyRate: 0 },
    tools: [{ name: "Cable locator", ownership: "Company-owned", qty: 1, hours: 0.75, rate: 12 }],
    materials: [],
    evidence: { beforePhoto: true, afterPhoto: true, signature: true, riskCheck: true, gps: true },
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
    siteHours: 7.5,
    operatives: 4,
    labourRate: 38,
    vehicle: { type: "Truck", ownership: "Hired/leased", registration: "HW25 TRK", mileage: 64, mileageRate: 0.55, hourlyRate: 36 },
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
  },
];

const statusStyles = {
  Draft: "bg-slate-100 text-slate-700 ring-slate-200",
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

function money(value) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(Number.isFinite(Number(value)) ? Number(value) : 0);
}

function n(value) {
  return Number.isFinite(Number(value)) ? Number(value) : 0;
}

function calculateJob(job) {
  const labour = n(job.operatives) * n(job.siteHours) * n(job.labourRate);
  const vehicleTime = n(job.siteHours) * n(job.vehicle?.hourlyRate);
  const mileage = n(job.vehicle?.mileage) * n(job.vehicle?.mileageRate);
  const tools = (job.tools || []).reduce((sum, tool) => sum + n(tool.qty) * n(tool.hours) * n(tool.rate), 0);
  const materials = (job.materials || []).reduce((sum, material) => sum + n(material.qty) * n(material.unitCost), 0);
  const subtotal = labour + vehicleTime + mileage + tools + materials;
  const contingency = subtotal * 0.05;
  const adjustment = n(job.adjustment);
  return { labour, vehicleTime, mileage, tools, materials, subtotal, contingency, total: subtotal + contingency + adjustment };
}

function evidenceComplete(job) {
  const evidence = job.evidence || {};
  return ["beforePhoto", "afterPhoto", "signature", "riskCheck", "gps"].every((key) => Boolean(evidence[key]));
}

function getBestAction(job, role) {
  if (role === "QS") {
    if (job.status === "Pending" || job.status === "Queried") return "Review job";
    return "View review";
  }

  if (role === "Manager") return "View report";

  if (job.status === "Queried") return "Update response";
  if (job.status === "Draft") return "Continue capture";
  if (job.status === "Pending") return "View submission";
  return "View job";
}

export default function JobListScreen({
  jobs = [],
  currentUser,
  onOpenJob,
  onReviewJob,
  onOpenReports,
  onCreateJob,
  onLogout,
}) {
  const sourceJobs = jobs.length ? jobs : demoJobs;
  const role = currentUser?.role || "Operative";

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [jobType, setJobType] = useState("All");
  const [priority, setPriority] = useState("All");
  const [mineOnly, setMineOnly] = useState(role === "Operative");
  const [selectedId, setSelectedId] = useState(sourceJobs[0]?.id || "");

  const enrichedJobs = useMemo(
    () =>
      sourceJobs.map((job) => ({
        ...job,
        totals: calculateJob(job),
        evidenceComplete: evidenceComplete(job),
      })),
    [sourceJobs]
  );

  const jobTypes = useMemo(() => ["All", ...new Set(enrichedJobs.map((job) => job.type).filter(Boolean))], [enrichedJobs]);
  const selectedJob = enrichedJobs.find((job) => job.id === selectedId) || enrichedJobs[0];

  const filteredJobs = useMemo(() => {
    return enrichedJobs.filter((job) => {
      const searchText = `${job.id} ${job.type} ${job.location} ${job.client} ${job.operative} ${job.status}`.toLowerCase();
      const roleScope =
        !mineOnly ||
        role !== "Operative" ||
        !currentUser?.name ||
        job.operative === currentUser.name ||
        job.status === "Draft";

      return (
        searchText.includes(search.toLowerCase()) &&
        (status === "All" || job.status === status) &&
        (jobType === "All" || job.type === jobType) &&
        (priority === "All" || job.priority === priority) &&
        roleScope
      );
    });
  }, [currentUser?.name, enrichedJobs, jobType, mineOnly, priority, role, search, status]);

  const metrics = useMemo(() => {
    const visibleValue = filteredJobs.reduce((sum, job) => sum + job.totals.total, 0);
    return {
      total: filteredJobs.length,
      drafts: filteredJobs.filter((job) => job.status === "Draft").length,
      pending: filteredJobs.filter((job) => job.status === "Pending").length,
      approved: filteredJobs.filter((job) => job.status === "Approved").length,
      value: visibleValue,
      flagged: filteredJobs.filter((job) => !job.evidenceComplete || job.status === "Queried").length,
    };
  }, [filteredJobs]);

  function handlePrimaryAction(job) {
    if (role === "QS") {
      onReviewJob?.(job.id);
      return;
    }

    if (role === "Manager") {
      onOpenReports?.();
      return;
    }

    onOpenJob?.(job.id);
  }

  return (
    <main className="min-h-screen bg-slate-100 p-4 text-slate-900 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-[1500px] space-y-6">
        <header className="relative overflow-hidden rounded-[2rem] bg-slate-950 p-6 text-white shadow-xl sm:p-8">
          <div className="absolute right-[-120px] top-[-140px] h-80 w-80 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute bottom-[-160px] left-[20%] h-80 w-80 rounded-full bg-white/5 blur-3xl" />

          <div className="relative z-10 flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm text-slate-200 ring-1 ring-white/10">
                <ListChecks className="h-4 w-4" />
                Backpack · Job list hub
              </div>
              <h1 className="text-3xl font-black tracking-tight sm:text-5xl">Assigned jobs and workflow queue</h1>
              <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300 sm:text-base">
                A central hub for opening operative jobs, reviewing submitted work, and jumping into reports based on the logged-in user role.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 xl:min-w-[650px] xl:grid-cols-4">
              <HeroMetric icon={<ClipboardList />} label="Jobs shown" value={metrics.total} />
              <HeroMetric icon={<Clock />} label="Pending QS" value={metrics.pending} />
              <HeroMetric icon={<CheckCircle2 />} label="Approved" value={metrics.approved} />
              <HeroMetric icon={<PoundSterling />} label="Visible value" value={money(metrics.value)} />
            </div>
          </div>
        </header>

        <section className="grid gap-6 xl:grid-cols-[420px_1fr]">
          <aside className="space-y-6">
            <section className="rounded-[2rem] bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-950 text-sm font-black text-white">
                  {currentUser?.initials || "PP"}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-lg font-black">{currentUser?.name || "Palak Patel"}</p>
                  <p className="text-sm text-slate-500">
                    {role} · {currentUser?.team || "Street Lighting"}
                  </p>
                </div>
                <button
                  onClick={onLogout}
                  className="rounded-2xl border border-slate-200 bg-white p-3 text-slate-500 hover:bg-slate-50 hover:text-rose-600"
                  title="Log out"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <MiniMetric icon={<Gauge />} label="Drafts" value={metrics.drafts} />
                <MiniMetric icon={<AlertTriangle />} label="Attention" value={metrics.flagged} />
              </div>
            </section>

            <section className="rounded-[2rem] bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <SectionTitle icon={<Filter />} title="Filters" subtitle="Find the right job quickly." />

              <div className="mt-5 space-y-4">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <input
                    className={inputClass + " pl-9"}
                    placeholder="Search ID, location, client, operative..."
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                  />
                </div>

                <Field label="Status">
                  <select className={inputClass} value={status} onChange={(event) => setStatus(event.target.value)}>
                    {["All", "Draft", "Pending", "Approved", "Queried", "Rejected"].map((value) => (
                      <option key={value}>{value}</option>
                    ))}
                  </select>
                </Field>

                <Field label="Job type">
                  <select className={inputClass} value={jobType} onChange={(event) => setJobType(event.target.value)}>
                    {jobTypes.map((value) => (
                      <option key={value}>{value}</option>
                    ))}
                  </select>
                </Field>

                <Field label="Priority">
                  <select className={inputClass} value={priority} onChange={(event) => setPriority(event.target.value)}>
                    {["All", "Normal", "High", "Urgent"].map((value) => (
                      <option key={value}>{value}</option>
                    ))}
                  </select>
                </Field>

                {role === "Operative" && (
                  <label className="flex cursor-pointer items-center justify-between rounded-2xl bg-slate-50 px-4 py-3 text-sm font-bold text-slate-700 ring-1 ring-slate-200">
                    <span className="flex items-center gap-2">
                      <UserRound className="h-4 w-4" />
                      My assigned jobs only
                    </span>
                    <input
                      type="checkbox"
                      checked={mineOnly}
                      onChange={(event) => setMineOnly(event.target.checked)}
                      className="h-4 w-4 accent-slate-900"
                    />
                  </label>
                )}

                <div className="grid gap-3">
                  <button
                    onClick={onCreateJob}
                    className="flex items-center justify-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-sm font-black text-white hover:bg-slate-800"
                  >
                    <Plus className="h-4 w-4" />
                    New job capture
                  </button>
                  <button
                    onClick={onOpenReports}
                    className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black text-slate-700 hover:bg-slate-50"
                  >
                    <FileSpreadsheet className="h-4 w-4" />
                    Open reports/export
                  </button>
                </div>
              </div>
            </section>
          </aside>

          <section className="grid gap-6 2xl:grid-cols-[1fr_420px]">
            <div className="space-y-3">
              {filteredJobs.length ? (
                filteredJobs.map((job) => {
                  const isSelected = selectedJob?.id === job.id;
                  return (
                    <button
                      key={job.id}
                      onClick={() => setSelectedId(job.id)}
                      className={`w-full rounded-[1.5rem] bg-white p-4 text-left shadow-sm ring-1 transition hover:-translate-y-0.5 hover:shadow-md ${
                        isSelected ? "ring-slate-900" : "ring-slate-200"
                      }`}
                    >
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="text-xl font-black">{job.id}</h2>
                            <Badge className={statusStyles[job.status] || statusStyles.Draft}>{job.status}</Badge>
                            <Badge className={priorityStyles[job.priority] || priorityStyles.Normal}>{job.priority}</Badge>
                            {!job.evidenceComplete && (
                              <Badge className="bg-amber-50 text-amber-700 ring-amber-200">Evidence check</Badge>
                            )}
                          </div>
                          <p className="mt-1 font-bold text-slate-700">{job.type} · {job.client}</p>
                          <p className="mt-1 flex items-center gap-1 text-sm text-slate-500">
                            <MapPin className="h-4 w-4" />
                            {job.location}
                          </p>
                        </div>

                        <div className="grid gap-2 sm:grid-cols-4 lg:min-w-[520px]">
                          <SmallFact label="Operative" value={job.operative} />
                          <SmallFact label="Hours" value={`${job.siteHours || 0}h`} />
                          <SmallFact label="Vehicle" value={job.vehicle?.type || "N/A"} />
                          <SmallFact label="Total" value={money(job.totals.total)} />
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap gap-2 text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1 rounded-full bg-slate-50 px-3 py-1 font-bold ring-1 ring-slate-200">
                            <CalendarDays className="h-3.5 w-3.5" />
                            {job.submittedAt || "Not submitted yet"}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-slate-50 px-3 py-1 font-bold ring-1 ring-slate-200">
                            <Truck className="h-3.5 w-3.5" />
                            {job.vehicle?.registration || "No vehicle"}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-slate-50 px-3 py-1 font-bold ring-1 ring-slate-200">
                            <Wrench className="h-3.5 w-3.5" />
                            {(job.tools || []).length} tools
                          </span>
                        </div>

                        <button
                          onClick={(event) => {
                            event.stopPropagation();
                            handlePrimaryAction(job);
                          }}
                          className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-4 py-2.5 text-sm font-black text-white hover:bg-slate-800"
                        >
                          {getBestAction(job, role)}
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    </button>
                  );
                })
              ) : (
                <div className="rounded-[2rem] bg-white p-10 text-center shadow-sm ring-1 ring-slate-200">
                  <XCircle className="mx-auto h-10 w-10 text-slate-400" />
                  <h2 className="mt-4 text-xl font-black">No jobs found</h2>
                  <p className="mt-2 text-sm text-slate-500">Try changing your filters or create a new job capture.</p>
                </div>
              )}
            </div>

            <aside className="space-y-6">
              {selectedJob && (
                <>
                  <section className="rounded-[2rem] bg-white p-5 shadow-sm ring-1 ring-slate-200">
                    <SectionTitle icon={<Sparkles />} title="Selected job" subtitle="Quick operational overview." />

                    <div className="mt-5 rounded-3xl bg-slate-950 p-5 text-white">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-sm text-slate-400">Job ID</p>
                          <h2 className="mt-1 text-3xl font-black">{selectedJob.id}</h2>
                          <p className="mt-1 text-sm text-slate-300">{selectedJob.type}</p>
                        </div>
                        <Badge className={statusStyles[selectedJob.status] || statusStyles.Draft}>{selectedJob.status}</Badge>
                      </div>
                      <p className="mt-5 text-sm text-slate-400">Estimated total</p>
                      <p className="mt-1 text-4xl font-black tracking-tight">{money(selectedJob.totals.total)}</p>
                    </div>

                    <div className="mt-4 space-y-3 text-sm">
                      <DetailRow label="Client" value={selectedJob.client} />
                      <DetailRow label="Location" value={selectedJob.location} />
                      <DetailRow label="Operative" value={selectedJob.operative} />
                      <DetailRow label="Vehicle" value={`${selectedJob.vehicle?.type || "N/A"} · ${selectedJob.vehicle?.registration || "N/A"}`} />
                      <DetailRow label="Evidence" value={selectedJob.evidenceComplete ? "Complete" : "Needs check"} />
                    </div>

                    <button
                      onClick={() => handlePrimaryAction(selectedJob)}
                      className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-sm font-black text-white hover:bg-slate-800"
                    >
                      {getBestAction(selectedJob, role)}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </section>

                  <section className="rounded-[2rem] bg-white p-5 shadow-sm ring-1 ring-slate-200">
                    <SectionTitle icon={<ShieldCheck />} title="Role-based workflow" subtitle="Shows what the current user should do next." />
                    <div className="mt-4 space-y-3">
                      <WorkflowItem
                        active={role === "Operative"}
                        icon={<ClipboardList />}
                        title="Operative"
                        text="Open assigned jobs, capture cost details and submit for QS review."
                      />
                      <WorkflowItem
                        active={role === "QS"}
                        icon={<MessageSquare />}
                        title="QS"
                        text="Review submitted costs, check evidence and approve or query."
                      />
                      <WorkflowItem
                        active={role === "Manager"}
                        icon={<FileSpreadsheet />}
                        title="Manager"
                        text="View reports, export CSV files and monitor cost trends."
                      />
                    </div>
                  </section>
                </>
              )}
            </aside>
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
      <p className="text-xs font-black uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-1 text-xl font-black leading-tight text-white sm:text-2xl">{value}</p>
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
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-black ring-1 ${className}`}>{children}</span>;
}

function MiniMetric({ icon, label, value }) {
  return (
    <div className="rounded-3xl bg-slate-50 p-4 ring-1 ring-slate-200">
      <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-2xl bg-white text-slate-600 ring-1 ring-slate-200 [&_svg]:h-4 [&_svg]:w-4">
        {icon}
      </div>
      <p className="text-xs font-black uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-1 text-2xl font-black text-slate-900">{value}</p>
    </div>
  );
}

function SmallFact({ label, value }) {
  return (
    <div className="rounded-2xl bg-slate-50 p-3 ring-1 ring-slate-200">
      <p className="text-[10px] font-black uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-1 truncate text-xs font-black text-slate-900">{value}</p>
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

function WorkflowItem({ active, icon, title, text }) {
  return (
    <div className={`rounded-3xl p-4 ring-1 ${active ? "bg-slate-950 text-white ring-slate-950" : "bg-slate-50 text-slate-700 ring-slate-200"}`}>
      <div className="flex items-start gap-3">
        <div className={`rounded-2xl p-2 [&_svg]:h-4 [&_svg]:w-4 ${active ? "bg-white/10 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"}`}>
          {icon}
        </div>
        <div>
          <p className="font-black">{title}</p>
          <p className={`mt-1 text-sm leading-6 ${active ? "text-slate-300" : "text-slate-500"}`}>{text}</p>
        </div>
      </div>
    </div>
  );
}
