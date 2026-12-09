import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  deactivateEmployee,
  activateEmployee,
} from "../api/employees";
import { tokenStorage } from "../utils/tokenStorage";
import { workspaceStore } from "../services/workspaceStore";
import { clearAxiosGetCache } from "../api/axiosInstance";

const USER_KEY = "user";
const VIEW_KEY = "relay.employees.view";

/* =========================
   STYLE TOKENS (match Tickets page)
========================= */

const cardClasses = "rounded-2xl border border-[#1e2a44] bg-[#0f1a2e]";

const selectClasses =
  "h-11 w-full appearance-none rounded-xl border border-[#243049] bg-[#0f1729] px-4 pr-10 text-sm text-slate-200 outline-none transition focus:border-blue-500";

const ROLE_META = {
  ADMIN: {
    pill: "bg-violet-500/10 text-violet-300 border-violet-500/30",
    bar: "bg-violet-400",
  },
  SUPPORT_LEAD: {
    pill: "bg-blue-500/10 text-blue-300 border-blue-500/30",
    bar: "bg-blue-400",
  },
  EMPLOYEE: {
    pill: "bg-teal-500/10 text-teal-300 border-teal-500/30",
    bar: "bg-teal-400",
  },
};

const DEFAULT_ROLE_META = {
  pill: "bg-slate-500/10 text-slate-300 border-slate-500/30",
  bar: "bg-slate-400",
};

const roleMeta = (role) => ROLE_META[role] || DEFAULT_ROLE_META;

const STATUS_TABS = [
  { value: "ALL", label: "All" },
  { value: "ACTIVE", label: "Active" },
  { value: "INACTIVE", label: "Inactive" },
];

const SORTS = [
  { value: "name", label: "Name A–Z" },
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "role", label: "Role" },
];

const avatarColors = ["#4a7cff", "#f5a623", "#2ecf8e", "#a78bfa", "#fb7185", "#38bdf8"];

/* =========================
   HELPERS
========================= */

const formatRole = (role = "") =>
  role
    .toLowerCase()
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

const formatDate = (value) => {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};

const relativeTime = (value) => {
  if (!value) return "";
  const t = new Date(value).getTime();
  if (Number.isNaN(t)) return "";

  const days = Math.floor((Date.now() - t) / 86400000);
  if (days < 1) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  return `${Math.floor(months / 12)}y ago`;
};

const initials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("") || "?";

const colorFor = (text = "") => {
  let sum = 0;
  for (const ch of text) sum += ch.charCodeAt(0);
  return avatarColors[sum % avatarColors.length];
};

const getCurrentUserId = () => {
  try {
    const fromStorage = tokenStorage.getUser?.();
    if (fromStorage) return fromStorage.user_id || fromStorage.user?.user_id || "";
  } catch {
    /* fall through */
  }

  try {
    const raw = localStorage.getItem(USER_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return parsed?.user_id || parsed?.user?.user_id || "";
  } catch {
    return "";
  }
};

const isActive = (employee) =>
  String(employee.account_status).toUpperCase() === "ACTIVE";

const readView = () => {
  try {
    return localStorage.getItem(VIEW_KEY) === "grid" ? "grid" : "table";
  } catch {
    return "table";
  }
};

const csvCell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;

/* =========================
   ICONS
========================= */

function Icon({ type, size = 18 }) {
  const c = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  const paths = {
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </>
    ),
    users: (
      <>
        <circle cx="9" cy="8" r="3.5" />
        <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
        <path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6" />
      </>
    ),
    check: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m8 12 3 3 5-6" />
      </>
    ),
    tick: <path d="m5 12 5 5L20 7" />,
    inactive: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M5.6 5.6l12.8 12.8" />
      </>
    ),
    lock: (
      <>
        <rect x="5" y="11" width="14" height="10" rx="2" />
        <path d="M8 11V8a4 4 0 0 1 8 0v3" />
      </>
    ),
    warning: (
      <>
        <path d="M12 3 2 20h20L12 3Z" />
        <path d="M12 10v4M12 17h.01" />
      </>
    ),
    grid: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </>
    ),
    list: <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />,
    download: (
      <>
        <path d="M12 4v11M7 10l5 5 5-5" />
        <path d="M4 20h16" />
      </>
    ),
    mail: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
      </>
    ),
    copy: (
      <>
        <rect x="9" y="9" width="12" height="12" rx="2" />
        <path d="M5 15V5a2 2 0 0 1 2-2h10" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18" />
      </>
    ),
    shield: (
      <>
        <path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6l-8-3Z" />
      </>
    ),
    chevron: <path d="m9 6 6 6-6 6" />,
    down: <path d="m6 9 6 6 6-6" />,
    sparkle: (
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" />
    ),
    close: <path d="M6 6l12 12M18 6 6 18" />,
  };

  return <svg {...c}>{paths[type] ?? paths.close}</svg>;
}

