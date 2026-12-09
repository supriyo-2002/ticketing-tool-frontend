import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { tokenStorage } from "../utils/tokenStorage";
import Skeleton from "../components/Skeleton";
import { getProjectStatuses } from "../api/projectStatus";
import { workspaceStore } from "../services/workspaceStore";
import { clearAxiosGetCache } from "../api/axiosInstance";

const API = (
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  ""
).replace(/\/+$/, "");
const PROJECTS_PATH = "/api/projects";
const UPDATE_METHOD = "PUT";

const fetchWithTimeout = async (url, options = {}, timeout = 15000) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error("Request timed out. Please try again.");
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
};

const authHeaders = () => {
  const token = tokenStorage.getAccessToken();

  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

const accents = ["#4a7cff", "#2ecf8e", "#f5a623", "#a78bfa", "#fb7185", "#38bdf8"];

const accentFor = (text = "") => {
  let sum = 0;
  for (const ch of text) sum += ch.charCodeAt(0);
  return accents[sum % accents.length];
};

/* ---------- STATUS HELPERS ---------- */

const STATUS_STYLES = {
  active: {
    badge: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    dot: "bg-emerald-400",
  },
  "on hold": {
    badge: "border-amber-500/30 bg-amber-500/10 text-amber-300",
    dot: "bg-amber-400",
  },
  completed: {
    badge: "border-blue-500/30 bg-blue-500/10 text-blue-300",
    dot: "bg-blue-400",
  },
  cancelled: {
    badge: "border-rose-500/30 bg-rose-500/10 text-rose-300",
    dot: "bg-rose-400",
  },
  archived: {
    badge: "border-slate-500/30 bg-slate-500/10 text-slate-300",
    dot: "bg-slate-400",
  },
};

const DEFAULT_STATUS_STYLE = {
  badge: "border-slate-500/30 bg-slate-500/10 text-slate-300",
  dot: "bg-slate-400",
};

const normalizeKey = (value) =>
  String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, "");

const normalizeStatus = (raw, statuses = []) => {
  if (!raw) return statuses[0]?.name || "Unknown";

  const match = statuses.find(
    (item) =>
      normalizeKey(item.name) === normalizeKey(raw) || item.status_id === raw
  );

  return match?.name || String(raw);
};

const statusStyle = (value) =>
  STATUS_STYLES[String(value || "").trim().toLowerCase()] ||
  DEFAULT_STATUS_STYLE;

const DATE_RANGES = [
  { value: "all", label: "All time", days: null },
  { value: "7", label: "Last 7 days", days: 7 },
  { value: "30", label: "Last 30 days", days: 30 },
  { value: "90", label: "Last 90 days", days: 90 },
];

const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "name", label: "Name A–Z" },
];

const messageFrom = (body, status, fallback) => {
  let message =
    body?.message || (typeof body?.error === "string" ? body.error : "");

  if (!message && Array.isArray(body?.errors)) {
    message = body.errors.map((e) => e?.message || e).join(", ");
  }

  return `${message || fallback} (HTTP ${status})`;
};

const memberLabel = (member) => {
  if (!member || typeof member === "string") return "";
  return (
    member.name ?? member.full_name ?? member.user?.name ?? member.email ?? ""
  );
};

const memberId = (member) =>
  typeof member === "string"
    ? member
    : member?.user_id ?? member?.id ?? member?.user?.id ?? null;

/* ---------- DATA NORMALIZERS ---------- */

const toProject = (project, statuses = []) => {
  const rawMembers =
    project.members ?? project.project_members ?? project.member_ids ?? [];

  const rawStatus =
    project.status?.name ??
    project.project_status?.name ??
    project.status ??
    project.project_status ??
    "";

  const rawStatusId =
    project.status_id ??
    project.project_status_id ??
    project.status?.status_id ??
    project.project_status?.status_id ??
    "";

  const matchedStatus = statuses.find(
    (item) =>
      item.status_id === rawStatusId ||
      normalizeKey(item.name) === normalizeKey(rawStatus)
  );

  return {
    id: project.project_id ?? project.id,
    name: project.name ?? project.project_name ?? "Untitled project",
    description: project.description ?? "",
    createdAt: project.created_at ?? project.createdAt ?? null,
    status:
      matchedStatus?.name ||
      normalizeStatus(rawStatus || rawStatusId, statuses),
    statusId: matchedStatus?.status_id || rawStatusId,
    members: Array.isArray(rawMembers) ? rawMembers : [],
  };
};

const toEmployee = (employee) => {
  const email = employee.email ?? employee.user?.email ?? "";

  return {
    id:
      employee.user_id ??
      employee.id ??
      employee.profile_id ??
      employee.user?.id,
    name:
      employee.name ??
      employee.full_name ??
      employee.user?.name ??
      (email ? email.split("@")[0] : "Unnamed"),
    email,
    orgId: employee.organization_id ?? employee.org_id ?? null,
  };
};

