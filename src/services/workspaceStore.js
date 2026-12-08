import axiosInstance, { clearAxiosGetCache } from "../api/axiosInstance";
import { getDashboardStats } from "../api/dashboard";
import { getTickets } from "../api/tickets";
import { getProjects } from "../api/project";
import { getStatuses } from "../api/statuses";
import { getPriorities } from "../api/priorities";
import { getEmployees } from "../api/employees";
import { getProjectStatuses } from "../api/projectStatus";
import { getWorkItems } from "../api/workItem";
import {
  getNotifications,
  getUnreadCount,
} from "./notificationService";
import { tokenStorage } from "../utils/tokenStorage";

/** Max parallel requests (HTTP/2 handles many at once). */
const MAX_CONCURRENT = 6;

/** Reuse dynamic responses across navigations without full reload spinners. */
const DEFAULT_STALE_MS = 60_000;

/** Lookup lists (statuses, priorities) rarely change during a session. */
const LOOKUP_STALE_MS = 5 * 60_000;

const ENTRY_TTL = {
  dashboard: DEFAULT_STALE_MS,
  tickets: DEFAULT_STALE_MS,
  projects: DEFAULT_STALE_MS,
  employees: DEFAULT_STALE_MS,
  invites: DEFAULT_STALE_MS,
  profile: 5 * 60_000,
  notifications: 30_000,
  statuses: LOOKUP_STALE_MS,
  priorities: LOOKUP_STALE_MS,
  projectStatuses: LOOKUP_STALE_MS,
};

const entries = {
  dashboard: createEntry(),
  tickets: createEntry(),
  projects: createEntry(),
  statuses: createEntry(),
  priorities: createEntry(),
  projectStatuses: createEntry(),
  employees: createEntry(),
  invites: createEntry(),
  profile: createEntry(),
  notifications: createEntry(),
};

/** Per-project work items cache keyed by `${token}|${projectId}`. */
const workItemsEntries = new Map();

let activeCount = 0;
const queue = [];
let idlePrefetchScheduled = false;

function createEntry() {
  return {
    data: null,
    promise: null,
    updatedAt: 0,
    token: null,
  };
}

function currentToken() {
  return (
    tokenStorage.getAccessToken?.() ||
    localStorage.getItem("access_token") ||
    localStorage.getItem("token") ||
    ""
  );
}

function currentRole() {
  const user = tokenStorage.getUser?.() || {};
  return String(
    user?.role ??
      user?.role_name ??
      user?.user_role ??
      user?.user?.role ??
      user?.data?.role ??
      ""
  )
    .trim()
    .toUpperCase();
}

function unwrapList(response, keys = []) {
  if (Array.isArray(response)) return response;

  for (const key of keys) {
    if (Array.isArray(response?.[key])) return response[key];
  }

  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.results)) return response.results;

  for (const key of keys) {
    if (Array.isArray(response?.data?.[key])) return response.data[key];
  }

  if (Array.isArray(response?.data?.results)) return response.data.results;

  return [];
}

function unwrapDash(response) {
  return response?.data?.data ?? response?.data ?? response;
}

function schedule(task, { priority = false } = {}) {
  return new Promise((resolve, reject) => {
    const job = { task, resolve, reject };
    if (priority) queue.unshift(job);
    else queue.push(job);
    pump();
  });
}

function pump() {
  while (activeCount < MAX_CONCURRENT && queue.length > 0) {
    const job = queue.shift();
    activeCount += 1;

    Promise.resolve()
      .then(job.task)
      .then(job.resolve, job.reject)
      .finally(() => {
        activeCount -= 1;
        pump();
      });
  }
}

function isFresh(entry, ttl = DEFAULT_STALE_MS) {
  return (
    entry.data != null &&
    entry.token === currentToken() &&
    Date.now() - entry.updatedAt < ttl
  );
}

function syncEntryToken(entry, token) {
  if (entry.token && entry.token !== token) {
    entry.data = null;
    entry.promise = null;
    entry.updatedAt = 0;
  }
}

