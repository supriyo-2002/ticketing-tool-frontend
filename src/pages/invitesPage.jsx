import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { tokenStorage } from "../utils/tokenStorage";
import { workspaceStore } from "../services/workspaceStore";
import { clearAxiosGetCache } from "../api/axiosInstance";

/* =========================
   API CONFIG
========================= */

const API = (
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  ""
).replace(/\/+$/, "");

const INVITE_PATH = "/api/auth/invite";

const inviteItemPath = (id) => `${INVITE_PATH}/${encodeURIComponent(id)}`;

/* =========================
   STATIC OPTIONS
========================= */

const ROLES = [
  { value: "EMPLOYEE", label: "Employee" },
  { value: "ADMIN", label: "Admin" },
];

const roleBadge = {
  ADMIN: "border-blue-500/30 bg-blue-500/10 text-blue-300",
  EMPLOYEE: "border-slate-500/30 bg-slate-500/10 text-slate-300",
};

const STATUSES = [
  {
    value: "Pending",
    badge: "border-amber-500/30 bg-amber-500/10 text-amber-300",
    dot: "bg-amber-400",
  },
  {
    value: "Accepted",
    badge: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    dot: "bg-emerald-400",
  },
  {
    value: "Expired",
    badge: "border-rose-500/30 bg-rose-500/10 text-rose-300",
    dot: "bg-rose-400",
  },
];

const statusStyle = (value) =>
  STATUSES.find((s) => s.value === value) ?? STATUSES[0];

const DATE_RANGES = [
  { value: "all", label: "All time", days: null },
  { value: "7", label: "Last 7 days", days: 7 },
  { value: "30", label: "Last 30 days", days: 30 },
  { value: "90", label: "Last 90 days", days: 90 },
];

const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "email", label: "Email A–Z" },
];

const STATUS_TABS = ["All", ...STATUSES.map((s) => s.value)];

/* =========================
   HELPERS
========================= */

const avatarColors = [
  "#4a7cff",
  "#f5a623",
  "#2ecf8e",
  "#a78bfa",
  "#fb7185",
  "#38bdf8",
];

const colorFor = (text = "") => {
  let sum = 0;
  for (const ch of text) sum += ch.charCodeAt(0);
  return avatarColors[sum % avatarColors.length];
};

const initials = (email = "") => email.slice(0, 2).toUpperCase();