/* =========================
   SMALL COMPONENTS
========================= */

function SkeletonBlock({ className = "" }) {
  return <div className={`animate-pulse rounded-lg bg-[#1c2940] ${className}`} />;
}

function Avatar({ name, active, size = "md" }) {
  const sizes = {
    md: "h-9 w-9 text-[11px]",
    lg: "h-14 w-14 text-base",
    xl: "h-20 w-20 text-2xl rounded-2xl",
  };
  const dot = size === "xl" ? "h-4 w-4 border-[3px]" : "h-3 w-3 border-2";

  return (
    <span className="relative inline-flex shrink-0">
      <span
        className={`flex items-center justify-center rounded-full font-bold text-[#08101e] ${sizes[size]}`}
        style={{ backgroundColor: colorFor(name) }}
      >
        {initials(name)}
      </span>
      {active !== undefined && (
        <span
          className={`absolute -bottom-0.5 -right-0.5 rounded-full border-[#0f1a2e] ${dot} ${
            active ? "bg-emerald-400" : "bg-slate-500"
          }`}
        />
      )}
    </span>
  );
}

function RolePill({ role }) {
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-lg border px-2 py-1 text-[11px] font-semibold ${
        roleMeta(role).pill
      }`}
    >
      {formatRole(role)}
    </span>
  );
}

function StatusPill({ active }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-2 py-1 text-[11px] font-semibold ${
        active
          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
          : "border-rose-500/30 bg-rose-500/10 text-rose-300"
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${active ? "bg-emerald-400" : "bg-rose-400"}`} />
      {active ? "Active" : "Inactive"}
    </span>
  );
}

function Ring({ percent }) {
  const r = 42;
  const circ = 2 * Math.PI * r;
  const offset = circ - (Math.min(100, Math.max(0, percent)) / 100) * circ;

  return (
    <div className="relative h-28 w-28 shrink-0">
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <defs>
          <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#34d399" />
            <stop offset="100%" stopColor="#3b82f6" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r={r} fill="none" stroke="#1c2940" strokeWidth="9" />
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke="url(#ringGrad)"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 800ms ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold text-white">{percent}%</span>
        <span className="text-[10px] uppercase tracking-wider text-slate-500">active</span>
      </div>
    </div>
  );
}

const noticeTones = {
  success: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  error: "border-rose-500/30 bg-rose-500/10 text-rose-300",
};