async function loadEntry(
  key,
  fetcher,
  { force = false, priority = false } = {}
) {
  const entry = entries[key];
  const token = currentToken();
  const ttl = ENTRY_TTL[key] ?? DEFAULT_STALE_MS;

  syncEntryToken(entry, token);

  if (!force && isFresh(entry, ttl)) {
    return entry.data;
  }

  if (!force && entry.promise) {
    return entry.promise;
  }

  entry.token = token;
  entry.promise = schedule(fetcher, { priority })
    .then((data) => {
      entry.data = data;
      entry.updatedAt = Date.now();
      entry.promise = null;
      return data;
    })
    .catch((error) => {
      entry.promise = null;
      throw error;
    });

  return entry.promise;
}

function getWorkItemEntry(projectId) {
  const token = currentToken();
  const mapKey = `${token}|${projectId}`;
  let entry = workItemsEntries.get(mapKey);
  if (!entry) {
    entry = createEntry();
    entry.token = token;
    workItemsEntries.set(mapKey, entry);
  }
  return entry;
}

export const workspaceStore = {
  /**
   * Synchronously read cached data for instant page render (stale-while-revalidate).
   * Returns { data, isFresh, isStale } or null when nothing is cached.
   */
  getSnapshot(key) {
    const entry = entries[key];
    if (!entry) return null;

    const token = currentToken();
    if (!token || entry.token !== token || entry.data == null) {
      return null;
    }

    const ttl = ENTRY_TTL[key] ?? DEFAULT_STALE_MS;
    const fresh = Date.now() - entry.updatedAt < ttl;

    return {
      data: entry.data,
      isFresh: fresh,
      isStale: !fresh,
    };
  },

  getWorkItemsSnapshot(projectId) {
    if (!projectId) return null;
    const token = currentToken();
    if (!token) return null;
    const entry = workItemsEntries.get(`${token}|${projectId}`);
    if (!entry || entry.data == null) return null;

    const fresh = Date.now() - entry.updatedAt < DEFAULT_STALE_MS;
    return {
      data: entry.data,
      isFresh: fresh,
      isStale: !fresh,
    };
  },

  loadDashboard(options = {}) {
    return loadEntry(
      "dashboard",
      async () => unwrapDash(await getDashboardStats()),
      { ...options, priority: options.priority ?? true }
    );
  },

  loadTickets(options = {}) {
    return loadEntry(
      "tickets",
      async () => unwrapList(await getTickets(), ["tickets"]),
      { ...options, priority: options.priority ?? true }
    );
  },

  loadProjects(options = {}) {
    return loadEntry(
      "projects",
      async () => unwrapList(await getProjects(), ["projects"]),
      options
    );
  },

  loadStatuses(options = {}) {
    return loadEntry(
      "statuses",
      async () => unwrapList(await getStatuses(), ["statuses"]),
      options
    );
  },

  loadPriorities(options = {}) {
    return loadEntry(
      "priorities",
      async () => unwrapList(await getPriorities(), ["priorities"]),
      options
    );
  },

  loadProjectStatuses(options = {}) {
    return loadEntry(
      "projectStatuses",
      async () => getProjectStatuses(),
      options
    );
  },

  loadEmployees(options = {}) {
    return loadEntry(
      "employees",
      async () => unwrapList(await getEmployees(), ["employees"]),
      options
    );
  },

  loadInvites(options = {}) {
    return loadEntry(
      "invites",
      async () => {
        const res = await axiosInstance.get("/api/auth/invitations");
        return res.data;
      },
      options
    );
  },

  loadProfile(options = {}) {
    return loadEntry(
      "profile",
      async () => {
        const res = await axiosInstance.get("/api/profile");
        return res.data;
      },
      options
    );
  },

  loadNotifications(options = {}) {
    return loadEntry(
      "notifications",
      async () => {
        const [notificationResult, unreadResult] = await Promise.all([
          getNotifications(1, 20),
          getUnreadCount(),
        ]);
        return {
          notifications: notificationResult?.data || [],
          unreadCount: unreadResult || 0,
        };
      },
      options
    );
  },

  updateNotificationsCache(updater) {
    const entry = entries.notifications;
    const token = currentToken();
    if (!token || entry.token !== token || !entry.data) return;

    const next = typeof updater === "function" ? updater(entry.data) : updater;
    if (next) {
      entry.data = next;
      entry.updatedAt = Date.now();
    }
  },

  loadWorkItems(projectId, { force = false, priority = true } = {}) {
    if (!projectId) return Promise.resolve([]);
    const entry = getWorkItemEntry(projectId);
    const token = currentToken();

    if (!force && isFresh(entry, DEFAULT_STALE_MS)) {
      return Promise.resolve(entry.data);
    }

    if (!force && entry.promise) {
      return entry.promise;
    }

    entry.token = token;
    entry.promise = schedule(
      async () => unwrapList(await getWorkItems(projectId), ["tickets"]),
      { priority }
    )
      .then((data) => {
        entry.data = data;
        entry.updatedAt = Date.now();
        entry.promise = null;
        return data;
      })
      .catch((error) => {
        entry.promise = null;
        throw error;
      });

    return entry.promise;
  },

  /** Warm shared lookups & workspace tabs without blocking the active route. */
  prefetchLookups() {
    if (!currentToken() || idlePrefetchScheduled) return;
    idlePrefetchScheduled = true;

    const runPrefetch = () => {
      idlePrefetchScheduled = false;
      if (!currentToken()) return;

      const role = currentRole();

      // Safe background warmups (swallow errors so background prefetch never surfaces uncaught rejections)
      const quiet = (p) => Promise.resolve(p).catch(() => {});

      quiet(this.loadTickets({ priority: false }));
      quiet(this.loadProjects({ priority: false }));
      quiet(this.loadStatuses({ priority: false }));
      quiet(this.loadPriorities({ priority: false }));

      if (role === "ADMIN") {
        quiet(this.loadProjectStatuses({ priority: false }));
        quiet(this.loadEmployees({ priority: false }));
      }
    };

    if (typeof window !== "undefined" && "requestIdleCallback" in window) {
      window.requestIdleCallback(runPrefetch, { timeout: 600 });
    } else {
      setTimeout(runPrefetch, 200);
    }
  },

  /** Immediately start warming dashboard & core lookups (e.g., right after login). */
  prefetchWorkspace() {
    if (!currentToken()) return;
    const role = currentRole();
    const quiet = (p) => Promise.resolve(p).catch(() => {});

    quiet(this.loadDashboard({ priority: true }));
    quiet(this.loadTickets({ priority: true }));
    quiet(this.loadNotifications({ priority: false }));

    if (role === "ADMIN") {
      quiet(this.loadProjects({ priority: false }));
      quiet(this.loadStatuses({ priority: false }));
      quiet(this.loadPriorities({ priority: false }));
      quiet(this.loadEmployees({ priority: false }));
    }
  },

  /** Prefetch data likely needed when hovering/focusing a sidebar link. */
  prefetchForRoute(path) {
    if (!currentToken()) return;
    const role = currentRole();
    const quiet = (p) => Promise.resolve(p).catch(() => {});

    switch (path) {
      case "/dashboard":
        quiet(this.loadDashboard());
        quiet(this.loadTickets());
        break;
      case "/projects":
        quiet(this.loadProjects());
        quiet(this.loadProjectStatuses());
        if (role === "ADMIN") quiet(this.loadEmployees());
        break;
      case "/tickets":
        quiet(this.loadTickets());
        quiet(this.loadProjects());
        quiet(this.loadStatuses());
        quiet(this.loadPriorities());
        break;
      case "/employees":
        quiet(this.loadEmployees());
        break;
      case "/invites":
        if (role === "ADMIN") quiet(this.loadInvites());
        break;
      case "/profile":
        quiet(this.loadProjects());
        quiet(this.loadProfile());
        quiet(this.loadEmployees());
        break;
      default:
        break;
    }
  },

  invalidate(keys = null) {
    const list = keys || [...Object.keys(entries), "workItems"];
    for (const key of list) {
      if (key === "workItems") {
        workItemsEntries.clear();
        continue;
      }
      const entry = entries[key];
      if (!entry) continue;
      entry.data = null;
      entry.promise = null;
      entry.updatedAt = 0;
    }
  },

  clear() {
    this.invalidate();
    for (const entry of Object.values(entries)) {
      entry.token = null;
    }
    workItemsEntries.clear();
    idlePrefetchScheduled = false;
    clearAxiosGetCache();
  },
};
