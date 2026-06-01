import React, { useMemo, useState } from "react";
import LoginScreen from "./screens/LoginScreen.jsx";
import JobListScreen from "./screens/JobListScreen.jsx";
import JobCostCapture from "./screens/JobCostCapture.jsx";
import QSReviewDashboard, { initialJobs } from "./screens/QSReviewDashboard.jsx";
import ReportsExport from "./screens/ReportsExport.jsx";

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [screen, setScreen] = useState("login");
  const [jobs, setJobs] = useState(initialJobs);
  const [selectedJobId, setSelectedJobId] = useState(initialJobs[0]?.id || null);

  const selectedJob = useMemo(
    () => jobs.find((job) => job.id === selectedJobId) || null,
    [jobs, selectedJobId]
  );

  function handleLogin(user) {
    setCurrentUser(user);
    setScreen("jobs");
  }

  function handleLogout() {
    setCurrentUser(null);
    setScreen("login");
    setSelectedJobId(initialJobs[0]?.id || null);
  }

  function handleOpenJob(jobId) {
    setSelectedJobId(jobId);
    setScreen("operative");
  }

  function handleReviewJob(jobId) {
    setSelectedJobId(jobId);
    setScreen("qs");
  }

  function handleOpenReports() {
    setScreen("reports");
  }

  function handleCreateJob() {
    const nextNumber = String(jobs.length + 1).padStart(3, "0");
    const newJobId = `NEW-${nextNumber}`;

    const draftJob = {
      id: newJobId,
      type: "Streetlight repair",
      client: "Suffolk Highways",
      location: "New site location",
      operative: currentUser?.name || "Palak Patel",
      submittedAt: "Not submitted yet",
      status: "Draft",
      priority: "Normal",
      arrival: "09:00",
      departure: "13:30",
      siteHours: 4.5,
      operatives: 1,
      labourRate: 38,
      vehicle: {
        type: "Service van",
        ownership: "Company-owned",
        registration: "",
        distanceSource: "Manual entry",
        mileage: 0,
        mileageRate: 0.25,
        hourlyRate: 10,
        routeEstimate: 0,
      },
      tools: [],
      materials: [],
      evidence: {
        beforePhoto: false,
        afterPhoto: false,
        signature: false,
        riskCheck: false,
        gps: false,
      },
      notes: "",
      qsNotes: "",
      adjustment: 0,
      adjustmentReason: "",
      audit: [
        {
          time: new Date().toLocaleTimeString("en-GB", {
            hour: "2-digit",
            minute: "2-digit",
          }),
          action: "Draft job created from Job List",
        },
      ],
    };

    setJobs((prev) => [draftJob, ...prev]);
    setSelectedJobId(newJobId);
    setScreen("operative");
  }

  function handleSubmitForQS(job) {
    const submittedJob = {
      ...job,
      status: "Pending",
      audit: [
        ...(job.audit || []),
        {
          time: new Date().toLocaleTimeString("en-GB", {
            hour: "2-digit",
            minute: "2-digit",
          }),
          action: "Job submitted to QS from operative capture screen",
        },
      ],
    };

    setJobs((prev) => {
      const oldJobsWithoutThisSubmission = prev.filter(
        (existingJob) => existingJob.id !== submittedJob.id
      );

      return [submittedJob, ...oldJobsWithoutThisSubmission];
    });

    setSelectedJobId(submittedJob.id);
    setScreen("qs");
  }

  function navButtonClass(targetScreen) {
    return `rounded-2xl px-4 py-2 text-sm font-black transition ${
      screen === targetScreen
        ? "bg-slate-900 text-white"
        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
    }`;
  }

  if (!currentUser || screen === "login") {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <div>
      <nav className="sticky top-0 z-50 border-b border-slate-200 bg-white/90 px-4 py-3 shadow-sm backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-lg font-black text-slate-900">Backpack Prototype</h1>
            <p className="text-xs text-slate-500">
              Login → Job List → Operative Capture → QS Review → Reports/Export
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="mr-1 rounded-2xl bg-slate-100 px-3 py-2 text-xs font-black text-slate-700">
              {currentUser.name} · {currentUser.role}
            </div>

            <button onClick={() => setScreen("jobs")} className={navButtonClass("jobs")}>
              Job List
            </button>

            <button onClick={() => setScreen("operative")} className={navButtonClass("operative")}>
              Job Cost Screen
            </button>

            <button onClick={() => setScreen("qs")} className={navButtonClass("qs")}>
              QS Review
            </button>

            <button onClick={() => setScreen("reports")} className={navButtonClass("reports")}>
              Reports / Export
            </button>

            <button
              onClick={handleLogout}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-black text-slate-700 transition hover:bg-slate-50 hover:text-rose-600"
            >
              Log out
            </button>
          </div>
        </div>
      </nav>

      <div className={screen === "jobs" ? "block" : "hidden"}>
        <JobListScreen
          jobs={jobs}
          currentUser={currentUser}
          onOpenJob={handleOpenJob}
          onReviewJob={handleReviewJob}
          onOpenReports={handleOpenReports}
          onCreateJob={handleCreateJob}
          onLogout={handleLogout}
        />
      </div>

      <div className={screen === "operative" ? "block" : "hidden"}>
        <JobCostCapture
          selectedJob={selectedJob}
          onSubmitForQS={handleSubmitForQS}
        />
      </div>

      <div className={screen === "qs" ? "block" : "hidden"}>
        <QSReviewDashboard
          jobs={jobs}
          setJobs={setJobs}
          selectedJobId={selectedJobId}
        />
      </div>

      <div className={screen === "reports" ? "block" : "hidden"}>
        <ReportsExport jobs={jobs} />
      </div>
    </div>
  );
}
