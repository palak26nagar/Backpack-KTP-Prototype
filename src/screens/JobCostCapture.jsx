import React, { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Calculator,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Gauge,
  Info,
  MapPin,
  Plus,
  RotateCcw,
  Save,
  Signature,
  Sparkles,
  Trash2,
  Truck,
  UserRound,
  Wrench,
} from "lucide-react";

const vehicleRates = {
  "Service van": {
    "Company-owned": { hourly: 10, mileage: 0.25, note: "Internal fleet rate: fuel, maintenance and depreciation" },
    "Hired/leased": { hourly: 18, mileage: 0.45, note: "Hire charge plus mileage allowance" },
    "Employee-owned": { hourly: 0, mileage: 0.55, note: "Mileage reimbursement only" },
  },
  "MEWP vehicle": {
    "Company-owned": { hourly: 25, mileage: 0.3, note: "Internal plant vehicle recovery rate" },
    "Hired/leased": { hourly: 42, mileage: 0.5, note: "External hire vehicle rate" },
    "Employee-owned": { hourly: 0, mileage: 0.55, note: "Not normally applicable; shown for prototype flexibility" },
  },
  Truck: {
    "Company-owned": { hourly: 22, mileage: 0.35, note: "Internal heavy vehicle recovery rate" },
    "Hired/leased": { hourly: 36, mileage: 0.55, note: "Hire charge plus mileage" },
    "Employee-owned": { hourly: 0, mileage: 0.55, note: "Mileage reimbursement only" },
  },
  "Supervisor car": {
    "Company-owned": { hourly: 8, mileage: 0.2, note: "Company car internal running cost" },
    "Hired/leased": { hourly: 15, mileage: 0.4, note: "Lease/hire estimate" },
    "Employee-owned": { hourly: 0, mileage: 0.55, note: "Mileage reimbursement only" },
  },
};

const toolCatalogue = {
  "MEWP / Cherry Picker": {
    company: 42,
    rented: 60,
    defaultHours: 2,
    note: "Company-owned rate can represent depreciation, maintenance and servicing; rented rate represents hire cost.",
  },
  "Cable locator": {
    company: 12,
    rented: 20,
    defaultHours: 1,
    note: "Usually charged only for actual hours used on the job.",
  },
  "Signal testing kit": {
    company: 15,
    rented: 24,
    defaultHours: 2,
    note: "Specialist diagnostic tool cost line.",
  },
  Generator: {
    company: 28,
    rented: 45,
    defaultHours: 3,
    note: "Useful for emergency or temporary lighting jobs.",
  },
  "Torque wrench": {
    company: 8,
    rented: 14,
    defaultHours: 1,
    note: "Small tool; can be set to zero if treated as general overhead.",
  },
  Other: {
    company: 10,
    rented: 15,
    defaultHours: 1,
    note: "Manual rate can be entered for unusual tools or plant.",
  },
};

const materialCatalogue = {
  "LED lantern unit": 145,
  "Fixings pack": 8.5,
  "Controller fuse": 11,
  "Column bracket": 34,
  "Wiring kit": 22,
  "Warning signage": 18,
  Other: 20,
};

const quickJobDefaults = {
  "Streetlight repair": {
    tools: [
      { toolKey: "MEWP / Cherry Picker", ownership: "Company-owned", qty: 1, hours: 2 },
      { toolKey: "Cable locator", ownership: "Company-owned", qty: 1, hours: 1 },
    ],
    materials: [
      { materialKey: "LED lantern unit", qty: 1 },
      { materialKey: "Fixings pack", qty: 1 },
    ],
  },
  "Traffic signal maintenance": {
    tools: [{ toolKey: "Signal testing kit", ownership: "Company-owned", qty: 1, hours: 3 }],
    materials: [{ materialKey: "Controller fuse", qty: 2 }],
  },
  "Emergency call-out": {
    tools: [
      { toolKey: "Generator", ownership: "Company-owned", qty: 1, hours: 4 },
      { toolKey: "Cable locator", ownership: "Company-owned", qty: 1, hours: 1 },
    ],
    materials: [{ materialKey: "Warning signage", qty: 3 }],
  },
  Inspection: {
    tools: [{ toolKey: "Cable locator", ownership: "Company-owned", qty: 1, hours: 1 }],
    materials: [],
  },
  "Planned installation": {
    tools: [
      { toolKey: "MEWP / Cherry Picker", ownership: "Company-owned", qty: 1, hours: 6 },
      { toolKey: "Torque wrench", ownership: "Company-owned", qty: 1, hours: 2 },
    ],
    materials: [
      { materialKey: "LED lantern unit", qty: 2 },
      { materialKey: "Column bracket", qty: 2 },
      { materialKey: "Wiring kit", qty: 2 },
    ],
  },
};

