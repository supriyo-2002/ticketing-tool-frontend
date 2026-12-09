import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { tokenStorage } from "../utils/tokenStorage";
import { workspaceStore } from "../services/workspaceStore";

/* =========================
   API CONFIG
========================= */

// Current user's profile endpoint (returns organization_name, organization_id, created_at...).
const PROFILE_PATH = "/api/profile";

/* =========================
   HELPERS
========================= */

const COLORS = ["#4a7cff", "#2ecf8e", "#f5a623", "#a78bfa", "#fb7185", "#38bdf8"];

// Saved-user fields we never show (secrets).
const HIDDEN = /token|password|secret|session|hash|refresh/i;

// Fields that already have their own row, so they are left out of the "extra" rows.
const SHOWN = [
  "user_id", "id", "sub", "name", "full_name", "email", "role", "user_role",
  "organization_name", "organizationName", "organization", "org_name",
  "organization_id", "organizationId", "created_at", "createdAt",
];

// Same text always gets the same color.
const colorFor = (t = "") =>
  COLORS[[...t].reduce((s, c) => s + c.charCodeAt(0), 0) % COLORS.length];

// "john_doe" -> "John Doe"
const cap = (t = "") =>
  t
    .replace(/[._-]+/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(" ");

// "Supriyo Maity" -> "SM"
const initials = (n = "") => {
  const p = n.split(/\s+/).filter(Boolean);
  return (p.length > 1 ? p[0][0] + p[p.length - 1][0] : (p[0] || "U").slice(0, 2)).toUpperCase();
};

// Date -> "04 Nov 2026", or "—" if missing/invalid.
const fmt = (v) => {
  const d = v && new Date(v);
  return d && !isNaN(d)
    ? d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
    : "—";
};

// Any value -> readable text.
const text = (v) =>
  v == null || v === "" ? "—" : typeof v === "object" ? JSON.stringify(v) : String(v);

// Finds the first non-empty array anywhere inside an API response.
const list = (v) =>
  Array.isArray(v)
    ? v
    : v && typeof v === "object"
    ? Object.values(v).map(list).find((a) => a.length) || []
    : [];

// Id of a project member (they can be strings or objects).
const idOf = (m) => (typeof m === "string" ? m : m?.user_id ?? m?.id ?? m?.user?.id);

// Organization name, looking in every shape the API might use.
const orgNameOf = (o = {}) =>
  o.organization_name ??
  o.organizationName ??
  o.organization?.name ??
  o.organization?.organization_name ??
  o.organizations?.name ??
  o.org_name ??
  "";

// Organization id, looking in every shape the API might use.
const orgIdOf = (o = {}) =>
  o.organization_id ?? o.organizationId ?? o.organization?.id ?? "";

// "Member since" date, looking in every shape the API might use.
const sinceOf = (o = {}) =>
  o.created_at ??
  o.createdAt ??
  o.user?.created_at ??
  o.profile?.created_at ??
  o.joined_at ??
  o.joinedAt ??
  null;

// Reads the user saved at login.
function getStoredUser() {
  const u = tokenStorage.getUser() || {};
  const email = u.email ?? "";
  const role = String(u.role ?? u.user_role ?? "EMPLOYEE").toUpperCase();

  return {
    id: u.user_id ?? u.id ?? u.sub,
    email,
    name: cap(u.name ?? u.full_name ?? email.split("@")[0]) || "Your Account",
    admin: role === "ADMIN",
    org: orgNameOf(u),
    orgId: orgIdOf(u),
    since: sinceOf(u),
    // Anything else in the saved user (except secrets) is listed as an extra row.
    extra: Object.entries(u)
      .filter(([k]) => !SHOWN.includes(k) && !HIDDEN.test(k))
      .map(([k, v]) => [cap(k.replace(/([a-z])([A-Z])/g, "$1 $2")), text(v)]),
  };
}

/* =========================
   STYLE TOKENS (match Tickets page)
========================= */

const cardClasses = "rounded-2xl border border-[#1e2a44] bg-[#0f1a2e]";
const cardHead =
  "flex items-center justify-between gap-3 border-b border-[#1e2a44] px-5 py-5";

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
    case "folder":
      return (
        <svg {...common}>
          <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" />
        </svg>
      );
    case "shield":
      return (
        <svg {...common}>
          <path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6l-8-3Z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    case "calendar":
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M16 3v4M8 3v4M3 10h18" />
        </svg>
      );
    case "building":
      return (
        <svg {...common}>
          <rect x="4" y="3" width="16" height="18" rx="2" />
          <path d="M9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1M10 21v-3h4v3" />
        </svg>
      );
    case "user":
      return (
        <svg {...common}>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21a8 8 0 0 1 16 0" />
        </svg>
      );
    case "copy":
      return (
        <svg {...common}>
          <rect x="9" y="9" width="12" height="12" rx="2" />
          <path d="M5 15V5a2 2 0 0 1 2-2h10" />
        </svg>
      );
    case "check":
      return (
        <svg {...common}>
          <path d="m5 12 5 5L20 7" />
        </svg>
      );
    case "arrow":
      return (
        <svg {...common}>
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      );
    case "logout":
      return (
        <svg {...common}>
          <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" />
          <path d="M10 17l-5-5 5-5M5 12h11" />
        </svg>
      );
    default:
      return null;
  }
}