const formatTime = (d) => {
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const expiryNote = (invite) => {
  if (invite.status === "Accepted" || !invite.expiresAt) return "";

  const diff = new Date(invite.expiresAt).getTime() - Date.now();
  if (Number.isNaN(diff)) return "";

  const days = Math.ceil(Math.abs(diff) / 86400000);

  if (diff >= 0) {
    return days <= 1 ? "Expires today" : `Expires in ${days} days`;
  }

  return `Expired ${days} ${days === 1 ? "day" : "days"} ago`;
};

const findList = (value) => {
  if (Array.isArray(value)) return value;
  if (!value || typeof value !== "object") return [];

  for (const key of Object.keys(value)) {
    const found = findList(value[key]);
    if (found.length) return found;
  }

  return [];
};

const normalizeStatus = (raw) => {
  const key = String(raw ?? "").toLowerCase();

  if (key.includes("accept")) return "Accepted";

  if (
    key.includes("expire") ||
    key.includes("revoke") ||
    key.includes("cancel")
  ) {
    return "Expired";
  }

  return "Pending";
};

const toInvite = (raw) => {
  const expiresAt = raw.expires_at ?? null;
  let status = normalizeStatus(raw.status);

  if (
    status === "Pending" &&
    expiresAt &&
    new Date(expiresAt).getTime() < Date.now()
  ) {
    status = "Expired";
  }

  return {
    id: raw.invite_id ?? raw.invitation_id ?? raw.id ?? raw.email,
    email: raw.email ?? "",
    role: String(raw.role ?? "EMPLOYEE").toUpperCase(),
    status,
    sentAt: raw.created_at ?? null,
    expiresAt,
    acceptedAt: raw.accepted_at ?? null,
    resendCount: raw.resend_count ?? 0,
  };
};

const getToken = () =>
  tokenStorage.getAccessToken?.() ||
  localStorage.getItem("access_token") ||
  localStorage.getItem("token");

const currentRole = () =>
  String(
    tokenStorage.getUser?.()?.role ?? tokenStorage.getUser?.()?.user_role ?? ""
  ).toUpperCase();

const apiMessage = (data, status) => {
  const main =
    data.message ||
    (typeof data.error === "string" ? data.error : data.error?.message) ||
    `The request failed (HTTP ${status}).`;

  const detail = [
    typeof data.error === "string" ? data.error : data.error?.message,
    data.details,
    data.detail,
    data.reason,
    data.supabase_error,
    data.supabaseError,
  ].find((v) => typeof v === "string" && v && v !== main);

  return detail ? `${main} (${detail})` : main;
};

async function request(path, { method = "GET", body } = {}) {
  if (!API) {
    throw new Error("API URL is missing. Please check your frontend .env file.");
  }

  const token = getToken();

  if (!token) {
    const err = new Error("No access token found. Please sign in again.");
    err.status = 401;
    throw err;
  }

  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  let data = {};

  if (text.trim()) {
    try {
      data = JSON.parse(text);
    } catch {
      if (!res.ok) {
        const err = new Error(`The request failed (HTTP ${res.status}).`);
        err.status = res.status;
        throw err;
      }
    }
  }

  if (res.status === 401) {
    const err = new Error("Session expired. Please sign in again.");
    err.status = 401;
    throw err;
  }

  if (!res.ok || data.success === false) {
    console.error(`[API] ${method} ${path} -> HTTP ${res.status}`, data);

    const err = new Error(apiMessage(data, res.status));
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data;
}

/* =========================
   STYLE TOKENS (match Tickets page)
========================= */

const cardClasses = "rounded-2xl border border-[#1e2a44] bg-[#0f1a2e]";

const inputClasses =
  "w-full rounded-xl border border-[#243049] bg-[#0f1729] px-4 py-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30";

const selectClasses =
  "h-11 w-full appearance-none rounded-xl border border-[#243049] bg-[#0f1729] px-4 pr-10 text-sm text-slate-200 outline-none transition focus:border-blue-500";

const labelClasses = "mb-2 block text-xs font-semibold text-slate-400";

const primaryButton =
  "inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#1d5cff] px-5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-[#2f6bff] focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:cursor-not-allowed disabled:opacity-60";

/* =========================
   ICONS
========================= */

function Icon({ type, size = 18 }) {
  const common = {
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

  switch (type) {
    case "search":
      return (
        <svg {...common}>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      );
    case "plus":
      return (
        <svg {...common}>
          <path d="M12 5v14M5 12h14" />
        </svg>
      );
    case "mail":
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m3 7 9 6 9-6" />
        </svg>
      );
    case "clock":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      );
    case "check":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="m8 12 3 3 5-6" />
        </svg>
      );
    case "expired":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="m9 9 6 6M15 9l-6 6" />
        </svg>
      );
    case "view":
      return (
        <svg {...common}>
          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );
    case "close":
      return (
        <svg {...common}>
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <path d="M3 6h18" />
          <path d="M8 6V4h8v2" />
          <path d="m19 6-1 14H6L5 6" />
          <path d="M10 11v5M14 11v5" />
        </svg>
      );
  }
}

/* =========================
   SKELETON
========================= */

function SkeletonBlock({ className = "", style = {} }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-[#1c2940] ${className}`}
      style={style}
    />
  );
}