function money(value) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(Number.isFinite(value) ? value : 0);
}

function hoursBetween(start, end) {
  if (!start || !end) return 0;
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  const startMins = sh * 60 + sm;
  const endMins = eh * 60 + em;
  return Math.max(0, (endMins - startMins) / 60);
}

function toolRate(toolKey, ownership) {
  const tool = toolCatalogue[toolKey] || toolCatalogue.Other;
  return ownership === "Rented" ? tool.rented : tool.company;
}

function createTool(tool, id = Date.now()) {
  return {
    id,
    toolKey: tool.toolKey,
    ownership: tool.ownership,
    qty: tool.qty,
    hours: tool.hours,
    rate: toolRate(tool.toolKey, tool.ownership),
    note: toolCatalogue[tool.toolKey]?.note || toolCatalogue.Other.note,
  };
}

function createMaterial(material, id = Date.now()) {
  return {
    id,
    materialKey: material.materialKey,
    qty: material.qty,
    unitCost: materialCatalogue[material.materialKey] ?? materialCatalogue.Other,
  };
}

const initialTools = quickJobDefaults["Streetlight repair"].tools.map((tool, index) =>
  createTool(tool, index + 1)
);
const initialMaterials = quickJobDefaults["Streetlight repair"].materials.map((item, index) =>
  createMaterial(item, index + 1)
);