function Notice({ tone, children, onClose, action }) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-5 py-3.5 text-sm ${noticeTones[tone]}`}
    >
      <span className="min-w-0 flex-1 break-words">{children}</span>
      <div className="flex items-center gap-2">
        {action}
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Dismiss"
            className="text-slate-400 transition hover:text-white"
          >
            <Icon type="close" size={16} />
          </button>
        )}
      </div>
    </div>
  );
}

function SelectBox({ id, label, value, onChange, children, className = "" }) {
  return (
    <div className={`relative ${className}`}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={selectClasses}>
        {children}
      </select>
      <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">
        <Icon type="down" size={14} />
      </span>
    </div>
  );
}

/* =========================
   PAGE
========================= */

export default function EmployeesPage() {
  const initialSnap = workspaceStore.getSnapshot("employees");
  const [employees, setEmployees] = useState(() =>
    Array.isArray(initialSnap?.data) ? initialSnap.data : []
  );
  const [loading, setLoading] = useState(() => !initialSnap);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("name");
  const [view, setView] = useState(readView);

  // { employee, action: "activate" | "deactivate" }
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [busyId, setBusyId] = useState("");

  // Detail drawer
  const [selectedId, setSelectedId] = useState(null);
  const [copied, setCopied] = useState(false);

  const searchRef = useRef(null);
  const currentUserId = getCurrentUserId();

  /* LOAD EMPLOYEES */

  const loadEmployees = useCallback(
    async ({ force = false, silent = false } = {}) => {
      await Promise.resolve();
      if (!silent) setLoading(true);
      setError("");

      try {
        const list = await workspaceStore.loadEmployees({ force });
        setEmployees(Array.isArray(list) ? list : []);
      } catch (err) {
        console.error("Load employees error:", err);
        setError(err.response?.data?.message || err.message || "Unable to load employees.");
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    const snap = workspaceStore.getSnapshot("employees");
    if (!snap || snap.isStale) {
      const id = setTimeout(() => {
        void loadEmployees({ silent: Boolean(snap) });
      }, 0);
      return () => clearTimeout(id);
    }
  }, [loadEmployees]);

  useEffect(() => {
    if (!success) return undefined;
    const timer = setTimeout(() => setSuccess(""), 5000);
    return () => clearTimeout(timer);
  }, [success]);

  // Remember grid/table choice
  useEffect(() => {
    try {
      localStorage.setItem(VIEW_KEY, view);
    } catch {
      /* ignore */
    }
  }, [view]);

  // Keyboard: "/" focuses search, Escape closes drawer
  useEffect(() => {
    const onKey = (e) => {
      const typing = ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName);
      if (e.key === "/" && !typing) {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === "Escape" && !confirmTarget) setSelectedId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [confirmTarget]);

  // Admin can activate or deactivate anyone except their own account
  const canToggle = (employee) => employee.user_id !== currentUserId;

  /* STATS */

  const stats = useMemo(() => {
    const active = employees.filter(isActive).length;
    const monthAgo = Date.now() - 30 * 86400000;
    const recent = employees.filter((e) => {
      const t = new Date(e.created_at).getTime();
      return !Number.isNaN(t) && t >= monthAgo;
    }).length;

    const roles = {};
    employees.forEach((e) => {
      const r = e.role || "EMPLOYEE";
      roles[r] = (roles[r] || 0) + 1;
    });

    return {
      ALL: employees.length,
      ACTIVE: active,
      INACTIVE: employees.length - active,
      recent,
      percent: employees.length ? Math.round((active / employees.length) * 100) : 0,
      roles: Object.entries(roles).sort((a, b) => b[1] - a[1]),
    };
  }, [employees]);

  const newest = useMemo(
    () =>
      [...employees]
        .filter((e) => e.created_at)
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        .slice(0, 5),
    [employees]
  );

  /* FILTER + SORT */

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    const list = employees.filter((employee) => {
      const matchesSearch =
        !q ||
        employee.name?.toLowerCase().includes(q) ||
        employee.email?.toLowerCase().includes(q);
      const matchesRole = roleFilter === "ALL" || employee.role === roleFilter;
      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" ? isActive(employee) : !isActive(employee));
      return matchesSearch && matchesRole && matchesStatus;
    });

    const time = (e) => new Date(e.created_at).getTime() || 0;
    const nameOf = (e) => (e.name || e.email || "").toLowerCase();

    return list.sort((a, b) => {
      if (sortBy === "newest") return time(b) - time(a);
      if (sortBy === "oldest") return time(a) - time(b);
      if (sortBy === "role")
        return (a.role || "").localeCompare(b.role || "") || nameOf(a).localeCompare(nameOf(b));
      return nameOf(a).localeCompare(nameOf(b));
    });
  }, [employees, search, roleFilter, statusFilter, sortBy]);

  const roleOptions = useMemo(
    () => [...new Set(employees.map((e) => e.role).filter(Boolean))],
    [employees]
  );

  const filtersActive = search.trim() !== "" || roleFilter !== "ALL" || statusFilter !== "ALL";

  const clearFilters = () => {
    setSearch("");
    setRoleFilter("ALL");
    setStatusFilter("ALL");
  };

  const selected = selectedId ? employees.find((e) => e.user_id === selectedId) : null;

  /* EXPORT CSV */

  const exportCsv = () => {
    const header = ["Name", "Email", "Role", "Status", "Joined"];
    const rows = filtered.map((e) => [
      e.name || "",
      e.email || "",
      formatRole(e.role),
      isActive(e) ? "Active" : "Inactive",
      formatDate(e.created_at),
    ]);
    const csv = [header, ...rows].map((r) => r.map(csvCell).join(",")).join("\n");

    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `employees-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyEmail = (email) =>
    navigator.clipboard?.writeText(email).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });

  /* ACTIVATE / DEACTIVATE */

  const handleConfirm = async () => {
    if (!confirmTarget) return;

    const { employee, action } = confirmTarget;
    const isDeactivate = action === "deactivate";

    setBusyId(employee.user_id);
    setError("");
    setSuccess("");

    try {
      if (isDeactivate) {
        await deactivateEmployee(employee.user_id);
      } else {
        await activateEmployee(employee.user_id);
      }

      setConfirmTarget(null);
      setSuccess(
        `${employee.name || employee.email} has been ${
          isDeactivate ? "deactivated" : "activated"
        } successfully.`
      );

      workspaceStore.invalidate(["employees", "dashboard"]);
      clearAxiosGetCache();
      await loadEmployees({ force: true, silent: true });
    } catch (err) {
      console.error(`${action} error:`, err);
      setError(err.response?.data?.message || err.message || `Unable to ${action} this employee.`);
      setConfirmTarget(null);
    } finally {
      setBusyId("");
    }
  };

  const askToggle = (employee) =>
    setConfirmTarget({ employee, action: isActive(employee) ? "deactivate" : "activate" });

  const renderAction = (employee, full = false) => {
    if (!canToggle(employee)) {
      return <span className="text-xs text-slate-600">—</span>;
    }

    const active = isActive(employee);
    const busy = busyId === employee.user_id;

    return (
      <button
        type="button"
        disabled={busy}
        onClick={(e) => {
          e.stopPropagation();
          askToggle(employee);
        }}
        className={`inline-flex h-9 items-center justify-center whitespace-nowrap rounded-lg border px-3 text-xs font-semibold transition disabled:opacity-50 ${
          full ? "w-full" : ""
        } ${
          active
            ? "border-rose-500/30 text-rose-300 hover:bg-rose-500/10"
            : "border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/10"
        }`}
      >
        {busy ? "Working..." : active ? "Deactivate" : "Activate"}
      </button>
    );
  };

  const confirmIsDeactivate = confirmTarget?.action === "deactivate";
  const confirmEmployee = confirmTarget?.employee;
  const confirmBusy = confirmEmployee && busyId === confirmEmployee.user_id;

  /* =========================
     RENDER
  ========================= */

  return (
    // No extra padding here: DashboardLayout already pads the content area
    <div className="min-w-0 w-full space-y-6 text-slate-100">
      {/* HEADER */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#3b82f6]">
            Workspace / Manage
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight text-white">Employees</h1>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2 py-1 text-[11px] font-semibold text-amber-300">
              <Icon type="lock" size={12} />
              Admin only
            </span>
          </div>
          <p className="mt-2 text-sm text-slate-400">
            People in your organization. Activate or deactivate access at any time.
          </p>
        </div>

        <div className="flex w-full flex-col gap-3 sm:flex-row lg:w-auto">
          <div className="relative w-full sm:w-80">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">
              <Icon type="search" size={17} />
            </span>
            <label htmlFor="employee-search" className="sr-only">
              Search employees
            </label>
            <input
              ref={searchRef}
              id="employee-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or email..."
              className="h-12 w-full rounded-xl border border-[#243049] bg-[#0f1729] pl-11 pr-12 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500"
            />
            <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-md border border-[#2a3656] bg-[#141f36] px-1.5 py-0.5 font-mono text-[11px] text-slate-500 sm:block">
              /
            </kbd>
          </div>

          <button
            type="button"
            onClick={exportCsv}
            disabled={loading || filtered.length === 0}
            className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#1d5cff] px-5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-[#2f6bff] focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Icon type="download" size={17} />
            Export CSV
          </button>
        </div>
      </div>

      {/* NOTICES */}
      {success && (
        <Notice tone="success" onClose={() => setSuccess("")}>
          {success}
        </Notice>
      )}

      {error && (
        <Notice
          tone="error"
          onClose={() => setError("")}
          action={
            <button
              type="button"
              onClick={loadEmployees}
              className="rounded-lg border border-rose-400/40 px-3 py-1.5 text-xs font-semibold hover:bg-rose-500/10"
            >
              Retry
            </button>
          }
        >
          {error}
        </Notice>
      )}

      {/* INSIGHTS */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-5">
        {/* Workforce health */}
        <section className="relative overflow-hidden rounded-2xl border border-[#24345a] bg-gradient-to-br from-[#13224a] via-[#0f1a2e] to-[#0f1a2e] p-6 xl:col-span-3">
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-blue-500/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 left-10 h-48 w-48 rounded-full bg-emerald-500/10 blur-3xl" />

          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
            {loading ? (
              <SkeletonBlock className="h-28 w-28 rounded-full" />
            ) : (
              <Ring percent={stats.percent} />
            )}

            <div className="min-w-0 flex-1">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-300">
                <Icon type="sparkle" size={13} />
                Workforce health
              </p>
              <h2 className="mt-2 text-xl font-bold text-white">
                {loading
                  ? "Loading your team..."
                  : `${stats.ACTIVE} of ${stats.ALL} people have access`}
              </h2>

              <div className="mt-4 grid grid-cols-3 gap-3">
                {[
                  ["Total", stats.ALL, "text-white"],
                  ["Active", stats.ACTIVE, "text-emerald-300"],
                  ["Inactive", stats.INACTIVE, "text-rose-300"],
                ].map(([label, value, color]) => (
                  <div
                    key={label}
                    className="rounded-xl border border-white/5 bg-white/[0.03] px-3 py-2.5"
                  >
                    <p className="text-[11px] text-slate-500">{label}</p>
                    {loading ? (
                      <SkeletonBlock className="mt-1 h-6 w-8" />
                    ) : (
                      <p className={`text-xl font-bold ${color}`}>{value}</p>
                    )}
                  </div>
                ))}
              </div>

              {!loading && stats.recent > 0 && (
                <p className="mt-3 text-xs text-slate-400">
                  <span className="font-semibold text-emerald-300">+{stats.recent}</span> joined in
                  the last 30 days
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Role mix + newest */}
        <section className={`${cardClasses} p-6 xl:col-span-2`}>
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">Team composition</h2>
            <span className="text-xs text-slate-500">by role</span>
          </div>

          {loading ? (
            <div className="mt-4 space-y-3">
              <SkeletonBlock className="h-2.5 w-full rounded-full" />
              <SkeletonBlock className="h-4 w-2/3" />
            </div>
          ) : stats.ALL === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No data yet.</p>
          ) : (
            <>
              <div className="mt-4 flex h-2.5 overflow-hidden rounded-full bg-[#1c2940]">
                {stats.roles.map(([role, count]) => (
                  <div
                    key={role}
                    className={roleMeta(role).bar}
                    style={{ width: `${(count / stats.ALL) * 100}%` }}
                    title={`${formatRole(role)}: ${count}`}
                  />
                ))}
              </div>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
                {stats.roles.map(([role, count]) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setRoleFilter(roleFilter === role ? "ALL" : role)}
                    className={`inline-flex items-center gap-2 text-xs transition ${
                      roleFilter === role ? "text-white" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    <span className={`h-2 w-2 rounded-full ${roleMeta(role).bar}`} />
                    {formatRole(role)}
                    <span className="font-semibold text-slate-300">{count}</span>
                  </button>
                ))}
              </div>
            </>
          )}

          <div className="mt-5 border-t border-[#1e2a44] pt-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Recently joined
            </p>
            {loading ? (
              <div className="mt-3 flex -space-x-2">
                {[1, 2, 3, 4].map((i) => (
                  <SkeletonBlock key={i} className="h-9 w-9 rounded-full" />
                ))}
              </div>
            ) : newest.length === 0 ? (
              <p className="mt-2 text-sm text-slate-500">—</p>
            ) : (
              <div className="mt-3 flex items-center gap-3">
                <div className="flex -space-x-2">
                  {newest.map((e) => (
                    <button
                      key={e.user_id}
                      type="button"
                      onClick={() => setSelectedId(e.user_id)}
                      title={`${e.name || e.email} · ${relativeTime(e.created_at)}`}
                      className="rounded-full ring-2 ring-[#0f1a2e] transition hover:z-10 hover:-translate-y-0.5"
                    >
                      <Avatar name={e.name || e.email} />
                    </button>
                  ))}
                </div>
                <p className="min-w-0 truncate text-xs text-slate-400">
                  Latest:{" "}
                  <span className="text-slate-200">{newest[0].name || newest[0].email}</span>{" "}
                  · {relativeTime(newest[0].created_at)}
                </p>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* TOOLBAR: tabs + filters + view toggle */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Filter by status"
          className={`${cardClasses} inline-flex max-w-full gap-1 self-start overflow-x-auto rounded-xl p-1.5`}
        >
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatusFilter(tab.value)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-blue-400/50 ${
                  active
                    ? "bg-[#1d5cff] text-white shadow-lg shadow-blue-600/20"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {tab.label}
                <span
                  className={`rounded-md px-1.5 text-xs ${
                    active ? "bg-white/20" : "bg-[#1a2640] text-slate-400"
                  }`}
                >
                  {stats[tab.value]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <SelectBox
            id="filter-role"
            label="Filter by role"
            value={roleFilter}
            onChange={setRoleFilter}
            className="sm:w-44"
          >
            <option value="ALL">All roles</option>
            {roleOptions.map((role) => (
              <option key={role} value={role}>
                {formatRole(role)}
              </option>
            ))}
          </SelectBox>

          <SelectBox
            id="sort-employees"
            label="Sort employees"
            value={sortBy}
            onChange={setSortBy}
            className="sm:w-44"
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </SelectBox>

          <div
            className={`${cardClasses} inline-flex shrink-0 gap-1 self-start rounded-xl p-1`}
            role="group"
            aria-label="Layout"
          >
            {[
              ["table", "list", "Table view"],
              ["grid", "grid", "Card view"],
            ].map(([value, icon, label]) => (
              <button
                key={value}
                type="button"
                title={label}
                aria-label={label}
                aria-pressed={view === value}
                onClick={() => setView(value)}
                className={`flex h-9 w-9 items-center justify-center rounded-lg transition ${
                  view === value ? "bg-[#1d5cff] text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                <Icon type={icon} size={16} />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* EMPLOYEE LIST */}
      <section className={`${cardClasses} overflow-hidden`}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1e2a44] px-5 py-5">
          <div>
            <h2 className="text-lg font-semibold text-white">
              {statusFilter === "ALL" ? "All employees" : `${formatRole(statusFilter)} employees`}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Showing {filtered.length} of {employees.length} · click anyone for details
            </p>
          </div>

          {filtersActive && (
            <button
              type="button"
              onClick={clearFilters}
              className="rounded-lg px-3 py-2 text-xs font-medium text-blue-400 hover:text-blue-300"
            >
              Clear filters
            </button>
          )}
        </div>

        {loading ? (
          <div className="divide-y divide-[#1a2640]">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center gap-4 px-5 py-4">
                <SkeletonBlock className="h-9 w-9 shrink-0 rounded-full" />
                <SkeletonBlock className="h-4 flex-1" />
                <SkeletonBlock className="hidden h-7 w-20 lg:block" />
                <SkeletonBlock className="hidden h-7 w-20 lg:block" />
                <SkeletonBlock className="h-9 w-24" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
              <Icon type="users" size={22} />
            </div>
            <h3 className="text-base font-semibold text-white">
              {employees.length === 0 ? "No employees yet" : "No matching employees"}
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              {employees.length === 0
                ? "No employees found in your organization."
                : "Try a different search or clear your filters."}
            </p>
          </div>
        ) : view === "grid" ? (
          /* CARD GRID */
          <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:p-5 xl:grid-cols-3 2xl:grid-cols-4">
            {filtered.map((employee) => {
              const active = isActive(employee);
              const isSelf = employee.user_id === currentUserId;

              return (
                <article
                  key={employee.user_id}
                  onClick={() => setSelectedId(employee.user_id)}
                  className="group relative cursor-pointer overflow-hidden rounded-2xl border border-[#1e2a44] bg-[#0c1528] p-5 transition hover:-translate-y-0.5 hover:border-blue-500/40 hover:shadow-xl hover:shadow-blue-900/20"
                >
                  <div
                    className="pointer-events-none absolute inset-x-0 top-0 h-16 opacity-60 transition group-hover:opacity-100"
                    style={{
                      background: `linear-gradient(180deg, ${colorFor(
                        employee.name || employee.email
                      )}22, transparent)`,
                    }}
                  />
                  <div className="relative flex items-start justify-between gap-3">
                    <Avatar name={employee.name || employee.email} active={active} size="lg" />
                    <StatusPill active={active} />
                  </div>

                  <div className="relative mt-4 min-w-0">
                    <p className="truncate font-semibold text-white">
                      {employee.name || "—"}
                      {isSelf && (
                        <span className="ml-1.5 text-[10px] font-medium text-slate-500">(you)</span>
                      )}
                    </p>
                    <p className="truncate text-xs text-slate-400">{employee.email}</p>
                  </div>

                  <div className="relative mt-4 flex items-center justify-between gap-2">
                    <RolePill role={employee.role} />
                    <span className="text-[11px] text-slate-500">
                      Joined {relativeTime(employee.created_at) || "—"}
                    </span>
                  </div>

                  <div className="relative mt-4 border-t border-[#1e2a44] pt-4">
                    {renderAction(employee, true)}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <>
            {/* DESKTOP TABLE */}
            <div className="hidden lg:block">
              <table className="w-full table-fixed text-left text-sm">
                <thead>
                  <tr className="border-b border-[#1e2a44] text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-3 font-semibold">Member</th>
                    <th className="w-[140px] px-3 py-3 font-semibold">Role</th>
                    <th className="w-[150px] px-3 py-3 font-semibold">Status</th>
                    <th className="hidden w-[150px] px-3 py-3 font-semibold xl:table-cell">
                      Joined
                    </th>
                    <th className="w-[170px] px-5 py-3 text-right font-semibold">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filtered.map((employee) => {
                    const active = isActive(employee);
                    const isSelf = employee.user_id === currentUserId;

                    return (
                      <tr
                        key={employee.user_id}
                        onClick={() => setSelectedId(employee.user_id)}
                        className="group cursor-pointer border-b border-[#1a2640] transition last:border-0 hover:bg-[#121e35]"
                      >
                        <td className="px-5 py-4">
                          <div className="flex min-w-0 items-center gap-3">
                            <Avatar name={employee.name || employee.email} active={active} />
                            <div className="min-w-0">
                              <p className="truncate font-medium text-white" title={employee.name}>
                                {employee.name || "—"}
                                {isSelf && (
                                  <span className="ml-1.5 text-[10px] font-medium text-slate-500">
                                    (you)
                                  </span>
                                )}
                              </p>
                              <p className="truncate text-xs text-slate-500" title={employee.email}>
                                {employee.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-3 py-4">
                          <RolePill role={employee.role} />
                        </td>

                        <td className="px-3 py-4">
                          <StatusPill active={active} />
                          {!active && employee.deactivated_at && (
                            <div className="mt-1 truncate text-[10px] text-slate-500">
                              since {formatDate(employee.deactivated_at)}
                            </div>
                          )}
                        </td>

                        <td className="hidden px-3 py-4 xl:table-cell">
                          <p className="text-xs text-slate-300">{formatDate(employee.created_at)}</p>
                          <p className="text-[11px] text-slate-500">
                            {relativeTime(employee.created_at)}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-2">
                            {renderAction(employee)}
                            <span className="text-slate-600 transition group-hover:translate-x-0.5 group-hover:text-slate-300">
                              <Icon type="chevron" size={16} />
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* MOBILE LIST */}
            <div className="divide-y divide-[#1a2640] lg:hidden">
              {filtered.map((employee) => {
                const active = isActive(employee);
                const isSelf = employee.user_id === currentUserId;

                return (
                  <article
                    key={employee.user_id}
                    onClick={() => setSelectedId(employee.user_id)}
                    className="cursor-pointer space-y-3 p-4 transition hover:bg-[#121e35]"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar name={employee.name || employee.email} active={active} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-white">
                          {employee.name || "—"}
                          {isSelf && (
                            <span className="ml-1.5 text-[10px] font-medium text-slate-500">
                              (you)
                            </span>
                          )}
                        </p>
                        <p className="truncate text-xs text-slate-400">{employee.email}</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <RolePill role={employee.role} />
                      <StatusPill active={active} />
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs text-slate-500">
                        {!active && employee.deactivated_at
                          ? `Inactive since ${formatDate(employee.deactivated_at)}`
                          : `Joined ${formatDate(employee.created_at)}`}
                      </span>
                      {renderAction(employee)}
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </section>

      {/* DETAIL DRAWER */}
      {selected && (
        <div className="fixed inset-0 z-40 flex justify-end">
          <button
            type="button"
            aria-label="Close details"
            onClick={() => setSelectedId(null)}
            className="absolute inset-0 cursor-default bg-black/60 backdrop-blur-[2px]"
          />

          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Employee details"
            className="relative flex h-full w-full max-w-md flex-col overflow-y-auto border-l border-[#263653] bg-[#0b1427] shadow-2xl"
          >
            <div
              className="relative h-32 shrink-0"
              style={{
                background: `radial-gradient(circle at 20% 0%, ${colorFor(
                  selected.name || selected.email
                )}66, transparent 60%), linear-gradient(135deg, #13224a, #0b1427)`,
              }}
            >
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label="Close"
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-black/20 text-slate-200 transition hover:bg-black/40"
              >
                <Icon type="close" size={16} />
              </button>
            </div>

            <div className="-mt-10 px-6">
              <Avatar name={selected.name || selected.email} active={isActive(selected)} size="xl" />
              <h2 className="mt-4 text-2xl font-bold text-white">
                {selected.name || "—"}
                {selected.user_id === currentUserId && (
                  <span className="ml-2 text-xs font-medium text-slate-500">(you)</span>
                )}
              </h2>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <RolePill role={selected.role} />
                <StatusPill active={isActive(selected)} />
              </div>
            </div>

            <div className="mt-6 space-y-3 px-6">
              <div className={`${cardClasses} flex items-center gap-3 rounded-xl p-4`}>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
                  <Icon type="mail" size={18} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Email
                  </p>
                  <p className="truncate text-sm text-white">{selected.email}</p>
                </div>
                <button
                  type="button"
                  onClick={() => copyEmail(selected.email)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition ${
                    copied
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                      : "border-[#293752] text-slate-300 hover:bg-[#1a2942]"
                  }`}
                >
                  <Icon type={copied ? "tick" : "copy"} size={13} />
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className={`${cardClasses} rounded-xl p-4`}>
                  <span className="text-violet-400">
                    <Icon type="shield" size={17} />
                  </span>
                  <p className="mt-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Role
                  </p>
                  <p className="text-sm font-medium text-white">{formatRole(selected.role)}</p>
                </div>
                <div className={`${cardClasses} rounded-xl p-4`}>
                  <span className="text-emerald-400">
                    <Icon type="calendar" size={17} />
                  </span>
                  <p className="mt-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Joined
                  </p>
                  <p className="text-sm font-medium text-white">{formatDate(selected.created_at)}</p>
                  <p className="text-[11px] text-slate-500">{relativeTime(selected.created_at)}</p>
                </div>
              </div>

              {!isActive(selected) && selected.deactivated_at && (
                <div className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-4 text-sm text-rose-300">
                  Access revoked on {formatDate(selected.deactivated_at)}.
                </div>
              )}

              {selected.user_id && (
                <div className={`${cardClasses} rounded-xl p-4`}>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    User ID
                  </p>
                  <p className="mt-1 break-all font-mono text-xs text-slate-400">{selected.user_id}</p>
                </div>
              )}
            </div>

            <div className="mt-auto border-t border-[#1e2a44] p-6">
              {canToggle(selected) ? (
                renderAction(selected, true)
              ) : (
                <p className="text-center text-xs text-slate-500">
                  You can't change access for your own account.
                </p>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* CONFIRMATION MODAL */}
      {confirmTarget && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
          <button
            type="button"
            aria-label="Close dialog"
            onClick={() => !confirmBusy && setConfirmTarget(null)}
            className="absolute inset-0 cursor-default bg-black/70"
          />

          <div
            role="dialog"
            aria-modal="true"
            className="relative w-full max-w-md rounded-t-2xl border border-[#263653] bg-[#0b1427] p-6 shadow-2xl sm:rounded-2xl"
          >
            <div className="flex items-start gap-4">
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                  confirmIsDeactivate
                    ? "bg-rose-500/10 text-rose-400"
                    : "bg-emerald-500/10 text-emerald-400"
                }`}
              >
                <Icon type={confirmIsDeactivate ? "warning" : "check"} size={20} />
              </span>

              <div className="min-w-0">
                <h3 className="text-lg font-semibold text-white">
                  {confirmIsDeactivate ? "Deactivate employee?" : "Activate employee?"}
                </h3>
                <p className="mt-2 break-words text-sm leading-relaxed text-slate-400">
                  <span className="font-semibold text-white">
                    {confirmEmployee.name || confirmEmployee.email}
                  </span>{" "}
                  {confirmIsDeactivate
                    ? "will no longer be able to sign in or use the application."
                    : "will be able to sign in and use the application again."}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-3 border-t border-[#293752] pt-5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setConfirmTarget(null)}
                disabled={confirmBusy}
                className="rounded-xl border border-[#34435e] px-5 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-[#1a2942] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleConfirm}
                disabled={confirmBusy}
                className={`rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${
                  confirmIsDeactivate
                    ? "bg-rose-600 hover:bg-rose-500"
                    : "bg-emerald-600 hover:bg-emerald-500"
                }`}
              >
                {confirmBusy
                  ? confirmIsDeactivate
                    ? "Deactivating..."
                    : "Activating..."
                  : confirmIsDeactivate
                    ? "Deactivate"
                    : "Activate"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