function InvitationPageSkeleton() {
  return (
    <div className="min-w-0 w-full space-y-6 text-slate-100">
      <PageHeader search="" onSearch={() => {}} disabled />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className={`${cardClasses} p-5 sm:p-6`}>
            <div className="flex items-start justify-between">
              <SkeletonBlock className="h-4 w-28" />
              <SkeletonBlock className="h-11 w-11 rounded-xl" />
            </div>
            <div className="mt-4 flex items-end justify-between">
              <SkeletonBlock className="h-8 w-10" />
              <SkeletonBlock className="h-3 w-24" />
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <SkeletonBlock className="h-12 w-full rounded-xl sm:w-96" />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:w-[540px]">
          {[1, 2, 3].map((i) => (
            <SkeletonBlock key={i} className="h-11 rounded-xl" />
          ))}
        </div>
      </div>

      <section className={`${cardClasses} overflow-hidden`}>
        <div className="flex items-center justify-between border-b border-[#1e2a44] px-5 py-5">
          <div className="space-y-2">
            <SkeletonBlock className="h-5 w-36" />
            <SkeletonBlock className="h-3 w-52 max-w-full" />
          </div>
          <SkeletonBlock className="h-9 w-24 rounded-lg" />
        </div>

        <div className="divide-y divide-[#1a2640]">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center gap-4 px-5 py-4">
              <SkeletonBlock className="h-9 w-9 shrink-0 rounded-full" />
              <SkeletonBlock className="h-4 flex-1" />
              <SkeletonBlock className="hidden h-7 w-20 md:block" />
              <SkeletonBlock className="hidden h-7 w-20 md:block" />
              <SkeletonBlock className="h-9 w-20" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* =========================
   SMALL COMPONENTS
========================= */

function PageHeader({ search, onSearch, onInvite, isAdmin, disabled }) {
  return (
    <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#3b82f6]">
          Workspace / Manage
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-white">
          Invitations
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Invite teammates and track who has joined your organization.
        </p>
      </div>

      <div className="flex w-full flex-col gap-3 sm:flex-row lg:w-auto">
        <div className="relative w-full sm:w-80">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">
            <Icon type="search" size={17} />
          </span>
          <label htmlFor="invite-search" className="sr-only">
            Search invitations
          </label>
          <input
            id="invite-search"
            type="search"
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            disabled={disabled}
            placeholder="Search invitations..."
            className="h-12 w-full rounded-xl border border-[#243049] bg-[#0f1729] pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500 disabled:opacity-70"
          />
        </div>

        {(isAdmin || disabled) && (
          <button
            type="button"
            onClick={onInvite}
            disabled={disabled}
            className={primaryButton}
          >
            <Icon type="plus" size={18} />
            New invitation
          </button>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, caption, icon, tone }) {
  return (
    <div className={`${cardClasses} p-5 sm:p-6`}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-slate-400">{label}</p>
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tone}`}
        >
          <Icon type={icon} size={19} />
        </span>
      </div>
      <div className="mt-4 flex items-end justify-between gap-3">
        <p className="text-3xl font-bold text-white">{value}</p>
        <p className="text-right text-xs text-slate-500">{caption}</p>
      </div>
    </div>
  );
}

const noticeTones = {
  neutral: "border-[#243049] bg-[#0f1a2e] text-slate-200",
  success: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  error: "border-rose-500/30 bg-rose-500/10 text-rose-300",
};

function Notice({ tone = "neutral", children, onClose, action }) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-5 py-3.5 text-sm ${noticeTones[tone]}`}
    >
      <span className="min-w-0 flex-1">{children}</span>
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

function ActionButton({ type, label, onClick, disabled, busy, danger, showLabel }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-[#293752] text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${
        showLabel ? "flex-1 px-3" : "w-9"
      } ${
        danger
          ? "text-rose-300 hover:border-rose-500/50 hover:bg-rose-500/10"
          : "text-slate-300 hover:border-blue-500/50 hover:bg-[#1a2942]"
      }`}
    >
      {busy ? (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-500 border-t-white" />
      ) : (
        <Icon type={type} size={16} />
      )}
      {showLabel && label}
    </button>
  );
}

function RoleBadge({ role }) {
  return (
    <span
      className={`rounded-lg border px-2 py-1 text-[11px] font-semibold ${
        roleBadge[role] || roleBadge.EMPLOYEE
      }`}
    >
      {role === "ADMIN" ? "Admin" : "Employee"}
    </span>
  );
}

function StatusPill({ status }) {
  const style = statusStyle(status);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] font-semibold ${style.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {status}
    </span>
  );
}

function Avatar({ email }) {
  return (
    <span
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-[#08101e]"
      style={{ backgroundColor: colorFor(email) }}
    >
      {initials(email)}
    </span>
  );
}

function Modal({ title, subtitle, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-black/70"
      />

      <div
        role="dialog"
        aria-modal="true"
        className="relative max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-t-2xl border border-[#263653] bg-[#0b1427] p-5 shadow-2xl sm:rounded-2xl sm:p-6"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="break-words text-lg font-semibold text-white">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-1 text-xs text-slate-400">{subtitle}</p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#293752] text-slate-300 transition hover:bg-[#1a2942]"
          >
            <Icon type="close" size={15} />
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}

function SelectBox({ id, label, value, onChange, options }) {
  return (
    <div className="relative">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>

      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={selectClasses}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>

      <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs text-slate-400">
        ⌄
      </span>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div className="min-w-0">
      <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wider text-slate-500">
        {label}
      </p>
      <div className="break-words text-sm text-slate-200">{children}</div>
    </div>
  );
}

/* =========================
   PAGE
========================= */

export default function InvitesPage() {
  const navigate = useNavigate();
  const isAdmin = useMemo(() => currentRole() === "ADMIN", []);
  const initialInvitesSnap = isAdmin
    ? workspaceStore.getSnapshot("invites")
    : null;

  // DATA
  const [invites, setInvites] = useState(() =>
    initialInvitesSnap?.data
      ? findList(initialInvitesSnap.data)
          .map(toInvite)
          .filter((i) => i.email)
      : []
  );
  const [loading, setLoading] = useState(
    () => isAdmin && !initialInvitesSnap
  );
  const [loadError, setLoadError] = useState("");

  // INVITATION FORM
  const [showForm, setShowForm] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("EMPLOYEE");
  const [sending, setSending] = useState(false);
  const [formError, setFormError] = useState("");

  // MESSAGES AND MODALS
  const [success, setSuccess] = useState("");
  const [actionError, setActionError] = useState("");
  const [modal, setModal] = useState(null);
  const [viewLoading, setViewLoading] = useState(false);
  const [busy, setBusy] = useState({ id: null, action: "" });

  // FILTERS
  const [statusFilter, setStatusFilter] = useState("All");
  const [roleFilter, setRoleFilter] = useState("all");
  const [rangeFilter, setRangeFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [search, setSearch] = useState("");

  const handleExpired = useCallback(() => {
    workspaceStore.clear();
    tokenStorage.clearSession?.();
    navigate("/", { replace: true });
  }, [navigate]);

  useEffect(() => {
    if (!success) return undefined;
    const timer = setTimeout(() => setSuccess(""), 5000);
    return () => clearTimeout(timer);
  }, [success]);

  /* LOAD INVITATIONS */

  const loadInvites = useCallback(
    async ({ force = false, silent = false } = {}) => {
      if (!isAdmin) return;
      await Promise.resolve();
      if (!silent) setLoading(true);
      setLoadError("");

      try {
        const body = await workspaceStore.loadInvites({ force });
        setInvites(
          findList(body)
            .map(toInvite)
            .filter((i) => i.email)
        );
      } catch (err) {
        if (err.status === 401 || err.response?.status === 401) {
          return handleExpired();
        }
        setLoadError(
          err.response?.data?.message ||
            err.message ||
            "Could not load invitations."
        );
      } finally {
        setLoading(false);
      }
    },
    [isAdmin, handleExpired]
  );

  useEffect(() => {
    if (!isAdmin) return;
    const snap = workspaceStore.getSnapshot("invites");
    if (!snap || snap.isStale) {
      const id = setTimeout(() => {
        void loadInvites({ silent: Boolean(snap) });
      }, 0);
      return () => clearTimeout(id);
    }
  }, [isAdmin, loadInvites]);

  /* SEND INVITATION */

  const openForm = () => {
    setEmail("");
    setRole("EMPLOYEE");
    setFormError("");
    setSuccess("");
    setActionError("");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setFormError("");
  };

  const sendInvite = async (e) => {
    e.preventDefault();
    setFormError("");
    setSuccess("");

    const cleanEmail = email.trim();

    if (!cleanEmail) {
      setFormError("Please enter an email address.");
      return;
    }

    setSending(true);

    try {
      const data = await request(INVITE_PATH, {
        method: "POST",
        body: { email: cleanEmail, role },
      });

      if (
        data.success !== true &&
        !data.invitation &&
        !data.data?.invitation
      ) {
        throw new Error(
          "The API returned a successful HTTP status, but did not confirm that the invitation was saved. Please verify with your API provider."
        );
      }

      setSuccess(`Invitation sent to ${cleanEmail}`);
      setShowForm(false);
      setEmail("");

      workspaceStore.invalidate(["invites"]);
      clearAxiosGetCache();
      await loadInvites({ silent: true, force: true });
    } catch (err) {
      if (err.status === 401) return handleExpired();
      setFormError(err.message || "Unable to send invitation. Please try again.");
    } finally {
      setSending(false);
    }
  };

  /* VIEW INVITATION */

  const closeModal = useCallback(() => {
    setModal(null);
    setActionError("");
  }, []);

  const openView = async (invite) => {
    setActionError("");
    setSuccess("");
    setModal({ type: "view", id: invite.id });
    setViewLoading(true);

    try {
      const body = await request(inviteItemPath(invite.id));
      const raw =
        body.data?.invitation ?? body.data ?? body.invitation ?? body;

      if (raw && raw.email) {
        const fresh = toInvite(raw);
        setInvites((list) =>
          list.map((i) =>
            i.id === invite.id ? { ...i, ...fresh, id: i.id } : i
          )
        );
      }
    } catch (err) {
      if (err.status === 401) handleExpired();
    } finally {
      setViewLoading(false);
    }
  };

  /* DELETE INVITATION */

  const openDelete = (invite) => {
    setActionError("");
    setSuccess("");
    setModal({ type: "delete", id: invite.id });
  };

  const confirmDelete = async (invite) => {
    if (!isAdmin || busy.id) return;

    if (!invite.id || invite.id === invite.email) {
      setActionError("Valid invitation ID not found.");
      return;
    }

    setActionError("");
    setBusy({ id: invite.id, action: "delete" });

    try {
      const data = await request(inviteItemPath(invite.id), {
        method: "DELETE",
      });

      setInvites((list) => list.filter((i) => i.id !== invite.id));
      setModal(null);
      setSuccess(
        data.message || `Invitation for ${invite.email} deleted successfully.`
      );

      workspaceStore.invalidate(["invites"]);
      clearAxiosGetCache();
      await loadInvites({ silent: true, force: true });
    } catch (err) {
      console.error("Delete invitation error:", err);
      if (err.status === 401) return handleExpired();
      setActionError(err.message || "Could not delete the invitation.");
    } finally {
      setBusy({ id: null, action: "" });
    }
  };

  /* FILTERING */

  const query = search.trim().toLowerCase();

  const visibleInvites = useMemo(() => {
    const days = DATE_RANGES.find((r) => r.value === rangeFilter)?.days;
    const cutoff = days ? Date.now() - days * 86400000 : null;
    const time = (i) => (i.sentAt ? new Date(i.sentAt).getTime() : 0);

    const list = invites.filter((i) => {
      if (statusFilter !== "All" && i.status !== statusFilter) return false;
      if (roleFilter !== "all" && i.role !== roleFilter) return false;
      if (cutoff && time(i) < cutoff) return false;
      if (!query) return true;

      return `${i.email} ${i.role} ${i.status}`.toLowerCase().includes(query);
    });

    return [...list].sort((a, b) =>
      sortBy === "email"
        ? a.email.localeCompare(b.email)
        : sortBy === "oldest"
          ? time(a) - time(b)
          : time(b) - time(a)
    );
  }, [invites, statusFilter, roleFilter, rangeFilter, sortBy, query]);

  const counts = useMemo(() => {
    const result = { All: invites.length };
    STATUSES.forEach((s) => {
      result[s.value] = 0;
    });
    invites.forEach((i) => {
      result[i.status] += 1;
    });
    return result;
  }, [invites]);

  const filtersActive =
    statusFilter !== "All" ||
    roleFilter !== "all" ||
    rangeFilter !== "all" ||
    query !== "";

  const clearFilters = () => {
    setStatusFilter("All");
    setRoleFilter("all");
    setRangeFilter("all");
    setSearch("");
  };

  const selected = modal ? invites.find((i) => i.id === modal.id) : null;
  const anyBusy = busy.id !== null;

  const rowActions = (invite, showLabel) => (
    <>
      <ActionButton
        type="view"
        label="View"
        showLabel={showLabel}
        onClick={() => openView(invite)}
      />

      {isAdmin && (
        <ActionButton
          type="delete"
          label="Delete"
          showLabel={showLabel}
          danger
          disabled={anyBusy}
          onClick={() => openDelete(invite)}
        />
      )}
    </>
  );

  /* =========================
     RENDER
  ========================= */

  if (loading) {
    return <InvitationPageSkeleton />;
  }

  return (
    <div className="min-w-0 w-full space-y-6 text-slate-100">
      {/* HEADER */}
      <PageHeader
        search={search}
        onSearch={setSearch}
        onInvite={openForm}
        isAdmin={isAdmin}
      />

      {/* NOTICES */}
      {!isAdmin && (
        <Notice>
          🔒 Only admins can view, send and delete invitations.
        </Notice>
      )}

      {success && (
        <Notice tone="success" onClose={() => setSuccess("")}>
          {success}
        </Notice>
      )}

      {actionError && !modal && (
        <Notice tone="error" onClose={() => setActionError("")}>
          {actionError}
        </Notice>
      )}

      {loadError && (
        <Notice
          tone="error"
          onClose={() => setLoadError("")}
          action={
            <button
              type="button"
              onClick={() => loadInvites()}
              className="rounded-lg border border-rose-400/40 px-3 py-1.5 text-xs font-semibold hover:bg-rose-500/10"
            >
              Try again
            </button>
          }
        >
          {loadError}
        </Notice>
      )}

      {/* STAT CARDS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total invitations"
          value={counts.All}
          caption="Across your organization"
          icon="mail"
          tone="bg-blue-500/10 text-blue-400"
        />
        <StatCard
          label="Pending"
          value={counts.Pending}
          caption="Waiting for a response"
          icon="clock"
          tone="bg-amber-500/10 text-amber-400"
        />
        <StatCard
          label="Accepted"
          value={counts.Accepted}
          caption="Joined the workspace"
          icon="check"
          tone="bg-emerald-500/10 text-emerald-400"
        />
        <StatCard
          label="Expired"
          value={counts.Expired}
          caption="Link no longer valid"
          icon="expired"
          tone="bg-rose-500/10 text-rose-400"
        />
      </div>

      {/* TABS + FILTERS */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Filter by status"
          className={`${cardClasses} inline-flex max-w-full gap-1 self-start overflow-x-auto rounded-xl p-1.5`}
        >
          {STATUS_TABS.map((value) => {
            const active = statusFilter === value;

            return (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatusFilter(value)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-blue-400/50 ${
                  active
                    ? "bg-[#1d5cff] text-white shadow-lg shadow-blue-600/20"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {value}
                <span
                  className={`rounded-md px-1.5 text-xs ${
                    active ? "bg-white/20" : "bg-[#1a2640] text-slate-400"
                  }`}
                >
                  {counts[value]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:w-[540px]">
          <SelectBox
            id="filter-role"
            label="Filter by role"
            value={roleFilter}
            onChange={setRoleFilter}
            options={[{ value: "all", label: "All roles" }, ...ROLES]}
          />
          <SelectBox
            id="filter-range"
            label="Filter by sent date"
            value={rangeFilter}
            onChange={setRangeFilter}
            options={DATE_RANGES}
          />
          <SelectBox
            id="filter-sort"
            label="Sort invitations"
            value={sortBy}
            onChange={setSortBy}
            options={SORTS}
          />
        </div>
      </div>

      {/* INVITATION LIST */}
      <section className={`${cardClasses} overflow-hidden`}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1e2a44] px-5 py-5">
          <div>
            <h2 className="text-lg font-semibold text-white">
              {statusFilter === "All"
                ? "All invitations"
                : `${statusFilter} invitations`}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              View or delete the invitations you've sent.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {filtersActive && (
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-lg px-3 py-2 text-xs font-medium text-blue-400 hover:text-blue-300"
              >
                Clear filters
              </button>
            )}
            <span className="rounded-lg border border-[#293752] px-3 py-2 text-xs text-slate-400">
              {visibleInvites.length} displayed
            </span>
          </div>
        </div>

        {visibleInvites.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
              <Icon type="mail" size={22} />
            </div>

            <h3 className="text-base font-semibold text-white">
              {invites.length === 0
                ? "No invitations yet"
                : "No matching invitations"}
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              {invites.length === 0
                ? isAdmin
                  ? "Invite your first teammate to get started."
                  : "Only admins can see the invitation history."
                : "Try a different search or clear your filters."}
            </p>

            {invites.length === 0 && isAdmin && (
              <button
                type="button"
                onClick={openForm}
                className={`${primaryButton} mt-5 h-11`}
              >
                <Icon type="plus" size={17} />
                New invitation
              </button>
            )}
          </div>
        ) : (
          <>
            {/* MOBILE CARDS */}
            <div className="divide-y divide-[#1a2640] md:hidden">
              {visibleInvites.map((inv) => (
                <article key={inv.id} className="space-y-3 p-4">
                  <div className="flex items-center gap-3">
                    <Avatar email={inv.email} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-white">
                        {inv.email.split("@")[0]}
                      </p>
                      <p className="truncate text-xs text-slate-400">
                        {inv.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <RoleBadge role={inv.role} />
                    <StatusPill status={inv.status} />
                  </div>

                  <div className="text-xs text-slate-500">
                    <p>Sent {inv.sentAt ? formatTime(inv.sentAt) : "—"}</p>
                    {expiryNote(inv) && (
                      <p className="mt-0.5">{expiryNote(inv)}</p>
                    )}
                  </div>

                  <div className="flex gap-2">{rowActions(inv, true)}</div>
                </article>
              ))}
            </div>

            {/* DESKTOP TABLE */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#1e2a44] text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-3 font-semibold">Email</th>
                    <th className="px-3 py-3 font-semibold">Role</th>
                    <th className="px-3 py-3 font-semibold">Status</th>
                    <th className="px-3 py-3 font-semibold">Sent</th>
                    <th className="px-5 py-3 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {visibleInvites.map((inv) => (
                    <tr
                      key={inv.id}
                      className="border-b border-[#1a2640] transition last:border-0 hover:bg-[#121e35]"
                    >
                      <td className="px-5 py-4">
                        <div className="flex min-w-0 items-center gap-3">
                          <Avatar email={inv.email} />
                          <div className="min-w-0">
                            <p className="max-w-[260px] truncate font-medium text-white">
                              {inv.email}
                            </p>
                            {expiryNote(inv) && (
                              <p className="text-xs text-slate-500">
                                {expiryNote(inv)}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-4">
                        <RoleBadge role={inv.role} />
                      </td>

                      <td className="px-3 py-4">
                        <StatusPill status={inv.status} />
                      </td>

                      <td className="whitespace-nowrap px-3 py-4 text-xs text-slate-500">
                        {inv.sentAt ? formatTime(inv.sentAt) : "—"}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          {rowActions(inv, false)}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      {/* INVITE MODAL */}
      {showForm && isAdmin && (
        <Modal
          title="Invite a teammate"
          subtitle="They'll get an email with a link to join your organization."
          onClose={closeForm}
        >
          <form onSubmit={sendInvite} className="space-y-5">
            {formError && (
              <p
                role="alert"
                className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-300"
              >
                {formError}
              </p>
            )}

            <div>
              <label htmlFor="invite-email" className={labelClasses}>
                Email address *
              </label>
              <input
                id="invite-email"
                type="email"
                required
                autoFocus
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setFormError("");
                }}
                placeholder="teammate@company.com"
                className={inputClasses}
              />
            </div>

            <div>
              <label htmlFor="invite-role" className={labelClasses}>
                Assign role
              </label>
              <div className="relative">
                <select
                  id="invite-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className={`${selectClasses} h-12`}
                >
                  {ROLES.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                  ⌄
                </span>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-[#293752] pt-5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeForm}
                className="rounded-xl border border-[#34435e] px-5 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-[#1a2942]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={sending}
                className={`${primaryButton} h-11`}
              >
                {sending ? "Sending..." : "Send invitation"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* VIEW POPUP */}
      {modal?.type === "view" && selected && (
        <Modal
          title={selected.email}
          subtitle="Invitation details"
          onClose={closeModal}
        >
          {viewLoading && (
            <p className="mb-3 text-xs text-slate-400">
              Refreshing details...
            </p>
          )}

          {actionError && (
            <p
              role="alert"
              className="mb-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-300"
            >
              {actionError}
            </p>
          )}

          <div className="mb-5 flex flex-wrap items-center gap-2">
            <RoleBadge role={selected.role} />
            <StatusPill status={selected.status} />
            {expiryNote(selected) && (
              <span className="text-xs text-slate-500">
                {expiryNote(selected)}
              </span>
            )}
          </div>

          <div className={`${cardClasses} grid grid-cols-1 gap-5 p-4 sm:grid-cols-2`}>
            <Field label="Email">{selected.email}</Field>
            <Field label="Role">
              {selected.role === "ADMIN" ? "Admin" : "Employee"}
            </Field>
            <Field label="Sent">
              {selected.sentAt ? formatTime(selected.sentAt) : "—"}
            </Field>
            <Field label="Expires">
              {selected.expiresAt ? formatTime(selected.expiresAt) : "—"}
            </Field>
            <Field label="Accepted">
              {selected.acceptedAt ? formatTime(selected.acceptedAt) : "Not yet"}
            </Field>
            <Field label="Times resent">{selected.resendCount}</Field>
            <div className="sm:col-span-2">
              <Field label="Invitation ID">
                <span className="font-mono text-xs text-slate-400">
                  {String(selected.id)}
                </span>
              </Field>
            </div>
          </div>

          <div className="mt-6 flex flex-col-reverse gap-3 border-t border-[#293752] pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={closeModal}
              className="rounded-xl border border-[#34435e] px-5 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-[#1a2942]"
            >
              Close
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() => openDelete(selected)}
                disabled={anyBusy}
                className="rounded-xl border border-rose-500/40 px-5 py-2.5 text-sm font-medium text-rose-300 transition hover:bg-rose-500/10 disabled:opacity-50"
              >
                Delete
              </button>
            )}
          </div>
        </Modal>
      )}

      {/* DELETE CONFIRMATION */}
      {modal?.type === "delete" && selected && isAdmin && (
        <Modal
          title="Delete invitation?"
          subtitle="This can't be undone."
          onClose={closeModal}
        >
          <p className="text-sm text-slate-300">
            The invitation for{" "}
            <span className="font-semibold text-white">{selected.email}</span>{" "}
            will be deleted. If it hasn't been accepted, the link in their
            email will stop working.
          </p>

          {actionError && (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-300"
            >
              {actionError}
            </p>
          )}

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={closeModal}
              className="rounded-xl border border-[#34435e] px-5 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-[#1a2942]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => confirmDelete(selected)}
              disabled={anyBusy}
              className="rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy.id === selected.id && busy.action === "delete"
                ? "Deleting..."
                : "Delete invitation"}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