export default function BackpackJobCostPrototype({ onSubmitForQS, selectedJob }) {
  const [form, setForm] = useState({
    jobId: "ST-10245",
    jobType: "Streetlight repair",
    location: "Ipswich Road, Suffolk",
    client: "Suffolk Highways",
    operativeLead: "Palak Patel",
    operatives: 2,
    labourRate: 38,
    labourRateType: "Standard day rate",
    arrival: "09:00",
    departure: "13:30",
    vehicleType: "Service van",
    vehicleOwnership: "Hired/leased",
    vehicleRegistration: "MC24 VAN",
    distanceSource: "Manual entry",
    manualMileage: 22,
    routeMileage: 21.4,
    gpsMileage: 22.1,
    odometerStart: 18420,
    odometerEnd: 18442,
    vehicleRate: vehicleRates["Service van"]["Hired/leased"].hourly,
    mileageRate: vehicleRates["Service van"]["Hired/leased"].mileage,
    qsStatus: "Ready for QS review",
    notes:
      "Lantern replaced and tested. Site left safe. Photos uploaded for QS evidence.",
  });

  const [tools, setTools] = useState(initialTools);
  const [materials, setMaterials] = useState(initialMaterials);
  const [submitted, setSubmitted] = useState(false);

  // When the user opens a job from the Job List, pre-fill this capture screen
  // using the selected shared job object from App.jsx.
  useEffect(() => {
    if (!selectedJob) return;

    const vehicle = selectedJob.vehicle || {};
    const source = vehicle.distanceSource || "Manual entry";
    const mileage = Number(vehicle.mileage || 0);
    const vehicleType = vehicle.type || "Service van";
    const vehicleOwnership = vehicle.ownership || "Hired/leased";
    const rate = vehicleRates[vehicleType]?.[vehicleOwnership];

    setForm({
      jobId: selectedJob.id || "",
      jobType: selectedJob.type || "Streetlight repair",
      location: selectedJob.location || "",
      client: selectedJob.client || "Suffolk Highways",
      operativeLead: selectedJob.operative || "Palak Patel",
      operatives: selectedJob.operatives || 1,
      labourRate: selectedJob.labourRate || 38,
      labourRateType: selectedJob.priority === "Urgent" ? "Emergency/out-of-hours" : "Standard day rate",
      arrival: selectedJob.arrival || "09:00",
      departure: selectedJob.departure || "13:30",
      vehicleType,
      vehicleOwnership,
      vehicleRegistration: vehicle.registration || "",
      distanceSource: source,
      manualMileage: source === "Manual entry" ? mileage : mileage,
      routeMileage: Number(vehicle.routeEstimate || mileage),
      gpsMileage: source === "GPS tracked" ? mileage : mileage,
      odometerStart: vehicle.odometerStart || 0,
      odometerEnd: vehicle.odometerEnd || mileage,
      vehicleRate: Number(vehicle.hourlyRate ?? rate?.hourly ?? 0),
      mileageRate: Number(vehicle.mileageRate ?? rate?.mileage ?? 0),
      qsStatus: selectedJob.status || "Draft",
      notes: selectedJob.notes || "",
    });

    setTools(
      (selectedJob.tools || []).map((tool, index) => {
        const toolKey = tool.name && toolCatalogue[tool.name] ? tool.name : "Other";
        const ownership = tool.ownership || "Company-owned";
        return {
          id: `${selectedJob.id || "job"}-tool-${index}`,
          toolKey,
          ownership,
          qty: tool.qty || 1,
          hours: tool.hours || 1,
          rate: Number(tool.rate ?? toolRate(toolKey, ownership)),
          note: toolCatalogue[toolKey]?.note || toolCatalogue.Other.note,
        };
      })
    );

    setMaterials(
      (selectedJob.materials || []).map((material, index) => {
        const materialKey = material.name && materialCatalogue[material.name] !== undefined ? material.name : "Other";
        return {
          id: `${selectedJob.id || "job"}-material-${index}`,
          materialKey,
          qty: material.qty || 1,
          unitCost: Number(material.unitCost ?? materialCatalogue[materialKey] ?? materialCatalogue.Other),
        };
      })
    );

    setSubmitted(false);
  }, [selectedJob?.id]);

  const siteHours = useMemo(
    () => hoursBetween(form.arrival, form.departure),
    [form.arrival, form.departure]
  );

  const calculatedMileage = useMemo(() => {
    if (form.distanceSource === "Odometer") {
      return Math.max(0, Number(form.odometerEnd || 0) - Number(form.odometerStart || 0));
    }
    if (form.distanceSource === "GPS tracked") return Number(form.gpsMileage || 0);
    if (form.distanceSource === "Route estimate") return Number(form.routeMileage || 0);
    return Number(form.manualMileage || 0);
  }, [form.distanceSource, form.gpsMileage, form.manualMileage, form.odometerEnd, form.odometerStart, form.routeMileage]);

  const totals = useMemo(() => {
    const labour = siteHours * Number(form.operatives || 0) * Number(form.labourRate || 0);
    const vehicleTime = siteHours * Number(form.vehicleRate || 0);
    const mileage = calculatedMileage * Number(form.mileageRate || 0);
    const plantTools = tools.reduce(
      (sum, t) => sum + Number(t.qty || 0) * Number(t.hours || 0) * Number(t.rate || 0),
      0
    );
    const materialsTotal = materials.reduce(
      (sum, m) => sum + Number(m.qty || 0) * Number(m.unitCost || 0),
      0
    );
    const subtotal = labour + vehicleTime + mileage + plantTools + materialsTotal;
    const contingency = subtotal * 0.05;
    return {
      labour,
      vehicleTime,
      mileage,
      plantTools,
      materialsTotal,
      subtotal,
      contingency,
      total: subtotal + contingency,
    };
  }, [calculatedMileage, form.labourRate, form.mileageRate, form.operatives, form.vehicleRate, materials, siteHours, tools]);

  const errors = useMemo(() => {
    const result = [];
    if (!form.jobId.trim()) result.push("Job ID is required.");
    if (!form.location.trim()) result.push("Site location is required.");
    if (siteHours <= 0) result.push("Departure time must be after arrival time.");
    if (Number(form.operatives) < 1) result.push("At least one operative is required.");
    if (!form.vehicleRegistration.trim()) result.push("Vehicle registration is required.");
    if (calculatedMileage < 0) result.push("Mileage cannot be negative.");
    return result;
  }, [calculatedMileage, form, siteHours]);

  const completionScore = useMemo(() => {
    let score = 0;
    if (form.jobId) score += 12;
    if (form.location) score += 12;
    if (siteHours > 0) score += 14;
    if (form.vehicleRegistration) score += 12;
    if (tools.length > 0) score += 14;
    if (materials.length > 0) score += 12;
    if (form.notes.length > 20) score += 12;
    if (errors.length === 0) score += 12;
    return Math.min(100, score);
  }, [errors.length, form, materials.length, siteHours, tools.length]);

  function updateForm(field, value) {
    setSubmitted(false);
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function updateVehicle(field, value) {
    setSubmitted(false);
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      const rate = vehicleRates[next.vehicleType]?.[next.vehicleOwnership];
      if (rate) {
        next.vehicleRate = rate.hourly;
        next.mileageRate = rate.mileage;
      }
      return next;
    });
  }

  function applyQuickTemplate(jobType) {
    const defaults = quickJobDefaults[jobType];
    updateForm("jobType", jobType);
    if (!defaults) return;
    setTools(defaults.tools.map((tool, index) => createTool(tool, Date.now() + index)));
    setMaterials(defaults.materials.map((item, index) => createMaterial(item, Date.now() + index + 100)));
  }

  function updateTool(id, field, value) {
    setSubmitted(false);
    setTools((prev) =>
      prev.map((tool) => {
        if (tool.id !== id) return tool;
        const next = { ...tool, [field]: value };
        if (field === "toolKey" || field === "ownership") {
          next.rate = toolRate(next.toolKey, next.ownership);
          next.note = toolCatalogue[next.toolKey]?.note || toolCatalogue.Other.note;
        }
        return next;
      })
    );
  }

  function updateMaterial(id, field, value) {
    setSubmitted(false);
    setMaterials((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const next = { ...item, [field]: value };
        if (field === "materialKey") next.unitCost = materialCatalogue[value] ?? materialCatalogue.Other;
        return next;
      })
    );
  }

  function addTool() {
    setTools((prev) => [
      ...prev,
      createTool({ toolKey: "Other", ownership: "Company-owned", qty: 1, hours: siteHours || 1 }, Date.now()),
    ]);
  }

  function addMaterial() {
    setMaterials((prev) => [...prev, createMaterial({ materialKey: "Other", qty: 1 }, Date.now())]);
  }

  function submitForReview() {
    setSubmitted(true);
  
    if (errors.length > 0) {
      return;
    }
  
    const submittedJob = {
      id: form.jobId,
      type: form.jobType,
      client: form.client,
      location: form.location,
      operative: form.operativeLead,
      submittedAt: new Date().toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      status: "Pending",
      priority: form.labourRateType === "Emergency/out-of-hours" ? "Urgent" : "Normal",
      arrival: form.arrival,
      departure: form.departure,
      siteHours,
      operatives: Number(form.operatives),
      labourRate: Number(form.labourRate),
  
      vehicle: {
        type: form.vehicleType,
        ownership: form.vehicleOwnership,
        registration: form.vehicleRegistration,
        distanceSource: form.distanceSource,
        mileage: calculatedMileage,
        mileageRate: Number(form.mileageRate),
        hourlyRate: Number(form.vehicleRate),
        routeEstimate: Number(form.routeMileage || calculatedMileage),
      },
  
      tools: tools.map((tool) => ({
        name: tool.toolKey,
        ownership: tool.ownership,
        qty: Number(tool.qty),
        hours: Number(tool.hours),
        rate: Number(tool.rate),
      })),
  
      materials: materials.map((material) => ({
        name: material.materialKey,
        qty: Number(material.qty),
        unitCost: Number(material.unitCost),
      })),
  
      evidence: {
        beforePhoto: true,
        afterPhoto: true,
        signature: true,
        riskCheck: true,
        gps: form.distanceSource === "GPS tracked",
      },
  
      notes: form.notes,
      qsNotes: "",
      adjustment: 0,
      adjustmentReason: "",
  
      audit: [
        { time: form.arrival, action: "Operative arrived on site" },
        { time: form.departure, action: "Operative departed site" },
        {
          time: new Date().toLocaleTimeString("en-GB", {
            hour: "2-digit",
            minute: "2-digit",
          }),
          action: "Job submitted for QS review",
        },
      ],
    };
  
    onSubmitForQS?.(submittedJob);
  }

  function resetExample() {
    setForm({
      jobId: "ST-10245",
      jobType: "Streetlight repair",
      location: "Ipswich Road, Suffolk",
      client: "Suffolk Highways",
      operativeLead: "Palak Patel",
      operatives: 2,
      labourRate: 38,
      labourRateType: "Standard day rate",
      arrival: "09:00",
      departure: "13:30",
      vehicleType: "Service van",
      vehicleOwnership: "Hired/leased",
      vehicleRegistration: "MC24 VAN",
      distanceSource: "Manual entry",
      manualMileage: 22,
      routeMileage: 21.4,
      gpsMileage: 22.1,
      odometerStart: 18420,
      odometerEnd: 18442,
      vehicleRate: vehicleRates["Service van"]["Hired/leased"].hourly,
      mileageRate: vehicleRates["Service van"]["Hired/leased"].mileage,
      qsStatus: "Ready for QS review",
      notes: "Lantern replaced and tested. Site left safe. Photos uploaded for QS evidence.",
    });
    setTools(initialTools);
    setMaterials(initialMaterials);
    setSubmitted(false);
  }

  const inputClass =
    "w-full rounded-2xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200";
  const labelClass = "mb-1.5 block text-xs font-black uppercase tracking-wide text-slate-500";
  const helperClass = "mt-1 text-xs leading-5 text-slate-500";
  const activeRateNote = vehicleRates[form.vehicleType]?.[form.vehicleOwnership]?.note || "Rate selected from vehicle policy.";

  return (
    <main className="min-h-screen bg-slate-100 p-4 text-slate-900 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="relative overflow-hidden rounded-[2rem] bg-slate-950 p-6 text-white shadow-xl sm:p-8">
          <div className="absolute right-[-100px] top-[-120px] h-72 w-72 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute bottom-[-150px] left-[30%] h-80 w-80 rounded-full bg-white/5 blur-3xl" />
          <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm text-slate-200 ring-1 ring-white/10">
                <ClipboardCheck className="h-4 w-4" /> Backpack prototype · Enhanced operative job costing
              </div>
              <h1 className="text-3xl font-black tracking-tight sm:text-5xl">Job Cost Capture Screen</h1>
            </div>
            <div className="grid gap-3 sm:grid-cols-3 lg:min-w-[560px]">
              <HeroMetric icon={<Clock />} label="Site hours" value={`${siteHours.toFixed(1)}h`} />
              <HeroMetric icon={<Gauge />} label="Mileage" value={`${calculatedMileage.toFixed(1)} mi`} />
              <HeroMetric icon={<Calculator />} label="Estimated cost" value={money(totals.total)} />
            </div>
          </div>
        </header>

        <section className="grid gap-6 lg:grid-cols-[1fr_410px]">
          <div className="space-y-6">
            <section className="rounded-[2rem] bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <SectionTitle icon={<Clock />} title="Job details" subtitle="Fast entry fields with job-type templates." />
                <button
                  onClick={resetExample}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-black text-slate-700 hover:bg-slate-50"
                >
                  <RotateCcw className="h-4 w-4" /> Reset example
                </button>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <Field label="Job ID" helper="Could be scanned from a QR/barcode on a work order.">
                  <input className={inputClass} value={form.jobId} onChange={(e) => updateForm("jobId", e.target.value)} />
                </Field>
                <Field label="Client / contract">
                  <select className={inputClass} value={form.client} onChange={(e) => updateForm("client", e.target.value)}>
                    <option>Suffolk Highways</option>
                    <option>Emergency Response</option>
                    <option>Capital Works</option>
                    <option>Private Works</option>
                  </select>
                </Field>
                <Field label="Job type" helper="Changing job type can pre-fill typical tools and materials.">
                  <select className={inputClass} value={form.jobType} onChange={(e) => applyQuickTemplate(e.target.value)}>
                    <option>Streetlight repair</option>
                    <option>Traffic signal maintenance</option>
                    <option>Emergency call-out</option>
                    <option>Inspection</option>
                    <option>Planned installation</option>
                  </select>
                </Field>
                <Field label="Site location" helper="In production this could be selected from assigned jobs or map/GPS.">
                  <input className={inputClass} value={form.location} onChange={(e) => updateForm("location", e.target.value)} />
                </Field>
                <Field label="Lead operative">
                  <select className={inputClass} value={form.operativeLead} onChange={(e) => updateForm("operativeLead", e.target.value)}>
                    <option>Palak Patel</option>
                    <option>A. Smith</option>
                    <option>J. Williams</option>
                    <option>M. Brown</option>
                    <option>R. Khan</option>
                  </select>
                </Field>
                <Field label="Number of operatives">
                  <select className={inputClass} value={form.operatives} onChange={(e) => updateForm("operatives", e.target.value)}>
                    {[1, 2, 3, 4, 5].map((value) => (
                      <option key={value} value={value}>{value}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Labour rate type">
                  <select
                    className={inputClass}
                    value={form.labourRateType}
                    onChange={(e) => {
                      const next = e.target.value;
                      updateForm("labourRateType", next);
                      updateForm("labourRate", next === "Emergency/out-of-hours" ? 52 : next === "Supervisor rate" ? 45 : 38);
                    }}
                  >
                    <option>Standard day rate</option>
                    <option>Emergency/out-of-hours</option>
                    <option>Supervisor rate</option>
                  </select>
                </Field>
                <Field label="Labour £/hour">
                  <input className={inputClass} type="number" min="0" step="0.01" value={form.labourRate} onChange={(e) => updateForm("labourRate", e.target.value)} />
                </Field>
                <Field label="Arrival time">
                  <input className={inputClass} type="time" value={form.arrival} onChange={(e) => updateForm("arrival", e.target.value)} />
                </Field>
                <Field label="Departure time">
                  <input className={inputClass} type="time" value={form.departure} onChange={(e) => updateForm("departure", e.target.value)} />
                </Field>
              </div>
            </section>

            <section className="rounded-[2rem] bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <SectionTitle icon={<Truck />} title="Vehicle on site" subtitle="Ownership and distance source decide the correct vehicle and mileage calculation." />
              <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Field label="Vehicle type" helper="Dropdown avoids manual typing and sets default rates.">
                  <select className={inputClass} value={form.vehicleType} onChange={(e) => updateVehicle("vehicleType", e.target.value)}>
                    {Object.keys(vehicleRates).map((type) => <option key={type}>{type}</option>)}
                  </select>
                </Field>
                <Field label="Ownership" helper="Company, hired or employee-owned vehicles can use different rates.">
                  <select className={inputClass} value={form.vehicleOwnership} onChange={(e) => updateVehicle("vehicleOwnership", e.target.value)}>
                    <option>Company-owned</option>
                    <option>Hired/leased</option>
                    <option>Employee-owned</option>
                  </select>
                </Field>
                <Field label="Registration">
                  <input className={inputClass} value={form.vehicleRegistration} onChange={(e) => updateForm("vehicleRegistration", e.target.value)} />
                </Field>
                <Field label="Distance source" helper="Operative picks easiest reliable source.">
                  <select className={inputClass} value={form.distanceSource} onChange={(e) => updateForm("distanceSource", e.target.value)}>
                    <option>Manual entry</option>
                    <option>Odometer</option>
                    <option>GPS tracked</option>
                    <option>Route estimate</option>
                  </select>
                </Field>

                {form.distanceSource === "Odometer" ? (
                  <>
                    <Field label="Start odometer">
                      <input className={inputClass} type="number" value={form.odometerStart} onChange={(e) => updateForm("odometerStart", e.target.value)} />
                    </Field>
                    <Field label="End odometer">
                      <input className={inputClass} type="number" value={form.odometerEnd} onChange={(e) => updateForm("odometerEnd", e.target.value)} />
                    </Field>
                  </>
                ) : form.distanceSource === "GPS tracked" ? (
                  <Field label="GPS mileage">
                    <input className={inputClass} type="number" min="0" step="0.1" value={form.gpsMileage} onChange={(e) => updateForm("gpsMileage", e.target.value)} />
                  </Field>
                ) : form.distanceSource === "Route estimate" ? (
                  <Field label="Estimated route miles">
                    <input className={inputClass} type="number" min="0" step="0.1" value={form.routeMileage} onChange={(e) => updateForm("routeMileage", e.target.value)} />
                  </Field>
                ) : (
                  <Field label="Manual mileage">
                    <input className={inputClass} type="number" min="0" step="0.1" value={form.manualMileage} onChange={(e) => updateForm("manualMileage", e.target.value)} />
                  </Field>
                )}

                <Field label="Vehicle £/hour" helper="Auto-filled from vehicle type and ownership; editable for QS policy changes.">
                  <input className={inputClass} type="number" min="0" step="0.01" value={form.vehicleRate} onChange={(e) => updateForm("vehicleRate", e.target.value)} />
                </Field>
                <Field label="Mileage £/mile" helper="Auto-filled from ownership/rate policy; editable if policy changes.">
                  <input className={inputClass} type="number" min="0" step="0.01" value={form.mileageRate} onChange={(e) => updateForm("mileageRate", e.target.value)} />
                </Field>
              </div>

              <div className="mt-5 rounded-3xl bg-slate-50 p-4 ring-1 ring-slate-200">
                <div className="flex gap-3">
                  <Info className="mt-0.5 h-5 w-5 shrink-0 text-slate-500" />
                  <div className="text-sm leading-6 text-slate-600">
                    <p className="font-bold text-slate-900">Vehicle calculation</p>
                    <p>{activeRateNote}</p>
                    <p className="mt-1">Vehicle time = {siteHours.toFixed(1)}h × {money(Number(form.vehicleRate || 0))}/h = <span className="font-bold text-slate-900">{money(totals.vehicleTime)}</span></p>
                    <p>Mileage = {calculatedMileage.toFixed(1)} miles × {money(Number(form.mileageRate || 0))}/mile = <span className="font-bold text-slate-900">{money(totals.mileage)}</span></p>
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-[2rem] bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <SectionTitle icon={<Wrench />} title="Plant and tools used" subtitle="Dropdowns set internal or rented rates automatically." />
                <button onClick={addTool} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-900 px-4 py-2.5 text-sm font-black text-white shadow-sm hover:bg-slate-800">
                  <Plus className="h-4 w-4" /> Add tool
                </button>
              </div>

              <div className="mb-2 hidden grid-cols-[1.4fr_1fr_0.45fr_0.55fr_0.7fr_0.7fr_auto] gap-3 px-3 text-xs font-black uppercase tracking-wide text-slate-500 xl:grid">
                <span>Tool / plant</span><span>Ownership</span><span>Qty</span><span>Hours</span><span>Rate</span><span>Total</span><span></span>
              </div>

              <div className="space-y-3">
                {tools.map((tool) => {
                  const rowTotal = Number(tool.qty || 0) * Number(tool.hours || 0) * Number(tool.rate || 0);
                  return (
                    <div key={tool.id} className="grid gap-3 rounded-3xl border border-slate-200 bg-slate-50 p-3 xl:grid-cols-[1.4fr_1fr_0.45fr_0.55fr_0.7fr_0.7fr_auto]">
                      <select className={inputClass} value={tool.toolKey} onChange={(e) => updateTool(tool.id, "toolKey", e.target.value)}>
                        {Object.keys(toolCatalogue).map((name) => <option key={name}>{name}</option>)}
                      </select>
                      <select className={inputClass} value={tool.ownership} onChange={(e) => updateTool(tool.id, "ownership", e.target.value)}>
                        <option>Company-owned</option>
                        <option>Rented</option>
                      </select>
                      <input className={inputClass} type="number" min="0" value={tool.qty} onChange={(e) => updateTool(tool.id, "qty", e.target.value)} />
                      <input className={inputClass} type="number" min="0" step="0.25" value={tool.hours} onChange={(e) => updateTool(tool.id, "hours", e.target.value)} />
                      <input className={inputClass} type="number" min="0" step="0.01" value={tool.rate} onChange={(e) => updateTool(tool.id, "rate", e.target.value)} />
                      <div className="flex items-center rounded-2xl bg-white px-3 py-2 text-sm font-black text-slate-950 ring-1 ring-slate-200">{money(rowTotal)}</div>
                      <button aria-label="Remove tool" onClick={() => setTools((prev) => prev.filter((t) => t.id !== tool.id))} className="rounded-2xl border border-slate-200 bg-white p-3 text-slate-500 hover:text-red-600">
                        <Trash2 className="h-4 w-4" />
                      </button>
                      <div className="xl:col-span-7 rounded-2xl bg-white px-3 py-2 text-xs leading-5 text-slate-500 ring-1 ring-slate-200">
                        {tool.note} Formula: {tool.qty || 0} × {tool.hours || 0}h × {money(Number(tool.rate || 0))}/h = {money(rowTotal)}.
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="rounded-[2rem] bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <SectionTitle icon={<Calculator />} title="Materials" subtitle="Common materials auto-fill unit prices from a rate card." />
                <button onClick={addMaterial} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-900 px-4 py-2.5 text-sm font-black text-white shadow-sm hover:bg-slate-800">
                  <Plus className="h-4 w-4" /> Add material
                </button>
              </div>

              <div className="mb-2 hidden grid-cols-[1.8fr_0.6fr_0.8fr_0.8fr_auto] gap-3 px-3 text-xs font-black uppercase tracking-wide text-slate-500 md:grid">
                <span>Material</span><span>Qty</span><span>Unit cost</span><span>Total</span><span></span>
              </div>

              <div className="space-y-3">
                {materials.map((item) => {
                  const rowTotal = Number(item.qty || 0) * Number(item.unitCost || 0);
                  return (
                    <div key={item.id} className="grid gap-3 rounded-3xl border border-slate-200 bg-slate-50 p-3 md:grid-cols-[1.8fr_0.6fr_0.8fr_0.8fr_auto]">
                      <select className={inputClass} value={item.materialKey} onChange={(e) => updateMaterial(item.id, "materialKey", e.target.value)}>
                        {Object.keys(materialCatalogue).map((name) => <option key={name}>{name}</option>)}
                      </select>
                      <input className={inputClass} type="number" min="0" value={item.qty} onChange={(e) => updateMaterial(item.id, "qty", e.target.value)} />
                      <input className={inputClass} type="number" min="0" step="0.01" value={item.unitCost} onChange={(e) => updateMaterial(item.id, "unitCost", e.target.value)} />
                      <div className="flex items-center rounded-2xl bg-white px-3 py-2 text-sm font-black text-slate-950 ring-1 ring-slate-200">{money(rowTotal)}</div>
                      <button aria-label="Remove material" onClick={() => setMaterials((prev) => prev.filter((m) => m.id !== item.id))} className="rounded-2xl border border-slate-200 bg-white p-3 text-slate-500 hover:text-red-600">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="rounded-[2rem] bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <SectionTitle icon={<Camera />} title="Notes and evidence" subtitle="Evidence placeholders show what the production app would capture." />
              <textarea className={`${inputClass} mt-5 min-h-28 resize-y`} value={form.notes} onChange={(e) => updateForm("notes", e.target.value)} />
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <EvidenceBox icon={<Camera />} label="Photos" text="Upload before/after images" />
                <EvidenceBox icon={<Signature />} label="Signature" text="Capture site sign-off" />
                <EvidenceBox icon={<ClipboardCheck />} label="Risk check" text="Attach RAMS / safety evidence" />
              </div>
            </section>
          </div>

          <aside className="space-y-6 lg:sticky lg:top-6 lg:self-start">
            <section className="rounded-[2rem] bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-black">Cost summary</h2>
                  <p className="text-sm text-slate-500">Live QS estimate with formulas.</p>
                </div>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-emerald-700 ring-1 ring-emerald-100">Live</span>
              </div>

              <div className="rounded-3xl bg-slate-950 p-5 text-white">
                <p className="text-sm text-slate-400">Estimated total</p>
                <p className="mt-1 text-4xl font-black tracking-tight">{money(totals.total)}</p>
                <div className="mt-4 flex items-center justify-between text-sm text-slate-300">
                  <span>Entry completeness</span><span className="font-black text-white">{completionScore}%</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-white transition-all" style={{ width: `${completionScore}%` }} />
                </div>
              </div>

              <div className="mt-5 space-y-3 text-sm">
                <CostRow label={`Labour: ${form.operatives} × ${siteHours.toFixed(1)}h × ${money(Number(form.labourRate || 0))}`} value={totals.labour} />
                <CostRow label={`Vehicle time: ${siteHours.toFixed(1)}h × ${money(Number(form.vehicleRate || 0))}`} value={totals.vehicleTime} />
                <CostRow label={`Mileage: ${calculatedMileage.toFixed(1)} mi × ${money(Number(form.mileageRate || 0))}`} value={totals.mileage} />
                <CostRow label="Plant/tools" value={totals.plantTools} />
                <CostRow label="Materials" value={totals.materialsTotal} />
                <div className="border-t border-slate-200 pt-3">
                  <CostRow label="Subtotal" value={totals.subtotal} strong />
                  <CostRow label="5% contingency" value={totals.contingency} />
                </div>
              </div>
            </section>

            <section className="rounded-[2rem] bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <h2 className="text-xl font-black">Validation</h2>
              <div className="mt-4 space-y-2">
                {errors.length === 0 ? (
                  <div className="flex items-start gap-2 rounded-2xl bg-emerald-50 p-3 text-sm text-emerald-700 ring-1 ring-emerald-100">
                    <CheckCircle2 className="mt-0.5 h-4 w-4" />
                    <p>All required fields are complete. Ready to submit for QS review.</p>
                  </div>
                ) : (
                  errors.map((error) => (
                    <div key={error} className="flex items-start gap-2 rounded-2xl bg-amber-50 p-3 text-sm text-amber-800 ring-1 ring-amber-100">
                      <AlertCircle className="mt-0.5 h-4 w-4" />
                      <p>{error}</p>
                    </div>
                  ))
                )}
              </div>

              {submitted && errors.length === 0 && (
                <div className="mt-4 flex items-start gap-2 rounded-2xl bg-emerald-600 p-3 text-sm font-bold text-white">
                  <CheckCircle2 className="mt-0.5 h-4 w-4" />
                  <p>Submitted successfully. QS can now review the cost breakdown.</p>
                </div>
              )}

              {submitted && errors.length > 0 && (
                <div className="mt-4 flex items-start gap-2 rounded-2xl bg-red-50 p-3 text-sm font-bold text-red-700 ring-1 ring-red-100">
                  <AlertCircle className="mt-0.5 h-4 w-4" />
                  <p>Please fix the validation issues before submitting.</p>
                </div>
              )}

              <div className="mt-5 grid gap-3">
                <button onClick={submitForReview} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-sm font-black text-white shadow-sm hover:bg-slate-800">
                  <Sparkles className="h-4 w-4" /> Submit for QS review
                </button>
                <button className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black text-slate-700 hover:bg-slate-50">
                  <Save className="h-4 w-4" /> Save draft
                </button>
              </div>
            </section>

            <section className="rounded-[2rem] bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <h2 className="text-xl font-black">Why this is easier for operatives</h2>
              <ul className="mt-4 space-y-3 text-sm text-slate-600">
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-600" /> Dropdowns reduce typing and spelling mistakes.</li>
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-600" /> Ownership automatically sets vehicle and tool rates.</li>
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-600" /> Mileage can come from odometer, GPS, route estimate or manual entry.</li>
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-600" /> QS sees formulas and can audit every cost line.</li>
              </ul>
            </section>
          </aside>
        </section>
      </div>
    </main>
  );

  function Field({ label, helper, children }) {
    return (
      <div>
        <label className={labelClass}>{label}</label>
        {children}
        {helper && <p className={helperClass}>{helper}</p>}
      </div>
    );
  }
}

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
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-slate-100 [&_svg]:h-5 [&_svg]:w-5">{icon}</div>
      <p className="text-xs font-black uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-1 truncate text-2xl font-black text-white">{value}</p>
    </div>
  );
}

function EvidenceBox({ icon, label, text }) {
  return (
    <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center text-sm text-slate-500">
      <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-slate-500 ring-1 ring-slate-200 [&_svg]:h-5 [&_svg]:w-5">{icon}</div>
      <p className="font-black text-slate-700">{label}</p>
      <p className="mt-1 text-xs leading-5">{text}</p>
    </div>
  );
}

function CostRow({ label, value, strong = false }) {
  return (
    <div className={`flex items-start justify-between gap-4 ${strong ? "font-black" : ""}`}>
      <span className="text-slate-600">{label}</span>
      <span className="whitespace-nowrap text-slate-950">{money(value)}</span>
    </div>
  );
}