const currentUser = () => {
  const user = tokenStorage.getUser();
  if (!user) return null;

  const id = user.user_id ?? user.id ?? user.sub ?? null;
  if (!id) return null;

  return {
    id,
    email: user.email ?? "",
    orgId: user.organization_id ?? user.organizationId ?? null,
    role: String(user.role ?? user.user_role ?? "").toUpperCase(),
  };
};

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

/* ---------- STYLE TOKENS (match Tickets page) ---------- */

const cardClasses = "rounded-2xl border border-[#1e2a44] bg-[#0f1a2e]";

const inputClasses =
  "w-full rounded-xl border border-[#243049] bg-[#0f1729] px-4 py-3 text-sm text-slate-100 outline-none placeholder:text-slate-500 transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30";

const selectClasses =
  "h-11 w-full appearance-none rounded-xl border border-[#243049] bg-[#0f1729] px-4 pr-10 text-sm text-slate-200 outline-none transition focus:border-blue-500";

const labelClasses = "mb-2 block text-xs font-semibold text-slate-400";

const primaryButton =
  "inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#1d5cff] px-5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-[#2f6bff] focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:cursor-not-allowed disabled:opacity-60";

const secondaryButton =
  "rounded-xl border border-[#34435e] px-5 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-[#1a2942] disabled:opacity-50";

const iconBtn =
  "flex h-9 w-9 items-center justify-center rounded-lg border border-[#293752] text-slate-300 transition hover:border-blue-500/50 hover:bg-[#1a2942] focus:outline-none focus:ring-2 focus:ring-blue-400";

/* ---------- ICONS ---------- */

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
    case "folder":
      return (
        <svg {...common}>
          <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" />
        </svg>
      );
    case "play":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="m10 8.5 5 3.5-5 3.5v-7Z" />
        </svg>
      );
    case "pause":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M10 9v6M14 9v6" />
        </svg>
      );
    case "check":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="m8 12 3 3 5-6" />
        </svg>
      );
    case "view":
      return (
        <svg {...common}>
          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );
    case "edit":
      return (
        <svg {...common}>
          <path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z" />
          <path d="m13.5 6.5 4 4" />
        </svg>
      );
    case "delete":
      return (
        <svg {...common}>
          <path d="M3 6h18" />
          <path d="M8 6V4h8v2" />
          <path d="m19 6-1 14H6L5 6" />
          <path d="M10 11v5M14 11v5" />
        </svg>
      );
    case "chevron":
      return (
        <svg {...common}>
          <path d="m6 9 6 6 6-6" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      );
  }
}

/* ---------- SMALL COMPONENTS ---------- */