/* =========================
   SMALL COMPONENTS
========================= */

function SkeletonBlock({ className = "" }) {
  return <div className={`animate-pulse rounded-lg bg-[#1c2940] ${className}`} />;
}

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
          <SkeletonBlock className="h-8 w-12" />
        ) : (
          <p className="truncate text-2xl font-bold text-white sm:text-3xl">{value}</p>
        )}
        <p className="text-right text-xs text-slate-500">{caption}</p>
      </div>
    </div>
  );
}

function RolePill({ admin }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] font-semibold ${
        admin
          ? "border-blue-500/30 bg-blue-500/10 text-blue-300"
          : "border-slate-500/30 bg-slate-500/10 text-slate-300"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${admin ? "bg-blue-400" : "bg-slate-400"}`}
      />
      {admin ? "Admin" : "Employee"}
    </span>
  );
}

/* =========================
   PAGE
========================= */

export default function ProfilePage() {
  const navigate = useNavigate();
  const user = useMemo(() => getStoredUser(), []);

  const initialProjectsSnap = workspaceStore.getSnapshot("projects");
  const initialProfileSnap = workspaceStore.getSnapshot("profile");

  const [projects, setProjects] = useState(() => {
    if (!Array.isArray(initialProjectsSnap?.data)) return null;
    return initialProjectsSnap.data.map((p) => ({
      id: p.project_id ?? p.id,
      name: p.name ?? p.project_name ?? "Untitled project",
      date: p.created_at ?? p.createdAt,
      members: list(p.members ?? p.project_members ?? p.member_ids),
    }));
  }); // null = still loading
  const [error, setError] = useState("");
  // Profile details found outside the saved login data.
  const [extras, setExtras] = useState(() => {
    const raw =
      initialProfileSnap?.data?.data?.user ??
      initialProfileSnap?.data?.data ??
      initialProfileSnap?.data?.user ??
      initialProfileSnap?.data;
    if (!raw || typeof raw !== "object") {
      return { org: "", since: null, orgId: "", userId: "" };
    }
    return {
      org: orgNameOf(raw),
      since: sinceOf(raw),
      orgId: orgIdOf(raw),
      userId: raw.user_id ?? raw.id ?? "",
    };
  });
  const [copied, setCopied] = useState(""); // label of the ID that was just copied

  const logout = useCallback(() => {
    workspaceStore.clear();
    tokenStorage.clearSession();
    navigate("/", { replace: true });
  }, [navigate]);

  // Fills in profile details. By default it only fills blanks;
  // with force = true (used for /api/profile) the new values win.
  const addExtras = useCallback(
    (found, force = false) =>
      setExtras((prev) => {
        const pick = (key, empty) =>
          force ? found[key] || prev[key] : prev[key] || found[key] || empty;
        return {
          org: pick("org", ""),
          since: pick("since", null),
          orgId: pick("orgId", ""),
          userId: pick("userId", ""),
        };
      }),
    []
  );

  useEffect(() => {
    // Extra lookups are best effort: only an expired session matters.
    const isUnauthorized = (e) =>
      e?.status === 401 || e?.response?.status === 401;

    const onExtraError = (e) => {
      if (isUnauthorized(e)) logout();
    };

    // 1) Projects (shown in the "My projects" card).
    workspaceStore
      .loadProjects()
      .then((raw) => {
        const listData = Array.isArray(raw) ? raw : list(raw);

        // Some APIs include the organization name on each project.
        const orgFromProjects = listData.map(orgNameOf).find(Boolean);
        if (orgFromProjects) addExtras({ org: orgFromProjects });

        setProjects(
          listData.map((p) => ({
            id: p.project_id ?? p.id,
            name: p.name ?? p.project_name ?? "Untitled project",
            date: p.created_at ?? p.createdAt,
            members: list(p.members ?? p.project_members ?? p.member_ids),
          }))
        );
      })
      .catch((e) => {
        if (isUnauthorized(e)) return logout();
        setError(e?.response?.data?.message || e.message);
      });

    // 2) The current user's own profile (source of truth, so it overrides).
    if (PROFILE_PATH) {
      workspaceStore
        .loadProfile()
        .then((body) => {
          const raw = body?.data?.user ?? body?.data ?? body?.user ?? body;
          if (!raw) return;
          addExtras(
            {
              org: orgNameOf(raw),
              since: sinceOf(raw),
              orgId: orgIdOf(raw),
              userId: raw.user_id ?? raw.id ?? "",
            },
            true
          );
        })
        .catch(onExtraError);
    }

    // 3) The employees list: find this user's record (it may hold the join date).
    workspaceStore
      .loadEmployees()
      .then((empList) => {
        const mine = (Array.isArray(empList) ? empList : list(empList)).find(
          (e) =>
            String(e.user_id ?? e.id ?? e.profile_id ?? e.user?.id) === String(user.id) ||
            (user.email &&
              String(e.email ?? e.user?.email ?? "").toLowerCase() ===
                user.email.toLowerCase())
        );
        if (mine) addExtras({ org: orgNameOf(mine), since: sinceOf(mine) });
      })
      .catch(onExtraError);
  }, [user.id, user.email, logout, addExtras]);

  // Saved login data first, then whatever the lookups found.
  const org = extras.org || user.org;
  const since = extras.since || user.since;
  const orgId = extras.orgId || user.orgId;
  const userId = user.id || extras.userId;

  // Projects this user belongs to.
  const mine = (projects || []).filter((p) =>
    p.members.some((m) => String(idOf(m)) === String(userId))
  );

  const color = colorFor(user.email || user.name);
  const role = user.admin ? "Admin" : "Employee";

  const rows = [
    ["Full name", user.name],
    ["Email", user.email || "—"],
    ["Role", role],
    ["Organization", org || "—"],
    ["Member since", fmt(since)],
    ...user.extra,
  ];

  // IDs get their own block with a copy button each.
  const ids = [
    ["Organization ID", orgId],
    ["User ID", userId],
  ].filter(([, value]) => value);

  const copyId = (label, value) =>
    navigator.clipboard?.writeText(String(value)).then(() => {
      setCopied(label);
      setTimeout(() => setCopied(""), 1500);
    });

  return (
    <div className="w-full min-w-0 space-y-6 text-slate-100">
      {/* HEADER */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#3b82f6]">
            Workspace / Account
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-white">
            My Profile
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Your account and activity in one place.
          </p>
        </div>

        <button
          type="button"
          onClick={logout}
          className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl border border-rose-500/30 px-5 text-sm font-semibold text-rose-300 transition hover:bg-rose-500/10 focus:outline-none focus:ring-2 focus:ring-rose-400/50"
        >
          <Icon type="logout" size={17} />
          Log out
        </button>
      </div>

      {/* PROFILE HERO */}
      <section className={`${cardClasses} overflow-hidden`}>
        <div
          className="h-24 sm:h-28"
          style={{
            background: `radial-gradient(circle at 15% 0%, ${color}66, transparent 55%), linear-gradient(120deg, ${color}33, #0f1a2e 70%)`,
          }}
        />
        <div className="flex flex-col gap-4 px-5 pb-6 sm:flex-row sm:items-end sm:px-6">
          <span
            className="-mt-12 flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border-4 border-[#0f1a2e] text-3xl font-bold text-[#08101e] shadow-xl"
            style={{ background: color }}
          >
            {initials(user.name)}
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate text-2xl font-bold text-white">{user.name}</h2>
              <RolePill admin={user.admin} />
            </div>
            <p className="mt-1 truncate text-sm text-slate-400">{user.email}</p>
          </div>

          {org && (
            <span className="inline-flex max-w-full items-center gap-2 self-start rounded-xl border border-[#243049] bg-[#0f1729] px-4 py-2.5 text-sm text-slate-300 sm:self-end">
              <span className="text-slate-500">
                <Icon type="building" size={16} />
              </span>
              <span className="truncate">{org}</span>
            </span>
          )}
        </div>
      </section>

      {/* STAT CARDS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="My projects"
          value={error ? "—" : mine.length}
          caption="Assigned to you"
          icon="folder"
          tone="bg-blue-500/10 text-blue-400"
          loading={!projects && !error}
        />
        <StatCard
          label="Role"
          value={role}
          caption={user.admin ? "Full workspace access" : "Standard access"}
          icon="shield"
          tone="bg-violet-500/10 text-violet-400"
        />
        <StatCard
          label="Member since"
          value={fmt(since)}
          caption="Joined the workspace"
          icon="calendar"
          tone="bg-emerald-500/10 text-emerald-400"
        />
      </div>

      {/* DETAILS + PROJECTS */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* ACCOUNT DETAILS */}
        <section className={`${cardClasses} overflow-hidden lg:col-span-2`}>
          <div className={cardHead}>
            <div>
              <h2 className="text-lg font-semibold text-white">Account details</h2>
              <p className="mt-1 text-xs text-slate-500">Read-only information</p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
              <Icon type="user" size={18} />
            </span>
          </div>

          <dl className="grid grid-cols-1 gap-px bg-[#1a2640] sm:grid-cols-2">
            {rows.map(([k, v]) => (
              <div key={k} className="min-w-0 bg-[#0f1a2e] px-5 py-4">
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  {k}
                </dt>
                <dd className="mt-1.5 truncate text-sm font-medium text-white" title={v}>
                  {v}
                </dd>
              </div>
            ))}
          </dl>

          {/* IDS */}
          {ids.length > 0 && (
            <div className="grid grid-cols-1 gap-3 border-t border-[#1e2a44] p-5 sm:grid-cols-2">
              {ids.map(([label, value]) => (
                <div
                  key={label}
                  className="min-w-0 rounded-xl border border-[#243049] bg-[#0f1729] p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      {label}
                    </p>
                    <button
                      type="button"
                      onClick={() => copyId(label, value)}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                        copied === label
                          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                          : "border-[#293752] text-slate-300 hover:border-blue-500/50 hover:bg-[#1a2942]"
                      }`}
                    >
                      <Icon type={copied === label ? "check" : "copy"} size={13} />
                      {copied === label ? "Copied" : "Copy"}
                    </button>
                  </div>
                  <p className="mt-2 break-all font-mono text-xs text-slate-300">
                    {text(value)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* MY PROJECTS */}
        <section className={`${cardClasses} flex flex-col overflow-hidden`}>
          <div className={cardHead}>
            <div className="min-w-0">
              <h2 className="text-lg font-semibold text-white">My projects</h2>
              <p className="mt-1 text-xs text-slate-500">Projects you're assigned to</p>
            </div>
            {projects && !error && (
              <span className="rounded-lg border border-[#293752] px-3 py-2 text-xs text-slate-400">
                {mine.length}
              </span>
            )}
          </div>

          <div className="flex-1">
            {error ? (
              <p className="px-5 py-10 text-center text-sm text-rose-300">{error}</p>
            ) : !projects ? (
              <div className="divide-y divide-[#1a2640]">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-3 px-5 py-4">
                    <SkeletonBlock className="h-10 w-10 shrink-0 rounded-xl" />
                    <div className="flex-1 space-y-2">
                      <SkeletonBlock className="h-4 w-32" />
                      <SkeletonBlock className="h-3 w-24" />
                    </div>
                  </div>
                ))}
              </div>
            ) : !mine.length ? (
              <div className="px-5 py-12 text-center">
                <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
                  <Icon type="folder" size={20} />
                </div>
                <p className="text-sm text-slate-500">
                  {user.admin
                    ? "No projects yet. Create one from the Projects page."
                    : "You haven't been added to a project yet."}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#1a2640]">
                {mine.slice(0, 6).map((p) => (
                  <div
                    key={p.id ?? p.name}
                    className="flex items-center gap-3 px-5 py-4 transition hover:bg-[#121e35]"
                  >
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-bold text-[#08101e]"
                      style={{ background: colorFor(p.name) }}
                    >
                      {p.name[0].toUpperCase()}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-white">{p.name}</p>
                      <p className="truncate text-xs text-slate-500">
                        {p.members.length} {p.members.length === 1 ? "member" : "members"} ·{" "}
                        {fmt(p.date)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Link
            to="/projects"
            className="flex items-center justify-center gap-2 border-t border-[#1e2a44] px-5 py-3.5 text-sm font-medium text-blue-400 transition hover:bg-[#121e35] hover:text-blue-300"
          >
            View all projects
            <Icon type="arrow" size={15} />
          </Link>
        </section>
      </div>
    </div>
  );
}
