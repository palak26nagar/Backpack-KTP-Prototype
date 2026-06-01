import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  ClipboardCheck,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  MapPin,
  ShieldCheck,
  Sparkles,
  UserRound,
} from "lucide-react";

const demoUsers = [
  {
    id: "op-001",
    name: "Palak Patel",
    email: "palak.patel@mccann.example",
    role: "Operative",
    depot: "Suffolk Depot",
    team: "Street Lighting",
    initials: "PP",
  },
  {
    id: "qs-001",
    name: "A. Morgan",
    email: "a.morgan@mccann.example",
    role: "QS",
    depot: "Commercial Office",
    team: "Quantity Surveying",
    initials: "AM",
  },
  {
    id: "mg-001",
    name: "Deb Ghosh",
    email: "deb.ghosh@mccann.example",
    role: "Manager",
    depot: "Digital Transformation",
    team: "Operations Reporting",
    initials: "DG",
  },
];

const roleCopy = {
  Operative: {
    title: "Field operative access",
    description: "Open assigned jobs, capture labour, mileage, vehicle, tools, materials and evidence.",
    badge: "Job capture",
  },
  QS: {
    title: "QS review access",
    description: "Review submitted jobs, validate costs, add adjustments and approve final values.",
    badge: "Cost review",
  },
  Manager: {
    title: "Management reporting",
    description: "View portfolio costs, warning flags, approval values and export reports.",
    badge: "Reports",
  },
};

export default function LoginScreen({ onLogin }) {
  const [selectedUserId, setSelectedUserId] = useState(demoUsers[0].id);
  const [email, setEmail] = useState(demoUsers[0].email);
  const [password, setPassword] = useState("demo123");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");

  const selectedUser = useMemo(
    () => demoUsers.find((user) => user.id === selectedUserId) || demoUsers[0],
    [selectedUserId]
  );

  const selectedRole = roleCopy[selectedUser.role];

  function selectUser(user) {
    setSelectedUserId(user.id);
    setEmail(user.email);
    setError("");
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (!email.trim()) {
      setError("Please enter an email address.");
      return;
    }

    if (!password.trim()) {
      setError("Please enter a password. For this prototype, use demo123.");
      return;
    }

    const userToLogin =
      demoUsers.find((user) => user.email.toLowerCase() === email.toLowerCase()) || selectedUser;

    onLogin?.({
      ...userToLogin,
      rememberMe,
      loggedInAt: new Date().toISOString(),
    });
  }

  return (
    <main className="min-h-screen bg-slate-100 p-4 text-slate-900 sm:p-6 lg:p-8">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="relative overflow-hidden rounded-[2rem] bg-slate-950 p-6 text-white shadow-xl sm:p-8 lg:p-10">
          <div className="absolute right-[-140px] top-[-140px] h-96 w-96 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute bottom-[-160px] left-[15%] h-96 w-96 rounded-full bg-white/5 blur-3xl" />

          <div className="relative z-10 flex h-full flex-col justify-between gap-10">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm text-slate-200 ring-1 ring-white/10">
                <Sparkles className="h-4 w-4" />
                Backpack prototype · secure role entry
              </div>

              <h1 className="mt-6 max-w-2xl text-4xl font-black tracking-tight sm:text-6xl">
                Sign in to the job costing workflow
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">
                This prototype uses a demo login to show how different users move through the same shared workflow:
                operative capture, QS review and reporting/export.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <HeroCard icon={<ClipboardCheck />} label="Operative" value="Capture job cost" />
              <HeroCard icon={<ShieldCheck />} label="QS" value="Approve or query" />
              <HeroCard icon={<BadgeCheck />} label="Manager" value="Report and export" />
            </div>

            <div className="rounded-[1.5rem] bg-white/10 p-5 ring-1 ring-white/10">
              <p className="text-sm font-black uppercase tracking-wide text-slate-400">Selected access</p>
              <h2 className="mt-2 text-2xl font-black">{selectedRole.title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-300">{selectedRole.description}</p>
            </div>
          </div>
        </section>

        <section className="rounded-[2rem] bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6 lg:p-8">
          <div className="mb-6">
            <p className="text-sm font-black uppercase tracking-wide text-slate-500">Demo account</p>
            <h2 className="mt-1 text-3xl font-black tracking-tight">Choose a role</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Pick a demo user, then sign in. No real authentication is required for the prototype.
            </p>
          </div>

          <div className="grid gap-3">
            {demoUsers.map((user) => {
              const isSelected = user.id === selectedUserId;
              return (
                <button
                  key={user.id}
                  onClick={() => selectUser(user)}
                  className={`rounded-[1.5rem] p-4 text-left ring-1 transition hover:-translate-y-0.5 hover:shadow-md ${
                    isSelected ? "bg-slate-950 text-white ring-slate-950" : "bg-slate-50 text-slate-900 ring-slate-200"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl text-sm font-black ${
                        isSelected ? "bg-white text-slate-950" : "bg-white text-slate-700 ring-1 ring-slate-200"
                      }`}
                    >
                      {user.initials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-black">{user.name}</p>
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-black ${
                            isSelected ? "bg-white/10 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"
                          }`}
                        >
                          {user.role}
                        </span>
                      </div>
                      <p className={`mt-1 truncate text-sm ${isSelected ? "text-slate-300" : "text-slate-500"}`}>
                        {user.team} · {user.depot}
                      </p>
                    </div>
                    {isSelected && <BadgeCheck className="h-5 w-5 text-white" />}
                  </div>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <Field icon={<Mail />} label="Email">
              <input
                className={inputClass}
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="name@mccann.example"
              />
            </Field>

            <Field icon={<LockKeyhole />} label="Password">
              <div className="relative">
                <input
                  className={inputClass + " pr-11"}
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="demo123"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-3 top-2.5 rounded-xl p-1 text-slate-500 hover:bg-slate-100"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </Field>

            <label className="flex cursor-pointer items-center justify-between rounded-2xl bg-slate-50 px-4 py-3 text-sm font-bold text-slate-700 ring-1 ring-slate-200">
              <span>Remember this demo user</span>
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(event) => setRememberMe(event.target.checked)}
                className="h-4 w-4 accent-slate-900"
              />
            </label>

            {error && (
              <div className="rounded-2xl bg-rose-50 p-3 text-sm font-bold text-rose-700 ring-1 ring-rose-100">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-sm font-black text-white shadow-sm transition hover:bg-slate-800"
            >
              Sign in as {selectedUser.role}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <InfoCard icon={<UserRound />} label="User" value={selectedUser.name} />
            <InfoCard icon={<Building2 />} label="Team" value={selectedUser.team} />
            <InfoCard icon={<MapPin />} label="Depot" value={selectedUser.depot} />
            <InfoCard icon={<ShieldCheck />} label="Access" value={selectedRole.badge} />
          </div>
        </section>
      </div>
    </main>
  );
}

const inputClass =
  "w-full rounded-2xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200";

function Field({ icon, label, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center gap-2 text-xs font-black uppercase tracking-wide text-slate-500 [&_svg]:h-4 [&_svg]:w-4">
        {icon}
        {label}
      </span>
      {children}
    </label>
  );
}

function HeroCard({ icon, label, value }) {
  return (
    <div className="rounded-3xl bg-white/10 p-4 ring-1 ring-white/10">
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-slate-100 [&_svg]:h-5 [&_svg]:w-5">
        {icon}
      </div>
      <p className="text-xs font-black uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-1 text-sm font-black text-white">{value}</p>
    </div>
  );
}

function InfoCard({ icon, label, value }) {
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