function StatCard({ label, value, caption, icon, tone, loading }) {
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
        {loading ? (
          <Skeleton className="h-8 w-10" />
        ) : (
          <p className="text-3xl font-bold text-white">{value}</p>
        )}
        <p className="text-right text-xs text-slate-500">{caption}</p>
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

function StatusPill({ status, large = false }) {
  const style = statusStyle(status);
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-2 py-1 font-semibold ${
        large ? "text-xs" : "text-[11px]"
      } ${style.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {status}
    </span>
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
      <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">
        <Icon type="chevron" size={14} />
      </span>
    </div>
  );
}

/* ---------- MODAL ---------- */

function Modal({ title, subtitle, onClose, children, wide = false }) {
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
        className={`relative max-h-[92dvh] w-full overflow-y-auto rounded-t-2xl border border-[#263653] bg-[#0b1427] p-5 shadow-2xl sm:rounded-2xl sm:p-6 ${
          wide ? "max-w-2xl" : "max-w-md"
        }`}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="break-words text-lg font-semibold text-white">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-1 break-all text-xs text-slate-400">{subtitle}</p>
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

/* ---------- MEMBER PICKER ---------- */

function MemberPicker({ options, selectedIds, onToggle, loading, error, open, setOpen }) {
  const hasOthers = options.some((o) => !o.isMe);

  return (
    <div className="relative">
      <label className={labelClasses}>Assign members</label>

      <button
        type="button"
        disabled={options.length === 0 && !loading}
        onClick={() => setOpen((v) => !v)}
        className={`${inputClasses} flex items-center justify-between text-left`}
      >
        <span className="truncate">
          {selectedIds.length
            ? `${selectedIds.length} ${
                selectedIds.length === 1 ? "member" : "members"
              } selected`
            : loading
              ? "Loading members..."
              : options.length === 0
                ? "No members available"
                : "Select project members"}
        </span>
        <span className="text-slate-400">
          <Icon type="chevron" size={14} />
        </span>
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-label="Close member selector"
            className="fixed inset-0 z-10 cursor-default"
            onClick={() => setOpen(false)}
          />

          <div className="absolute left-0 right-0 top-full z-20 mt-2 max-h-56 overflow-y-auto rounded-xl border border-[#293752] bg-[#0b1427] p-2 shadow-2xl">
            {options.map((option) => (
              <label
                key={option.id}
                className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-3 transition hover:bg-[#17243c]"
              >
                <input
                  type="checkbox"
                  checked={selectedIds.includes(option.id)}
                  onChange={() => onToggle(option.id)}
                  className="h-4 w-4 accent-blue-500"
                />
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-[#08101e]"
                  style={{ backgroundColor: accentFor(option.name) }}
                >
                  {option.name.slice(0, 2).toUpperCase()}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-white">
                    {option.name}
                    {option.isMe && (
                      <span className="ml-2 rounded-md bg-blue-500/15 px-2 py-0.5 text-[10px] font-semibold text-blue-300">
                        Admin
                      </span>
                    )}
                  </span>
                  {option.email && (
                    <span className="block truncate text-xs text-slate-500">
                      {option.email}
                    </span>
                  )}
                </span>
              </label>
            ))}

            {loading && (
              <p className="p-3 text-xs text-slate-400">Loading employees...</p>
            )}
            {error && <p className="p-3 text-xs text-amber-300">{error}</p>}
            {!loading && !hasOthers && (
              <p className="border-t border-[#293752] p-3 text-xs text-slate-500">
                No other employees are available yet.
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}

/* ---------- AVATAR STACK ---------- */

function AvatarStack({ members }) {
  const named = members.filter((m) => memberLabel(m));

  return (
    <div className="flex -space-x-2">
      {named.slice(0, 3).map((member, index) => {
        const label = memberLabel(member);
        return (
          <span
            key={index}
            title={label}
            className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#0f1a2e] text-[10px] font-bold text-[#08101e]"
            style={{ backgroundColor: accentFor(label) }}
          >
            {label.slice(0, 2).toUpperCase()}
          </span>
        );
      })}
    </div>
  );
}

/* ---------- TABLE SKELETON ---------- */

function ProjectsTableSkeleton() {
  return (
    <div className="divide-y divide-[#1a2640]">
      {Array.from({ length: 5 }).map((_, index) => (
        <div key={index} className="flex items-center gap-4 px-5 py-4">
          <Skeleton className="h-10 w-10 shrink-0 rounded-xl" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-3 w-60 max-w-full" />
          </div>
          <Skeleton className="hidden h-7 w-16 rounded-full md:block" />
          <Skeleton className="hidden h-7 w-20 md:block" />
          <div className="flex gap-2">
            <Skeleton className="h-9 w-9 rounded-lg" />
            <Skeleton className="h-9 w-9 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------- PROJECT PAGE ---------- */

export default function Projects() {
  const navigate = useNavigate();

  const me = useMemo(() => currentUser(), []);
  const isAdmin = me?.role === "ADMIN";

  const [rawProjects, setRawProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [employees, setEmployees] = useState([]);
  const [employeesLoading, setEmployeesLoading] = useState(true);
  const [employeesError, setEmployeesError] = useState("");

  const [statuses, setStatuses] = useState([]);
  const [statusesLoading, setStatusesLoading] = useState(true);
  const [statusesError, setStatusesError] = useState("");

  const projects = useMemo(
    () => rawProjects.map((project) => toProject(project, statuses)),
    [rawProjects, statuses]
  );

  const [search, setSearch] = useState("");
  const [lookupId, setLookupId] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [memberFilter, setMemberFilter] = useState("all");
  const [rangeFilter, setRangeFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [success, setSuccess] = useState("");

  const [modal, setModal] = useState(null);
  const [viewLoading, setViewLoading] = useState(false);
  const [viewError, setViewError] = useState("");

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [statusId, setStatusId] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const handleExpired = useCallback(() => {
    tokenStorage.clearSession();
    navigate("/", { replace: true });
  }, [navigate]);

  useEffect(() => {
    if (!success) return undefined;
    const timer = setTimeout(() => setSuccess(""), 5000);
    return () => clearTimeout(timer);
  }, [success]);

  /* ---------- LOAD PROJECT STATUSES ---------- */

  const loadStatuses = useCallback(async () => {
    setStatusesLoading(true);
    setStatusesError("");

    try {
      const data = await getProjectStatuses();
      setStatuses(data);

      setStatusId((current) => {
        if (current && data.some((item) => item.status_id === current)) {
          return current;
        }
        const active = data.find((item) => normalizeKey(item.name) === "active");
        return active?.status_id || data[0]?.status_id || "";
      });

      return data;
    } catch (error) {
      setStatusesError(error.message || "Could not load project statuses.");
      return [];
    } finally {
      setStatusesLoading(false);
    }
  }, []);

  /* ---------- LOAD PROJECTS ---------- */

  const loadProjects = useCallback(
    async ({ force = false } = {}) => {
      setLoading(true);
      setLoadError("");

      try {
        const data = await workspaceStore.loadProjects({ force });
        setRawProjects(Array.isArray(data) ? data : []);
      } catch (error) {
        if (error?.response?.status === 401) {
          handleExpired();
          return;
        }
        setLoadError(error?.message || "Could not load projects.");
      } finally {
        setLoading(false);
      }
    },
    [handleExpired]
  );

  /* ---------- LOAD EMPLOYEES ---------- */

  const loadEmployees = useCallback(
    async ({ force = false } = {}) => {
      setEmployeesLoading(true);
      setEmployeesError("");

      try {
        const data = await workspaceStore.loadEmployees({ force });
        const orgId = currentUser()?.orgId;

        setEmployees(
          (Array.isArray(data) ? data : [])
            .map(toEmployee)
            .filter((e) => e.id)
            .filter(
              (e) => !orgId || !e.orgId || String(e.orgId) === String(orgId)
            )
        );
      } catch (error) {
        if (error?.response?.status === 401) {
          handleExpired();
          return;
        }
        setEmployeesError(error?.message || "Could not load employees.");
      } finally {
        setEmployeesLoading(false);
      }
    },
    [handleExpired]
  );

  useEffect(() => {
    loadStatuses();
    loadProjects();
    loadEmployees();
  }, [loadStatuses, loadProjects, loadEmployees]);

  useEffect(() => {
    if (!statuses.length) return;

    setModal((current) => {
      if (!current?.project) return current;
      return { ...current, project: toProject(current.project, statuses) };
    });
  }, [statuses]);

  /* ---------- FETCH PROJECT BY ID ---------- */

  const fetchProjectById = useCallback(
    async (id) => {
      setViewLoading(true);
      setViewError("");

      try {
        const res = await fetchWithTimeout(
          `${API}${PROJECTS_PATH}/${encodeURIComponent(id)}`,
          { headers: authHeaders() }
        );

        if (res.status === 401) {
          handleExpired();
          return;
        }

        const body = await res.json().catch(() => ({}));

        if (!res.ok || body.success === false) {
          throw new Error(messageFrom(body, res.status, "Could not load project"));
        }

        const raw = body.data?.project ?? body.data ?? body.project ?? body;

        setModal({ type: "view", project: toProject(raw, statuses) });
      } catch (error) {
        setViewError(error.message || "Could not load project.");
      } finally {
        setViewLoading(false);
      }
    },
    [handleExpired, statuses]
  );

  /* ---------- MEMBER OPTIONS ---------- */

  const memberOptions = useMemo(() => {
    const list = [];

    if (me?.id) {
      list.push({ id: me.id, name: "You", email: me.email, isMe: true });
    }

    employees.forEach((e) => {
      if (e.id !== me?.id) list.push(e);
    });

    return list;
  }, [me, employees]);

  const toggleMember = (id) => {
    setSelectedIds((list) =>
      list.includes(id) ? list.filter((i) => i !== id) : [...list, id]
    );
  };

  /* ---------- MODAL OPENERS ---------- */

  const closeModal = () => {
    setModal(null);
    setPickerOpen(false);
    setFormError("");
  };

  const openCreate = () => {
    const active = statuses.find((item) => normalizeKey(item.name) === "active");

    setName("");
    setDescription("");
    setStatusId(active?.status_id || statuses[0]?.status_id || "");
    setSelectedIds([]);
    setFormError("");
    setSuccess("");
    setModal({ type: "create" });
  };

  const openEdit = (project) => {
    const matchedStatus = statuses.find(
      (item) =>
        item.status_id === project.statusId ||
        normalizeKey(item.name) === normalizeKey(project.status)
    );

    setName(project.name);
    setDescription(project.description);
    setStatusId(matchedStatus?.status_id || project.statusId || "");
    setSelectedIds(project.members.map(memberId).filter(Boolean));
    setFormError("");
    setSuccess("");
    setModal({ type: "edit", project });
  };

  const openDelete = (project) => {
    setFormError("");
    setSuccess("");
    setModal({ type: "delete", project });
  };

  const openView = (project) => {
    setViewError("");
    setModal({ type: "view", project });
    fetchProjectById(project.id);
  };

  const lookupProject = (event) => {
    event.preventDefault();
    const id = lookupId.trim();
    if (!id) return;
    setViewError("");
    fetchProjectById(id);
  };

  const refreshAfterChange = async () => {
    workspaceStore.invalidate(["projects", "dashboard"]);
    clearAxiosGetCache();
    await loadProjects({ force: true });
  };

  /* ---------- CREATE / UPDATE ---------- */

  const submitForm = async (event) => {
    event.preventDefault();
    if (!isAdmin) return;

    const cleanName = name.trim();

    if (cleanName.length < 2) {
      setFormError("Please enter a valid project name.");
      return;
    }

    if (!statusId) {
      setFormError("Please select a project status.");
      return;
    }

    const editing = modal?.type === "edit";

    setSaving(true);
    setFormError("");

    try {
      const payload = {
        name: cleanName,
        description: description.trim(),
        member_ids: selectedIds,
        status_id: statusId,
      };

      const res = await fetchWithTimeout(
        editing
          ? `${API}${PROJECTS_PATH}/${encodeURIComponent(modal.project.id)}`
          : `${API}${PROJECTS_PATH}`,
        {
          method: editing ? UPDATE_METHOD : "POST",
          headers: authHeaders(),
          body: JSON.stringify(payload),
        }
      );

      if (res.status === 401) {
        handleExpired();
        return;
      }

      const body = await res.json().catch(() => ({}));

      if (!res.ok || body.success === false) {
        throw new Error(
          messageFrom(
            body,
            res.status,
            editing ? "Could not update project" : "Could not create project"
          )
        );
      }

      setSuccess(
        body.message || `Project "${cleanName}" ${editing ? "updated" : "created"}.`
      );

      closeModal();
      await refreshAfterChange();
    } catch (error) {
      setFormError(error.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  /* ---------- DELETE PROJECT ---------- */

  const confirmDelete = async () => {
    if (!isAdmin || !modal?.project) return;

    setSaving(true);
    setFormError("");

    try {
      const res = await fetchWithTimeout(
        `${API}${PROJECTS_PATH}/${encodeURIComponent(modal.project.id)}`,
        { method: "DELETE", headers: authHeaders() }
      );

      if (res.status === 401) {
        handleExpired();
        return;
      }

      const body = await res.json().catch(() => ({}));

      if (!res.ok || body.success === false) {
        throw new Error(messageFrom(body, res.status, "Could not delete project"));
      }

      setSuccess(body.message || `Project "${modal.project.name}" deleted.`);

      closeModal();
      await refreshAfterChange();
    } catch (error) {
      setFormError(error.message || "Could not delete project.");
    } finally {
      setSaving(false);
    }
  };

  /* ---------- STATS, SEARCH AND FILTERS ---------- */

  const counts = useMemo(() => {
    const result = { All: projects.length };
    statuses.forEach((s) => {
      result[s.name] = 0;
    });
    projects.forEach((p) => {
      result[p.status] = (result[p.status] ?? 0) + 1;
    });
    return result;
  }, [projects, statuses]);

  const countByKey = (key) =>
    projects.filter((p) => normalizeKey(p.status) === key).length;

  const query = search.trim().toLowerCase();

  const visibleProjects = useMemo(() => {
    const days = DATE_RANGES.find((r) => r.value === rangeFilter)?.days;
    const cutoff = days ? Date.now() - days * 86400000 : null;

    const list = projects.filter((p) => {
      if (statusFilter !== "All" && p.status !== statusFilter) return false;

      if (
        memberFilter !== "all" &&
        !p.members.some((m) => String(memberId(m)) === memberFilter)
      ) {
        return false;
      }

      if (cutoff) {
        const t = p.createdAt ? new Date(p.createdAt).getTime() : NaN;
        if (Number.isNaN(t) || t < cutoff) return false;
      }

      if (!query) return true;

      const haystack = `${p.name} ${p.description} ${p.status} ${p.members
        .map(memberLabel)
        .join(" ")}`.toLowerCase();

      return haystack.includes(query);
    });

    const time = (p) => (p.createdAt ? new Date(p.createdAt).getTime() : 0);

    return [...list].sort((a, b) =>
      sortBy === "name"
        ? a.name.localeCompare(b.name)
        : sortBy === "oldest"
          ? time(a) - time(b)
          : time(b) - time(a)
    );
  }, [projects, query, statusFilter, memberFilter, rangeFilter, sortBy]);

  const filtersActive =
    statusFilter !== "All" ||
    memberFilter !== "all" ||
    rangeFilter !== "all" ||
    query !== "";

  const clearFilters = () => {
    setStatusFilter("All");
    setMemberFilter("all");
    setRangeFilter("all");
    setSearch("");
  };

  const formOpen = modal?.type === "create" || modal?.type === "edit";

  /* ---------- RENDER ---------- */

  return (
    <div className="min-w-0 w-full space-y-6 text-slate-100">
      {/* HEADER */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#3b82f6]">
            Workspace / Manage
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-white">
            Projects
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Organize work into projects and assign the right people.
          </p>
        </div>

        <div className="flex w-full flex-col gap-3 sm:flex-row lg:w-auto">
          <div className="relative w-full sm:w-80">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">
              <Icon type="search" size={17} />
            </span>
            <label htmlFor="project-search" className="sr-only">
              Search projects
            </label>
            <input
              id="project-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects..."
              className="h-12 w-full rounded-xl border border-[#243049] bg-[#0f1729] pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500"
            />
          </div>

          {isAdmin && (
            <button type="button" onClick={openCreate} className={primaryButton}>
              <Icon type="plus" size={18} />
              New project
            </button>
          )}
        </div>
      </div>

      {/* NOTICES */}
      {success && (
        <Notice tone="success" onClose={() => setSuccess("")}>
          {success}
        </Notice>
      )}

      {statusesError && (
        <Notice
          tone="error"
          onClose={() => setStatusesError("")}
          action={
            <button
              type="button"
              onClick={() => loadStatuses()}
              className="rounded-lg border border-rose-400/40 px-3 py-1.5 text-xs font-semibold hover:bg-rose-500/10"
            >
              Reload statuses
            </button>
          }
        >
          {statusesError}
        </Notice>
      )}

      {loadError && (
        <Notice
          tone="error"
          onClose={() => setLoadError("")}
          action={
            <button
              type="button"
              onClick={() => loadProjects({ force: true })}
              className="rounded-lg border border-rose-400/40 px-3 py-1.5 text-xs font-semibold hover:bg-rose-500/10"
            >
              Try again
            </button>
          }
        >
          {loadError}
        </Notice>
      )}

      {viewError && !modal && (
        <Notice tone="error" onClose={() => setViewError("")}>
          {viewError}
        </Notice>
      )}

      {/* STAT CARDS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total projects"
          value={projects.length}
          caption="Across your organization"
          icon="folder"
          tone="bg-blue-500/10 text-blue-400"
          loading={loading}
        />
        <StatCard
          label="Active"
          value={countByKey("active")}
          caption="Currently running"
          icon="play"
          tone="bg-emerald-500/10 text-emerald-400"
          loading={loading}
        />
        <StatCard
          label="On hold"
          value={countByKey("onhold")}
          caption="Paused for now"
          icon="pause"
          tone="bg-amber-500/10 text-amber-400"
          loading={loading}
        />
        <StatCard
          label="Completed"
          value={countByKey("completed")}
          caption="Delivered projects"
          icon="check"
          tone="bg-violet-500/10 text-violet-400"
          loading={loading}
        />
      </div>

      {/* STATUS TABS */}
      <div
        role="tablist"
        aria-label="Filter by status"
        className={`${cardClasses} inline-flex max-w-full gap-1 overflow-x-auto rounded-xl p-1.5`}
      >
        {["All", ...statuses.map((item) => item.name)].map((value) => {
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
                {counts[value] ?? 0}
              </span>
            </button>
          );
        })}

        {statusesLoading && (
          <span className="self-center px-3 text-xs text-slate-500">
            Loading statuses...
          </span>
        )}
      </div>

      {/* FILTERS + LOOKUP */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-[1fr_1fr_1fr_minmax(0,1.3fr)]">
        <SelectBox
          id="filter-member"
          label="Filter by member"
          value={memberFilter}
          onChange={setMemberFilter}
          options={[
            { value: "all", label: "All members" },
            ...memberOptions.map((o) => ({
              value: String(o.id),
              label: o.isMe ? "You" : o.name,
            })),
          ]}
        />
        <SelectBox
          id="filter-range"
          label="Filter by created date"
          value={rangeFilter}
          onChange={setRangeFilter}
          options={DATE_RANGES}
        />
        <SelectBox
          id="filter-sort"
          label="Sort projects"
          value={sortBy}
          onChange={setSortBy}
          options={SORTS}
        />

        <form onSubmit={lookupProject} className="flex gap-2">
          <label htmlFor="project-lookup" className="sr-only">
            Open project by ID
          </label>
          <input
            id="project-lookup"
            type="text"
            value={lookupId}
            onChange={(e) => setLookupId(e.target.value)}
            placeholder="Open project by ID"
            className="h-11 min-w-0 flex-1 rounded-xl border border-[#243049] bg-[#0f1729] px-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500"
          />
          <button
            type="submit"
            disabled={!lookupId.trim() || viewLoading}
            className="h-11 rounded-xl border border-[#243049] bg-[#0f1729] px-4 text-sm font-medium text-slate-200 transition hover:bg-[#16213a] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {viewLoading ? "..." : "Open"}
          </button>
        </form>
      </div>

      {/* PROJECT LIST */}
      <section className={`${cardClasses} overflow-hidden`}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1e2a44] px-5 py-5">
          <div>
            <h2 className="text-lg font-semibold text-white">
              {statusFilter === "All" ? "All projects" : `${statusFilter} projects`}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Manage and track your organization's projects.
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
              {loading ? "Loading..." : `${visibleProjects.length} displayed`}
            </span>
          </div>
        </div>

        {loading ? (
          <ProjectsTableSkeleton />
        ) : visibleProjects.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
              <Icon type="folder" size={22} />
            </div>
            <h3 className="text-base font-semibold text-white">
              {projects.length === 0 ? "No projects yet" : "No matching projects"}
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              {projects.length === 0
                ? isAdmin
                  ? "Create your first project to get started."
                  : "An admin can create the first project."
                : "Try a different search or clear your filters."}
            </p>

            {projects.length === 0 && isAdmin && (
              <button
                type="button"
                onClick={openCreate}
                className={`${primaryButton} mt-5 h-11`}
              >
                <Icon type="plus" size={17} />
                New project
              </button>
            )}
          </div>
        ) : (
          <>
            {/* MOBILE CARDS */}
            <div className="divide-y divide-[#1a2640] md:hidden">
              {visibleProjects.map((project) => (
                <article key={project.id ?? project.name} className="space-y-3 p-4">
                  <button
                    type="button"
                    onClick={() => openView(project)}
                    className="flex w-full items-center gap-3 text-left"
                  >
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-base font-bold text-[#08101e]"
                      style={{ backgroundColor: accentFor(project.name) }}
                    >
                      {project.name.slice(0, 1).toUpperCase()}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-white">
                        {project.name}
                      </span>
                      <span className="block truncate text-xs text-slate-400">
                        {project.description || "No description available."}
                      </span>
                    </span>
                  </button>

                  <div className="flex flex-wrap items-center gap-3">
                    <StatusPill status={project.status} />
                    <div className="flex items-center gap-2">
                      <AvatarStack members={project.members} />
                      <span className="text-xs text-slate-400">
                        {project.members.length}
                      </span>
                    </div>
                    <span className="ml-auto text-xs text-slate-500">
                      {formatDate(project.createdAt)}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => openView(project)}
                      className="inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-lg border border-[#293752] text-xs font-medium text-slate-300 transition hover:bg-[#1a2942]"
                    >
                      <Icon type="view" size={15} />
                      View
                    </button>
                    {isAdmin && (
                      <>
                        <button
                          type="button"
                          onClick={() => openEdit(project)}
                          className="inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-lg border border-[#293752] text-xs font-medium text-slate-300 transition hover:bg-[#1a2942]"
                        >
                          <Icon type="edit" size={15} />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => openDelete(project)}
                          className="inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-lg border border-[#293752] text-xs font-medium text-rose-300 transition hover:border-rose-500/50 hover:bg-rose-500/10"
                        >
                          <Icon type="delete" size={15} />
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </article>
              ))}
            </div>

            {/* DESKTOP TABLE */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#1e2a44] text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-3 font-semibold">Project</th>
                    <th className="px-3 py-3 font-semibold">Description</th>
                    <th className="px-3 py-3 font-semibold">Members</th>
                    <th className="px-3 py-3 font-semibold">Status</th>
                    <th className="px-3 py-3 font-semibold">Created</th>
                    <th className="px-5 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {visibleProjects.map((project) => (
                    <tr
                      key={project.id ?? project.name}
                      className="border-b border-[#1a2640] transition last:border-0 hover:bg-[#121e35]"
                    >
                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => openView(project)}
                          className="flex items-center gap-3 text-left focus:outline-none"
                        >
                          <span
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-base font-bold text-[#08101e]"
                            style={{ backgroundColor: accentFor(project.name) }}
                          >
                            {project.name.slice(0, 1).toUpperCase()}
                          </span>
                          <span
                            className="max-w-[200px] truncate font-semibold text-white hover:text-blue-300"
                            title={project.name}
                          >
                            {project.name}
                          </span>
                        </button>
                      </td>

                      <td className="max-w-[260px] px-3 py-4 text-slate-400">
                        <span className="line-clamp-2">
                          {project.description || "No description available."}
                        </span>
                      </td>

                      <td className="px-3 py-4">
                        <div className="flex items-center gap-2">
                          <AvatarStack members={project.members} />
                          <span className="text-xs text-slate-400">
                            {project.members.length}
                          </span>
                        </div>
                      </td>

                      <td className="px-3 py-4">
                        <StatusPill status={project.status} />
                      </td>

                      <td className="whitespace-nowrap px-3 py-4 text-xs text-slate-500">
                        {formatDate(project.createdAt)}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            title="View details"
                            aria-label={`View ${project.name}`}
                            onClick={() => openView(project)}
                            className={iconBtn}
                          >
                            <Icon type="view" size={16} />
                          </button>

                          {isAdmin && (
                            <>
                              <button
                                type="button"
                                title="Edit project"
                                aria-label={`Edit ${project.name}`}
                                onClick={() => openEdit(project)}
                                className={iconBtn}
                              >
                                <Icon type="edit" size={16} />
                              </button>
                              <button
                                type="button"
                                title="Delete project"
                                aria-label={`Delete ${project.name}`}
                                onClick={() => openDelete(project)}
                                className={`${iconBtn} text-rose-300 hover:border-rose-500/50 hover:bg-rose-500/10`}
                              >
                                <Icon type="delete" size={16} />
                              </button>
                            </>
                          )}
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

      {/* CREATE / EDIT MODAL */}
      {formOpen && isAdmin && (
        <Modal
          wide
          title={modal.type === "edit" ? "Edit project" : "Create new project"}
          subtitle={
            modal.type === "edit"
              ? "Update the project details and members."
              : "Add project details and assign organization members."
          }
          onClose={closeModal}
        >
          <form onSubmit={submitForm} className="space-y-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="project-name" className={labelClasses}>
                  Project name *
                </label>
                <input
                  id="project-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setFormError("");
                  }}
                  placeholder="Enter project name"
                  maxLength={80}
                  required
                  className={inputClasses}
                />
              </div>

              <div>
                <label htmlFor="project-status" className={labelClasses}>
                  Status *
                </label>
                <div className="relative">
                  <select
                    id="project-status"
                    name="status_id"
                    value={statusId}
                    onChange={(e) => {
                      setStatusId(e.target.value);
                      setFormError("");
                    }}
                    disabled={statusesLoading || statuses.length === 0}
                    className={`${selectClasses} h-[46px] cursor-pointer disabled:cursor-not-allowed disabled:opacity-60`}
                  >
                    {statuses.length === 0 && (
                      <option value="">
                        {statusesLoading ? "Loading statuses..." : "No statuses available"}
                      </option>
                    )}
                    {statuses.map((item) => (
                      <option
                        key={item.status_id}
                        value={String(item.status_id)}
                        className="bg-[#0f1729] text-white"
                      >
                        {item.name}
                      </option>
                    ))}
                  </select>
                  <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">
                    <Icon type="chevron" size={14} />
                  </span>
                </div>
                {statusesError && (
                  <button
                    type="button"
                    onClick={() => loadStatuses()}
                    className="mt-2 text-xs font-semibold text-blue-400 hover:text-blue-300"
                  >
                    Reload statuses
                  </button>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="project-description" className={labelClasses}>
                Description
              </label>
              <textarea
                id="project-description"
                rows={3}
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  setFormError("");
                }}
                placeholder="What is this project about?"
                maxLength={300}
                className={`${inputClasses} resize-none`}
              />
            </div>

            <MemberPicker
              options={memberOptions}
              selectedIds={selectedIds}
              onToggle={toggleMember}
              loading={employeesLoading}
              error={employeesError}
              open={pickerOpen}
              setOpen={setPickerOpen}
            />

            {employeesError && (
              <button
                type="button"
                onClick={() => loadEmployees({ force: true })}
                className="text-xs font-semibold text-blue-400 hover:text-blue-300"
              >
                Reload employee list
              </button>
            )}

            {formError && (
              <p
                role="alert"
                className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-300"
              >
                {formError}
              </p>
            )}

            <div className="flex flex-col-reverse gap-3 border-t border-[#293752] pt-5 sm:flex-row sm:justify-end">
              <button type="button" onClick={closeModal} className={secondaryButton}>
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || statusesLoading || !statusId}
                className={`${primaryButton} h-11`}
              >
                {saving
                  ? modal.type === "edit"
                    ? "Saving..."
                    : "Creating..."
                  : modal.type === "edit"
                    ? "Save changes"
                    : "Create project"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* DELETE CONFIRMATION */}
      {modal?.type === "delete" && isAdmin && (
        <Modal title="Delete project?" subtitle="This can't be undone." onClose={closeModal}>
          <p className="text-sm text-slate-300">
            <span className="font-semibold text-white">{modal.project.name}</span>{" "}
            will be permanently removed for everyone in your organization.
          </p>

          {formError && (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-300"
            >
              {formError}
            </p>
          )}

          <div className="mt-6 flex flex-col-reverse gap-3 border-t border-[#293752] pt-5 sm:flex-row sm:justify-end">
            <button type="button" onClick={closeModal} className={secondaryButton}>
              Cancel
            </button>
            <button
              type="button"
              onClick={confirmDelete}
              disabled={saving}
              className="rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Deleting..." : "Delete project"}
            </button>
          </div>
        </Modal>
      )}

      {/* VIEW PROJECT DETAILS */}
      {modal?.type === "view" && (
        <Modal
          wide
          title={modal.project.name}
          subtitle={`Project ID: ${modal.project.id ?? "—"}`}
          onClose={closeModal}
        >
          {viewLoading && (
            <p className="mb-3 text-xs text-slate-400">Refreshing details...</p>
          )}

          {viewError && (
            <p
              role="alert"
              className="mb-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-300"
            >
              {viewError}
            </p>
          )}

          <div className={`${cardClasses} grid grid-cols-1 gap-5 p-4 sm:grid-cols-2`}>
            <div className="sm:col-span-2">
              <p className={labelClasses}>Description</p>
              <p className="text-sm leading-6 text-slate-300">
                {modal.project.description || "No description available."}
              </p>
            </div>
            <div>
              <p className={labelClasses}>Status</p>
              <StatusPill status={modal.project.status} large />
            </div>
            <div>
              <p className={labelClasses}>Created</p>
              <p className="text-sm text-slate-300">
                {formatDate(modal.project.createdAt)}
              </p>
            </div>
          </div>

          <div className="mt-5">
            <p className={labelClasses}>Members ({modal.project.members.length})</p>

            {modal.project.members.length === 0 ? (
              <p className="text-sm text-slate-500">No members assigned.</p>
            ) : (
              <ul className="grid gap-2 sm:grid-cols-2">
                {modal.project.members.map((member, index) => {
                  const label = memberLabel(member) || "Member";
                  return (
                    <li
                      key={index}
                      className="flex items-center gap-3 rounded-xl border border-[#1e2a44] bg-[#0f1a2e] px-3 py-2"
                    >
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-[#08101e]"
                        style={{ backgroundColor: accentFor(label) }}
                      >
                        {label.slice(0, 2).toUpperCase()}
                      </span>
                      <span className="truncate text-sm text-white">{label}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {isAdmin && (
            <div className="mt-6 flex flex-col-reverse gap-3 border-t border-[#293752] pt-5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => openDelete(modal.project)}
                className="rounded-xl border border-rose-500/40 px-5 py-2.5 text-sm font-medium text-rose-300 transition hover:bg-rose-500/10"
              >
                Delete
              </button>
              <button
                type="button"
                onClick={() => openEdit(modal.project)}
                className={`${primaryButton} h-11`}
              >
                <Icon type="edit" size={16} />
                Edit
              </button>
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}
