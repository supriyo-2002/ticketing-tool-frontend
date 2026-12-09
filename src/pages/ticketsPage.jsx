import React, { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import {
  createTicket,
  updateTicket,
  deleteTicket,
} from "../api/tickets.js";
import { workspaceStore } from "../services/workspaceStore.js";
import { clearAxiosGetCache } from "../api/axiosInstance.js";
import { getTicketComments, addTicketComment } from "../api/comment.js";
import WorkItems from "../components/tickets/workItems.jsx";
const DEFAULT_STATUSES = [
  "New / Active",
  "In Progress",
  "Blog / Feedback",
  "Resolved / Done",
];
const statusStyle = {
  Open: "bg-blue-500/15 text-blue-300 border-blue-500/25",
  "New / Active": "bg-blue-500/15 text-blue-300 border-blue-500/25",
  "In Progress": "bg-amber-500/15 text-amber-300 border-amber-500/25",
  "Blog / Feedback": "bg-purple-500/15 text-purple-300 border-purple-500/25",
  Resolved: "bg-emerald-500/15 text-emerald-300 border-emerald-500/25",
  "Resolved / Done": "bg-emerald-500/15 text-emerald-300 border-emerald-500/25",
  Closed: "bg-slate-500/15 text-slate-300 border-slate-500/25",
};

const normalizeStatusKey = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/[/\\_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const BOARD_COLUMN_DEFS = [
  {
    label: "New / Active",
    dot: "bg-blue-400",
    aliases: ["new active", "new", "active", "open", "to do", "todo", "backlog", "pending"],
  },
  {
    label: "In Progress",
    dot: "bg-amber-400",
    aliases: ["in progress", "inprogress"],
  },
  {
    label: "Blog / Feedback",
    dot: "bg-purple-400",
    aliases: [
      "blog feedback",
      "feedback",
      "blog",
      "review",
      "blocked",
      "qa",
    ],
  },
  {
    label: "Resolved / Done",
    dot: "bg-emerald-400",
    aliases: ["resolved done", "resolved", "done", "completed"],
  },
  {
    label: "Closed",
    dot: "bg-slate-400",
    aliases: ["closed"],
  },
];

const toBoardStatusLabel = (rawStatus) => {
  const key = normalizeStatusKey(rawStatus);
  if (!key) return "New / Active";

  for (const col of BOARD_COLUMN_DEFS) {
    if (
      col.aliases.some(
        (alias) => key === alias || key.includes(alias)
      )
    ) {
      return col.label;
    }
  }

  return rawStatus;
};

const priorityStyle = {
  Low: "bg-sky-500/10 text-sky-300",
  Medium: "bg-amber-500/10 text-amber-300",
  High: "bg-rose-500/10 text-rose-300",
  Critical: "bg-red-500/15 text-red-300",
};

const inputClass =
  "h-11 w-full rounded-xl border border-[#2a3b57] bg-[#111c31] px-3 text-sm text-slate-200 outline-none focus:border-blue-500";

const buttonClass =
  "rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50";

// Handle common API response structures
const getResponseList = (response) => {
  const data = response?.data ?? response;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.tickets)) return data.tickets;
  if (Array.isArray(data?.results)) return data.results;

  return [];
};

// Normalize API ticket data before displaying it
const normalizeTicket = (ticket, lookups = {}) => {
  const { statusMap, priorityMap, projectMap } = lookups;

  const assignee =
    typeof ticket.assignee === "object"
      ? ticket.assignee?.name || ticket.assignee?.full_name
      : ticket.assignee;

  const projectId = ticket.project_id ?? ticket.project?.project_id ?? null;
  const project =
    typeof ticket.project === "object"
      ? ticket.project?.name || ticket.project?.project_name
      : ticket.project;

  const statusId = ticket.status_id ?? ticket.status?.status_id ?? null;
  const status =
    typeof ticket.status === "object"
      ? ticket.status?.status_name || ticket.status?.name
      : ticket.status;

  const priorityId = ticket.priority_id ?? ticket.priority?.priority_id ?? null;
  const priority =
    typeof ticket.priority === "object"
      ? ticket.priority?.priority_name || ticket.priority?.name
      : ticket.priority;

  const resolvedProject =
    project ||
    ticket.project_name ||
    (projectId != null ? projectMap?.get(String(projectId)) : "") ||
    "—";

  const resolvedStatus = toBoardStatusLabel(
    status ||
    (statusId != null ? statusMap?.get(String(statusId)) : "") ||
    "New / Active"
  );

  const resolvedPriority =
    priority ||
    (priorityId != null ? priorityMap?.get(String(priorityId)) : "") ||
    "Medium";

  return {
    ...ticket,

    id: ticket.id ?? ticket.ticket_id,
    title: ticket.title ?? ticket.name ?? "Untitled ticket",
    description: ticket.description ?? "",

    project: resolvedProject,
    status: resolvedStatus,
    priority: resolvedPriority,
    assignee: assignee || ticket.assignee_name || "Unassigned",

    ticketType: String(
      ticket.ticket_type || ticket.type || "TICKET"
    ).toUpperCase(),

    due:
      ticket.due_date || ticket.dueDate
        ? new Date(
          ticket.due_date || ticket.dueDate
        ).toLocaleDateString()
        : "Not set",

    comments: Array.isArray(ticket.comments)
      ? ticket.comments
      : [],

    activity: Array.isArray(ticket.activity)
      ? ticket.activity
      : [],

    parentId:
      ticket.parent_ticket_id ??
      ticket.parent_id ??
      ticket.parentId ??
      null,
  };
};

function Icon({ name, size = 17 }) {
  const paths = {
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),

    board: (
      <>
        <rect x="3" y="4" width="8" height="16" rx="1.5" />
        <rect x="13" y="4" width="8" height="7" rx="1.5" />
        <rect x="13" y="13" width="8" height="7" rx="1.5" />
      </>
    ),

    table: (
      <>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="M3 10h18M9 4v16M15 10v10" />
      </>
    ),

    plus: <path d="M12 5v14M5 12h14" />,

    close: <path d="m18 6-12 12M6 6l12 12" />,

    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18" />
      </>
    ),

    more: (
      <>
        <circle cx="5" cy="12" r="1" fill="currentColor" />
        <circle cx="12" cy="12" r="1" fill="currentColor" />
        <circle cx="19" cy="12" r="1" fill="currentColor" />
      </>
    ),

    "book-open": (
      <>
        <path d="M12 7v14" />
        <path d="M3 18V5a1 1 0 0 1 1-1h3a5 5 0 0 1 5 5 5 5 0 0 1 5-5h3a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-3a5 5 0 0 0-5 3 5 5 0 0 0-5-3H4a1 1 0 0 1-1-1Z" />
      </>
    ),

    users: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="10" cy="7" r="4" />
        <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

function Badge({ status }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${statusStyle[status] ||
        "border-slate-700 bg-slate-800 text-slate-300"
        }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

function Priority({ value }) {
  return (
    <span
      className={`rounded-md px-2 py-1 text-[11px] font-semibold ${priorityStyle[value] || "bg-slate-800 text-slate-300"
        }`}
    >
      {value}
    </span>
  );
}

function TypeBadge({ type }) {
  const normalizedType = String(type || "TICKET").toUpperCase();

  const styles = {
    STORY: "border-purple-500/30 bg-purple-500/10 text-purple-300",
    TASK: "border-blue-500/30 bg-blue-500/10 text-blue-300",
    TICKET: "border-slate-500/30 bg-slate-500/10 text-slate-300",
  };

  const labels = {
    STORY: "Story",
    TASK: "Task",
    TICKET: "Ticket",
  };

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2.5 py-1 text-[11px] font-semibold ${styles[normalizedType] || styles.TICKET
        }`}
    >
      {labels[normalizedType] || "Ticket"}
    </span>
  );
}

function Avatar({ name = "Unassigned" }) {
  const initials = String(name)
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-blue-300/20 bg-gradient-to-br from-blue-500 to-indigo-600 text-[10px] font-semibold text-white">
      {initials || "NA"}
    </span>
  );
}

function TicketCard({
  ticket,
  children,
  parentTitle = "",
  isDragging = false,
  onOpen,
  onDragStart,
  onDragEnd,
}) {
  const completed = children.filter(
    (child) =>
      normalizeStatusKey(child.status) === "resolved done" ||
      normalizeStatusKey(child.status) === "resolved" ||
      normalizeStatusKey(child.status) === "done"
  ).length;

  return (
    <article
      draggable
      onDragStart={(event) => onDragStart(event, ticket.id)}
      onDragEnd={onDragEnd}
      onClick={() => onOpen(ticket)}
      className={`w-full max-w-full min-w-0 cursor-grab overflow-hidden rounded-xl border border-[#263650] bg-[#111c31] p-3.5 transition hover:-translate-y-0.5 hover:border-blue-500/60 hover:bg-[#15223a] active:cursor-grabbing ${isDragging ? "opacity-50 ring-2 ring-blue-500/60" : ""
        }`}
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          {ticket.ticketType && ticket.ticketType !== "TICKET" && (
            <TypeBadge type={ticket.ticketType} />
          )}
          <span
            title={ticket.id}
            className="min-w-0 truncate text-[11px] font-semibold tracking-wide text-slate-500"
          >
            {ticket.id}
          </span>
        </div>
        <span className="shrink-0">
          <Icon name="more" size={16} />
        </span>
      </div>

      {ticket.parentId && parentTitle && (
        <p
          title={`Story: ${parentTitle}`}
          className="mb-1.5 truncate text-[11px] text-blue-300/80"
        >
          ↳ Story: {parentTitle}
        </p>
      )}

      <h3
        title={ticket.title}
        aria-label={ticket.title}
        className="line-clamp-2 min-h-[2.5rem] w-full break-words [overflow-wrap:anywhere] text-sm font-semibold leading-5 text-slate-100"
      >
        {ticket.title}
      </h3>

      <p
        title={ticket.description || "No description added."}
        className="mt-1 line-clamp-2 min-h-[2.5rem] w-full break-words [overflow-wrap:anywhere] text-xs leading-5 text-slate-500"
      >
        {ticket.description || "No description added."}
      </p>

      {children.length > 0 && (
        <div className="mt-3 rounded-lg border border-blue-500/15 bg-blue-500/[0.04] p-2.5">
          <div className="mb-2 flex justify-between text-[11px]">
            <span className="font-medium text-blue-200">
              Child tickets · {children.length}
            </span>
            <span className="text-slate-400">
              {completed}/{children.length} done
            </span>
          </div>

          <div className="h-1.5 overflow-hidden rounded-full bg-[#263650]">
            <div
              className="h-full rounded-full bg-emerald-500"
              style={{
                width: `${(completed / children.length) * 100}%`,
              }}
            />
          </div>

          <div className="mt-2 space-y-1.5">
            {children.map((child) => (
              <div
                key={child.id}
                className="flex min-w-0 items-center justify-between gap-2 text-[11px] text-slate-400"
              >
                <span
                  title={child.title}
                  className="min-w-0 flex-1 truncate text-slate-300"
                >
                  {child.title}
                </span>
                <span className="shrink-0 whitespace-nowrap text-[10px] text-slate-400">
                  {child.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <span
          title={ticket.project}
          className="max-w-full truncate rounded-md border border-[#2a3b57] bg-[#0c1628] px-2 py-1 text-[10px] text-slate-400"
        >
          {ticket.project}
        </span>

        <div className="flex items-center gap-2">
          <Priority value={ticket.priority} />
          <Avatar name={ticket.assignee} />
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-[#263650] pt-2.5 text-[11px] text-slate-500">
        <span className="flex items-center gap-1.5">
          <Icon name="calendar" size={13} />
          {ticket.due}
        </span>
        <span>{ticket.comments.length} comments</span>
      </div>
    </article>
  );
}

const extractCommentsList = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.comments)) return response.comments;
  if (Array.isArray(response?.data?.comments)) return response.data.comments;
  if (Array.isArray(response?.results)) return response.results;
  return [];
};

const extractCreatedComment = (response) => {
  const candidate =
    response?.data?.comment ??
    response?.comment ??
    response?.data ??
    response;

  if (candidate && typeof candidate === "object" && !Array.isArray(candidate)) {
    if (
      candidate.content != null ||
      candidate.text != null ||
      candidate.comment != null ||
      candidate.body != null ||
      candidate.message != null ||
      candidate.id != null ||
      candidate.comment_id != null
    ) {
      return candidate;
    }
  }

  return null;
};

function TicketDetails({
  ticket,
  children = [],
  statuses = DEFAULT_STATUSES,
  onClose,
  onStatusChange,
  onDelete,
  onCommentsLoaded,
}) {
  const [comments, setComments] = useState(() =>
    Array.isArray(ticket?.comments) ? ticket.comments : []
  );
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentsError, setCommentsError] = useState("");
  const [commentText, setCommentText] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const [commentError, setCommentError] = useState("");
  const [commentSuccess, setCommentSuccess] = useState("");

  const ticketId = ticket?.id;

  const fetchComments = useCallback(async () => {
    if (!ticketId) return;

    try {
      await Promise.resolve();
      setCommentsLoading(true);
      setCommentsError("");

      const response = await getTicketComments(ticketId);
      const list = extractCommentsList(response);

      setComments(list);
      onCommentsLoaded?.(ticketId, list);
    } catch (err) {
      console.error("Unable to load ticket comments:", err);
      setCommentsError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load comments."
      );
    } finally {
      setCommentsLoading(false);
    }
  }, [ticketId, onCommentsLoaded]);

  useEffect(() => {
    if (!ticketId) return;

    let cancelled = false;

    const load = async () => {
      try {
        setCommentsLoading(true);
        setCommentsError("");

        const response = await getTicketComments(ticketId);
        if (cancelled) return;

        const list = extractCommentsList(response);
        setComments(list);
        onCommentsLoaded?.(ticketId, list);
      } catch (err) {
        if (cancelled) return;
        console.error("Unable to load ticket comments:", err);
        setCommentsError(
          err.response?.data?.message ||
            err.message ||
            "Unable to load comments."
        );
      } finally {
        if (!cancelled) {
          setCommentsLoading(false);
        }
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [ticketId, onCommentsLoaded]);

  useEffect(() => {
    if (!commentSuccess) return undefined;
    const timer = setTimeout(() => setCommentSuccess(""), 3000);
    return () => clearTimeout(timer);
  }, [commentSuccess]);

  const handleAddComment = async (event) => {
    event.preventDefault();

    const trimmed = commentText.trim();
    if (!trimmed || !ticketId || submittingComment) {
      if (!trimmed) {
        setCommentError("Please enter a comment before submitting.");
      }
      return;
    }

    try {
      setSubmittingComment(true);
      setCommentError("");
      setCommentSuccess("");

      const response = await addTicketComment(ticketId, trimmed);
      const created = extractCreatedComment(response);

      const newCommentEntry = {
        ...(created || {}),
        comment_id:
          created?.comment_id ?? created?.id ?? `temp-${Date.now()}`,
        content:
          created?.content ??
          created?.text ??
          created?.comment ??
          trimmed,
        created_at: created?.created_at ?? new Date().toISOString(),
      };

      setComments((prev) => {
        const nextList = [...prev, newCommentEntry];
        onCommentsLoaded?.(ticketId, nextList);
        return nextList;
      });

      setCommentText("");
      setCommentSuccess("Comment added successfully.");

      // Clear GET cache and refresh from backend so server-populated fields sync
      clearAxiosGetCache();
      try {
        const refreshed = await getTicketComments(ticketId);
        const list = extractCommentsList(refreshed);
        if (list.length > 0) {
          setComments(list);
          onCommentsLoaded?.(ticketId, list);
        }
      } catch {
        // Keep the created comment visible if background refresh fails
      }
    } catch (err) {
      console.error("Unable to add ticket comment:", err);
      setCommentError(
        err.response?.data?.message ||
          err.message ||
          "Unable to add comment. Please try again."
      );
    } finally {
      setSubmittingComment(false);
    }
  };

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  if (!ticket) return null;

  const selectStatuses = statuses.some(
    (s) => normalizeStatusKey(s) === normalizeStatusKey(ticket.status)
  )
    ? statuses
    : [ticket.status, ...statuses].filter(Boolean);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/65 p-2.5 backdrop-blur-[2px] sm:items-center sm:p-5"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={ticket.title}
        onClick={(event) => event.stopPropagation()}
        className="my-auto max-h-[92dvh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-[#263650] bg-[#0c1527] shadow-2xl lg:max-h-none lg:overflow-visible"
      >
        {/* Header */}
        <div className="border-b border-[#263650] px-4 py-3.5 sm:px-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <Badge status={ticket.status} />
              <Priority value={ticket.priority} />
              <span className="break-all text-[11px] font-semibold tracking-wide text-slate-500">
                {ticket.id}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={ticket.status}
                onChange={(event) =>
                  onStatusChange(ticket.id, event.target.value)
                }
                aria-label="Ticket status"
                className="h-9 rounded-lg border border-[#2a3b57] bg-[#111c31] px-2.5 text-xs font-medium text-slate-200 outline-none focus:border-blue-500"
              >
                {selectStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>

              <button
                onClick={onClose}
                className="rounded-lg border border-[#2a3b57] p-1.5 text-slate-400 hover:bg-white/5 hover:text-white"
                aria-label="Close details"
              >
                <Icon name="close" size={16} />
              </button>
            </div>
          </div>

          <h2 className="mt-2.5 break-words text-lg font-bold text-white sm:text-xl">
            {ticket.title}
          </h2>
        </div>

        {/* Centered 2-column Body (no inner scrollbar) */}
        <div className="grid grid-cols-1 gap-4 p-4 sm:p-5 lg:grid-cols-[1.05fr_1fr]">
          {/* Left Column: Details, Child Tasks, Delete */}
          <div className="space-y-3.5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#263650] bg-[#111c31] p-3.5">
                <p className="text-[11px] text-slate-500">Assignee</p>
                <div className="mt-1.5 flex items-center gap-2">
                  <Avatar name={ticket.assignee} />
                  <span className="truncate text-sm text-slate-200">
                    {ticket.assignee}
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-[#263650] bg-[#111c31] p-3.5">
                <p className="text-[11px] text-slate-500">Project</p>
                <p className="mt-2 truncate text-sm font-medium text-slate-200">
                  {ticket.project}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-[#263650] bg-[#111c31] p-3.5">
              <p className="text-xs font-semibold text-slate-400">
                Description
              </p>
              <p className="mt-1.5 text-sm leading-6 text-slate-300">
                {ticket.description || "No description added."}
              </p>
            </div>

            {/* Child Tasks - shown when a parent Story is opened */}
            {children.length > 0 && (
              <div className="rounded-xl border border-blue-500/20 bg-[#111c31] p-3.5">
                <div className="mb-2.5 flex items-center justify-between">
                  <p className="text-xs font-semibold text-blue-300">
                    Child Tasks
                  </p>
                  <span className="rounded-md bg-blue-500/10 px-2 py-0.5 text-[11px] text-blue-300">
                    {children.length} Tasks
                  </span>
                </div>

                <div className="space-y-2">
                  {children.map((child) => (
                    <div
                      key={child.id}
                      className="flex items-center justify-between gap-3 rounded-lg border border-[#263650] bg-[#0c1628] px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-200">
                          {child.title}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Assigned to: {child.assignee}
                        </p>
                      </div>

                      <div className="shrink-0">
                        <Badge status={child.status} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-500/20 bg-rose-500/[0.04] px-4 py-3">
              <div>
                <p className="text-xs font-semibold text-rose-300">
                  Delete ticket
                </p>
                <p className="text-[11px] text-slate-500">
                  This action will remove this ticket.
                </p>
              </div>
              <button
                onClick={() => onDelete(ticket)}
                className="shrink-0 rounded-lg border border-rose-500/30 px-3.5 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/10"
              >
                Delete ticket
              </button>
            </div>
          </div>

          {/* Right Column: Comments + Add Comment */}
          <div className="flex flex-col justify-between rounded-xl border border-[#263650] bg-[#111c31] p-4">
            <div>
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-slate-400">
                  Comments
                </p>

                {comments.length > 0 && (
                  <span className="text-[11px] text-slate-500">
                    {comments.length}
                  </span>
                )}
              </div>

              {commentsLoading && comments.length === 0 ? (
                <p className="mt-3 text-sm text-slate-500">
                  Loading comments...
                </p>
              ) : commentsError && comments.length === 0 ? (
                <div className="mt-3 flex items-center justify-between gap-3">
                  <p className="text-sm text-rose-300">{commentsError}</p>
                  <button
                    type="button"
                    onClick={fetchComments}
                    className="shrink-0 text-xs font-semibold text-blue-400 hover:text-blue-300"
                  >
                    Retry
                  </button>
                </div>
              ) : comments.length ? (
                <div className="mt-3 space-y-2">
                  {comments.map((comment, index) => {
                    const author =
                      comment.user?.name ||
                      comment.author?.name ||
                      comment.author_name ||
                      comment.user_name ||
                      "";
                    const timestamp = comment.created_at || comment.createdAt;
                    const body =
                      comment.content ||
                      comment.text ||
                      comment.comment ||
                      comment.body ||
                      comment.message ||
                      "";

                    return (
                      <div
                        key={comment.comment_id || comment.id || index}
                        className="rounded-lg border border-[#263650] bg-[#0c1628] px-3 py-2.5"
                      >
                        {(author || timestamp) && (
                          <div className="mb-1 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                            <span className="font-medium text-slate-300">
                              {author || "Member"}
                            </span>
                            {timestamp && (
                              <span>
                                {new Date(timestamp).toLocaleString()}
                              </span>
                            )}
                          </div>
                        )}
                        <p className="break-words text-sm text-slate-300">
                          {body}
                        </p>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="mt-3 text-sm text-slate-500">
                  No comments available.
                </p>
              )}
            </div>

            {/* Add Comment Form */}
            <form
              onSubmit={handleAddComment}
              className="mt-4 border-t border-[#263650] pt-3.5"
            >
              <label
                htmlFor="ticket-comment-input"
                className="mb-1.5 block text-xs font-semibold text-slate-400"
              >
                Add a comment
              </label>

              <textarea
                id="ticket-comment-input"
                value={commentText}
                onChange={(event) => {
                  setCommentText(event.target.value);
                  if (commentError) setCommentError("");
                  if (commentSuccess) setCommentSuccess("");
                }}
                rows={2}
                disabled={submittingComment}
                placeholder="Write a comment..."
                className="w-full resize-none rounded-xl border border-[#2a3b57] bg-[#0c1628] px-3 py-2 text-sm text-slate-200 outline-none placeholder:text-slate-500 focus:border-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
              />

              {commentError && (
                <p role="alert" className="mt-1.5 text-xs text-rose-300">
                  {commentError}
                </p>
              )}

              {commentSuccess && (
                <p role="status" className="mt-1.5 text-xs text-emerald-400">
                  {commentSuccess}
                </p>
              )}

              <div className="mt-2.5 flex justify-end">
                <button
                  type="submit"
                  disabled={submittingComment || !commentText.trim()}
                  className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submittingComment ? "Adding..." : "Add comment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

function TicketActivity({ tickets }) {
  const activities = [...tickets]
    .filter((ticket) => ticket.created_at)
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() -
        new Date(a.created_at).getTime()
    );

  return (
    <section className="rounded-2xl border border-[#263650] bg-[#101a2d] p-4 sm:p-6">
      <div className="mb-6">
        <h2 className="text-lg font-bold text-white">
          Recent Ticket Activity
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Track recently created tickets, stories and tasks.
        </p>
      </div>

      {activities.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#34445f] py-14 text-center">
          <p className="text-sm font-medium text-slate-300">
            No activity available yet.
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Newly created tickets will appear here.
          </p>
        </div>
      ) : (
        <div className="relative ml-2 space-y-6 border-l border-[#34445f] pl-4 sm:pl-6">
          {activities.map((ticket) => {
            const creator = ticket.creator?.name || "Unknown user";
            const date = new Date(ticket.created_at);

            return (
              <article key={ticket.id} className="relative">
                <span className="absolute -left-[23px] top-1 flex h-3 w-3 rounded-full border-2 border-blue-400 bg-[#101a2d] sm:-left-[31px]" />

                <div className="rounded-xl border border-[#263650] bg-[#111c31] p-4 transition hover:border-blue-500/40">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-md bg-blue-500/10 px-2.5 py-1 text-[11px] font-semibold text-blue-300">
                      {ticket.ticket_type || "TICKET"}
                    </span>
                    <span className="text-xs text-slate-500">
                      {Number.isNaN(date.getTime())
                        ? "Date unavailable"
                        : date.toLocaleString()}
                    </span>
                  </div>

                  <h3 className="mt-3 break-words text-sm font-semibold text-white">
                    {ticket.title}
                  </h3>

                  <p className="mt-2 text-xs text-slate-400">
                    <span className="text-blue-300">{creator}</span>
                    {" created this "}
                    {(ticket.ticket_type || "ticket").toLowerCase()}.
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                    <span className="rounded-md bg-[#0c1628] px-2.5 py-1">
                      {ticket.project}
                    </span>
                    <span className="break-all rounded-md bg-[#0c1628] px-2.5 py-1">
                      {ticket.id}
                    </span>
                    <span className="rounded-md bg-[#0c1628] px-2.5 py-1">
                      {ticket.status}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default function TicketsPage() {
  const initialTicketsSnap = workspaceStore.getSnapshot("tickets");
  const initialStatusesSnap = workspaceStore.getSnapshot("statuses");
  const initialPrioritiesSnap = workspaceStore.getSnapshot("priorities");
  const initialProjectsSnap = workspaceStore.getSnapshot("projects");

  const [rawTickets, setRawTickets] = useState(() =>
    Array.isArray(initialTicketsSnap?.data) ? initialTicketsSnap.data : []
  );
  const [backendStatuses, setBackendStatuses] = useState(() =>
    Array.isArray(initialStatusesSnap?.data) ? initialStatusesSnap.data : []
  );
  const [backendPriorities, setBackendPriorities] = useState(() =>
    Array.isArray(initialPrioritiesSnap?.data) ? initialPrioritiesSnap.data : []
  );
  const [backendProjects, setBackendProjects] = useState(() =>
    Array.isArray(initialProjectsSnap?.data) ? initialProjectsSnap.data : []
  );
  const [loading, setLoading] = useState(() => !initialTicketsSnap);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [workItemCounts, setWorkItemCounts] = useState({
    stories: 0,
    tasks: 0,
    employees: 0,
  });

  const [activeTab, setActiveTab] = useState("Tickets");
  const [view, setView] = useState("Table");

  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const [project, setProject] = useState("All Projects");
  const [priority, setPriority] = useState("All Priorities");

  const [selectedTicket, setSelectedTicket] = useState(null);
  const [expandedStories, setExpandedStories] = useState({});
  const [draggedId, setDraggedId] = useState(null);
  const [dragOver, setDragOver] = useState("");

  const [showCreate, setShowCreate] = useState(false);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [newProject, setNewProject] = useState("");
  const [newPriority, setNewPriority] = useState("Medium");
  const [newStatus, setNewStatus] = useState("New / Active");

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const recentlyCreatedTicketsRef = useRef([]);

  const {
    statusMap,
    resolveStatusPayload,
    priorityMap,
    priorityIdByName,
    projectMap,
    projectIdByName,
    statusOptions,
    boardColumns,
    priorityOptions,
  } = useMemo(() => {
    const sMap = new Map();
    const sIdByName = new Map();
    for (const s of backendStatuses) {
      const id = s.status_id ?? s.id;
      const name = s.status_name ?? s.name;
      if (id != null && name) {
        sMap.set(String(id), name);
        sIdByName.set(normalizeStatusKey(name), { id, name });
      }
    }

    const resolveStatus = (targetLabel) => {
      const key = normalizeStatusKey(targetLabel);
      const direct = sIdByName.get(key);
      if (direct) return direct;

      const def = BOARD_COLUMN_DEFS.find(
        (col) => normalizeStatusKey(col.label) === key
      );
      if (def) {
        for (const alias of def.aliases) {
          const match = sIdByName.get(alias);
          if (match) return match;
        }
        for (const [k, val] of sIdByName.entries()) {
          if (def.aliases.some((alias) => k.includes(alias))) {
            return val;
          }
        }
      }

      return { id: null, name: targetLabel };
    };

    const pMap = new Map();
    const pIdByName = new Map();
    for (const p of backendPriorities) {
      const id = p.priority_id ?? p.id;
      const name = p.priority_name ?? p.name;
      if (id != null && name) {
        pMap.set(String(id), name);
        pIdByName.set(normalizeStatusKey(name), id);
      }
    }

    const prMap = new Map();
    const prIdByName = new Map();
    for (const pr of backendProjects) {
      const id = pr.project_id ?? pr.id;
      const name = pr.project_name ?? pr.name;
      if (id != null && name) {
        prMap.set(String(id), name);
        prIdByName.set(normalizeStatusKey(name), id);
      }
    }

    const hasClosed =
      sIdByName.has("closed") ||
      rawTickets.some(
        (t) =>
          normalizeStatusKey(
            typeof t.status === "object" ? t.status?.name : t.status
          ) === "closed"
      );

    const cols = BOARD_COLUMN_DEFS.filter(
      (col) => col.label !== "Closed" || hasClosed
    );

    const sOpts = cols.map((c) => c.label);

    const pOpts = backendPriorities.length
      ? backendPriorities
        .map((p) => p.priority_name ?? p.name)
        .filter(Boolean)
      : ["Low", "Medium", "High", "Critical"];

    return {
      statusMap: sMap,
      resolveStatusPayload: resolveStatus,
      priorityMap: pMap,
      priorityIdByName: pIdByName,
      projectMap: prMap,
      projectIdByName: prIdByName,
      statusOptions: sOpts,
      boardColumns: cols,
      priorityOptions: pOpts,
    };
  }, [backendStatuses, backendPriorities, backendProjects, rawTickets]);

  const tickets = useMemo(
    () =>
      rawTickets.map((t) =>
        normalizeTicket(t, { statusMap, priorityMap, projectMap })
      ),
    [rawTickets, statusMap, priorityMap, projectMap]
  );

  const loadTickets = useCallback(
    async ({ force = false, silent = false } = {}) => {
      try {
        await Promise.resolve();
        if (!silent) setLoading(true);
        setError("");

        if (force) {
          clearAxiosGetCache();
        }

        const [list, statusList, priorityList, projectList] = await Promise.all([
          workspaceStore.loadTickets({ force }),
          workspaceStore.loadStatuses({ force }).catch(() => []),
          workspaceStore.loadPriorities({ force }).catch(() => []),
          workspaceStore.loadProjects({ force }).catch(() => []),
        ]);

        const serverRecords = Array.isArray(list) ? list : getResponseList(list);
        const now = Date.now();
        const activePending = recentlyCreatedTicketsRef.current.filter(
          (entry) => now - entry.createdAtMs < 30_000
        );
        const remainingPending = activePending.filter(
          ({ item }) =>
            !serverRecords.some((s) => {
              const sid = s?.id ?? s?.ticket_id;
              const iid = item?.id ?? item?.ticket_id;
              return (
                (sid != null && iid != null && String(sid) === String(iid)) ||
                (s?.title &&
                  item?.title &&
                  s.title === item.title &&
                  String(s?.ticket_type || "TICKET").toUpperCase() ===
                    String(item?.ticket_type || "TICKET").toUpperCase())
              );
            })
        );
        recentlyCreatedTicketsRef.current = remainingPending;

        setRawTickets([
          ...remainingPending.map((entry) => entry.item),
          ...serverRecords,
        ]);
        if (Array.isArray(statusList) && statusList.length) {
          setBackendStatuses(statusList);
        }
        if (Array.isArray(priorityList) && priorityList.length) {
          setBackendPriorities(priorityList);
        }
        if (Array.isArray(projectList) && projectList.length) {
          setBackendProjects(projectList);
        }
      } catch (err) {
        console.error("Unable to load tickets:", err);

        setError(
          err.response?.data?.message ||
          err.message ||
          "Unable to load tickets. Please try again."
        );
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const handleWorkItemsChanged = useCallback(
    (createdItem) => {
      if (createdItem && typeof createdItem === "object") {
        const itemId = createdItem.id ?? createdItem.ticket_id;
        const normalizedRaw = {
          ...createdItem,
          ...(itemId != null ? { id: itemId, ticket_id: itemId } : {}),
        };

        if (itemId != null || createdItem.title) {
          recentlyCreatedTicketsRef.current = [
            { item: normalizedRaw, createdAtMs: Date.now() },
            ...recentlyCreatedTicketsRef.current,
          ];

          setRawTickets((prev) => {
            const exists =
              itemId != null &&
              prev.some(
                (t) => String(t.id ?? t.ticket_id) === String(itemId)
              );
            return exists ? prev : [normalizedRaw, ...prev];
          });
        }
      }

      void loadTickets({ force: true, silent: true });
    },
    [loadTickets]
  );

  useEffect(() => {
    const snap = workspaceStore.getSnapshot("tickets");
    const statusesSnap = workspaceStore.getSnapshot("statuses");
    const prioritiesSnap = workspaceStore.getSnapshot("priorities");
    const projectsSnap = workspaceStore.getSnapshot("projects");

    if (
      !snap ||
      snap.isStale ||
      !statusesSnap ||
      statusesSnap.isStale ||
      !prioritiesSnap ||
      prioritiesSnap.isStale ||
      !projectsSnap ||
      projectsSnap.isStale
    ) {
      const id = setTimeout(() => {
        void loadTickets({ silent: Boolean(snap) });
      }, 0);
      return () => clearTimeout(id);
    }
  }, [loadTickets, activeTab]);

  const projects = useMemo(
    () => [
      "All Projects",
      ...new Set(
        tickets
          .map((ticket) => ticket.project)
          .filter((p) => p && p !== "—")
      ),
    ],
    [tickets]
  );

  const visible = useMemo(() => {
    const query = deferredSearch.toLowerCase();
    return tickets.filter((ticket) => {
      if (project !== "All Projects" && ticket.project !== project) {
        return false;
      }
      if (priority !== "All Priorities" && ticket.priority !== priority) {
        return false;
      }
      if (!query) return true;

      const searchText = [
        ticket.id,
        ticket.title,
        ticket.description,
        ticket.project,
        ticket.assignee,
        ticket.ticketType,
      ]
        .join(" ")
        .toLowerCase();

      return searchText.includes(query);
    });
  }, [tickets, deferredSearch, project, priority]);

  const childrenByParentId = useMemo(() => {
    const map = new Map();
    for (const ticket of tickets) {
      if (!ticket.parentId) continue;
      const key = String(ticket.parentId);
      const list = map.get(key);
      if (list) list.push(ticket);
      else map.set(key, [ticket]);
    }
    return map;
  }, [tickets]);

  // Get child tickets for a parent Story in O(1)
  const getChildTickets = (parentId) =>
    childrenByParentId.get(String(parentId)) || [];

  // Expand / collapse Story rows in the Tickets Table
  const toggleStory = (storyId) => {
    setExpandedStories((previous) => ({
      ...previous,
      [storyId]: !previous[storyId],
    }));
  };

  const parentTitleById = useMemo(() => {
    const map = new Map();
    for (const t of tickets) {
      if (t.id != null) map.set(String(t.id), t.title);
    }
    return map;
  }, [tickets]);

  const roots = useMemo(
    () => visible.filter((ticket) => !ticket.parentId),
    [visible]
  );

  const {
    totalTicketsCount,
    newActiveTickets,
    inProgressTickets,
    resolvedTickets,
    closedTickets,
  } = useMemo(() => {
    let newActive = 0;
    let inProgress = 0;
    let resolved = 0;
    let closed = 0;

    for (const ticket of tickets) {
      const label = toBoardStatusLabel(ticket.status);
      if (label === "New / Active") newActive += 1;
      else if (label === "In Progress") inProgress += 1;
      else if (label === "Resolved / Done") resolved += 1;
      else if (label === "Closed") closed += 1;
    }

    return {
      totalTicketsCount: tickets.length,
      newActiveTickets: newActive,
      inProgressTickets: inProgress,
      resolvedTickets: resolved,
      closedTickets: closed,
    };
  }, [tickets]);

  const handleCreateTicket = async (event) => {
    event.preventDefault();

    if (!title.trim()) return;

    try {
      setSaving(true);
      setNotice("");

      const matchedProjectId =
        projectIdByName.get(normalizeStatusKey(newProject)) ||
        (backendProjects.some(
          (p) => String(p.project_id ?? p.id) === String(newProject)
        )
          ? newProject
          : undefined);
      const resolvedStatus = resolveStatusPayload(newStatus);
      const matchedPriorityId = priorityIdByName.get(
        normalizeStatusKey(newPriority)
      );

      const payload = {
        title: title.trim(),
        description: description.trim(),
        ticket_type: "STORY",
        ...(matchedProjectId
          ? { project_id: matchedProjectId }
          : newProject.trim()
            ? { project: newProject.trim() }
            : {}),
        ...(resolvedStatus.id
          ? { status_id: resolvedStatus.id }
          : { status: resolvedStatus.name }),
        ...(matchedPriorityId
          ? { priority_id: matchedPriorityId }
          : { priority: newPriority }),
      };

      const createResponse = await createTicket(payload);
      const rawCreated =
        createResponse?.data?.data ||
        createResponse?.data?.ticket ||
        createResponse?.ticket ||
        createResponse?.data ||
        createResponse;

      if (rawCreated && typeof rawCreated === "object") {
        const createdId = rawCreated.id ?? rawCreated.ticket_id;
        const optimisticItem = {
          ...payload,
          ...rawCreated,
          ...(createdId != null ? { id: createdId, ticket_id: createdId } : {}),
          created_at: rawCreated.created_at || new Date().toISOString(),
        };
        recentlyCreatedTicketsRef.current = [
          { item: optimisticItem, createdAtMs: Date.now() },
          ...recentlyCreatedTicketsRef.current,
        ];
        setRawTickets((prev) => [optimisticItem, ...prev]);
      }

      setShowCreate(false);
      setTitle("");
      setDescription("");
      setNewProject("");
      setNewPriority("Medium");
      setNewStatus("New / Active");

      setNotice("Story created successfully.");
      workspaceStore.invalidate(["tickets", "workItems", "dashboard"]);
      clearAxiosGetCache();
      await loadTickets({ force: true, silent: true });
    } catch (err) {
      console.error("Unable to create story:", err);

      setNotice(
        err.response?.data?.message ||
        err.message ||
        "Unable to create story."
      );
    } finally {
      setSaving(false);
    }
  };

  const changeStatus = async (ticketId, targetStatus) => {
    const displayLabel = toBoardStatusLabel(targetStatus);
    const currentTicket = tickets.find(
      (t) => String(t.id) === String(ticketId)
    );
    if (
      currentTicket &&
      normalizeStatusKey(currentTicket.status) ===
      normalizeStatusKey(displayLabel)
    ) {
      return;
    }

    const previousRawTickets = rawTickets;
    const previousSelected = selectedTicket;

    try {
      setNotice("");

      const resolved = resolveStatusPayload(displayLabel);
      const payload = resolved.id
        ? { status_id: resolved.id }
        : { status: displayLabel };

      // Optimistically move card immediately while updating backend
      setRawTickets((old) =>
        old.map((ticket) =>
          String(ticket.id ?? ticket.ticket_id) === String(ticketId)
            ? {
              ...ticket,
              status: {
                ...(typeof ticket.status === "object" ? ticket.status : {}),
                name: resolved.name || displayLabel,
                ...(resolved.id ? { status_id: resolved.id } : {}),
              },
              ...(resolved.id ? { status_id: resolved.id } : {}),
            }
            : ticket
        )
      );

      setSelectedTicket((old) =>
        old && String(old.id) === String(ticketId)
          ? {
            ...old,
            status: displayLabel,
            ...(resolved.id ? { status_id: resolved.id } : {}),
          }
          : old
      );

      await updateTicket(ticketId, payload);

      workspaceStore.invalidate(["tickets", "workItems", "dashboard"]);
      clearAxiosGetCache();
      void loadTickets({ force: true, silent: true });
    } catch (err) {
      console.error("Unable to update ticket status:", err);
      setRawTickets(previousRawTickets);
      setSelectedTicket(previousSelected);

      setNotice(
        err.response?.data?.message ||
        err.message ||
        "Unable to update ticket status."
      );
    }
  };

  const handleDeleteTicket = async () => {
    if (!deleteTarget) return;

    try {
      setDeleting(true);

      await deleteTicket(deleteTarget.id);

      setRawTickets((old) =>
        old.filter(
          (ticket) =>
            String(ticket.id ?? ticket.ticket_id) !== String(deleteTarget.id)
        )
      );

      setSelectedTicket(null);
      setDeleteTarget(null);
      setNotice("Ticket deleted successfully.");
      workspaceStore.invalidate(["tickets", "workItems", "dashboard"]);
      clearAxiosGetCache();
    } catch (err) {
      console.error("Unable to delete ticket:", err);

      setNotice(
        err.response?.data?.message ||
        err.message ||
        "Unable to delete ticket."
      );
    } finally {
      setDeleting(false);
    }
  };

  const handleDrop = async (event, status) => {
    event.preventDefault();

    const id =
      event.dataTransfer.getData("text/plain") || draggedId;

    if (id) {
      await changeStatus(id, status);
    }

    setDraggedId(null);
    setDragOver("");
  };

  const handleCommentsLoaded = useCallback((ticketId, list) => {
    setRawTickets((old) =>
      old.map((ticket) =>
        String(ticket.id ?? ticket.ticket_id) === String(ticketId)
          ? { ...ticket, comments: list }
          : ticket
      )
    );
  }, []);

  return (
    <div className="min-h-screen w-full min-w-0 bg-[#080e1b] p-0 text-slate-100 sm:p-3 lg:p-5 xl:p-6">
      <div className="mx-auto w-full max-w-[1700px] min-w-0">

        {/* Page Header */}
        <header className="mb-6 flex min-w-0 flex-col justify-between gap-4 lg:mb-7 lg:flex-row lg:items-start">
          <div className="min-w-0">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-blue-400">
              Workspace / Manage
            </p>

            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Tickets
            </h1>

            <p className="mt-2 text-sm text-slate-400">
              Plan, track and collaborate on your team's work.
            </p>
          </div>

          <div className="flex w-full min-w-0 flex-col gap-3 sm:flex-row lg:w-auto">
            <div className="relative w-full min-w-0 sm:w-72">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
                <Icon name="search" />
              </span>

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search tickets..."
                className="h-11 w-full rounded-xl border border-[#263650] bg-[#101a2d] pl-10 pr-4 text-sm outline-none placeholder:text-slate-500 focus:border-blue-500"
              />
            </div>

            <button
              onClick={() => setShowCreate(true)}
              className="inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white shadow-lg shadow-blue-950/30 hover:bg-blue-500 sm:w-auto"
            >
              <Icon name="plus" />
              Create Story
            </button>
          </div>
        </header>

        {/* Notification */}
        {notice && (
          <div className="mb-4 flex items-start justify-between gap-3 rounded-xl border border-[#34445f] bg-[#101a2d] px-4 py-3 text-sm text-slate-300">
            <span>{notice}</span>

            <button
              onClick={() => setNotice("")}
              className="shrink-0 text-slate-500 hover:text-white"
              aria-label="Dismiss message"
            >
              <Icon name="close" size={15} />
            </button>
          </div>
        )}

        {/* Dynamic Summary Cards */}
        <section
          className={`mb-6 grid grid-cols-2 gap-2.5 sm:gap-3 ${activeTab === "Stories & Tasks"
            ? "xl:grid-cols-3"
            : "xl:grid-cols-4"
            }`}
        >
          {(activeTab === "Stories & Tasks"
            ? [
              {
                label: "Stories",
                value: workItemCounts.stories,
                note: "Total stories",
                icon: "book-open",
                tone: "text-purple-300 bg-purple-500/10",
              },
              {
                label: "Tasks",
                value: workItemCounts.tasks,
                note: "Total tasks",
                icon: "board",
                tone: "text-amber-300 bg-amber-500/10",
              },
              {
                label: "Employees",
                value: workItemCounts.employees,
                note: "Team members",
                icon: "users",
                tone: "text-emerald-300 bg-emerald-500/10",
              },
            ]
            : [
              {
                label: "Total tickets",
                value: totalTicketsCount,
                note: "Across all projects",
                icon: "table",
                tone: "text-blue-300 bg-blue-500/10",
              },
              {
                label: "New / Active",
                value: newActiveTickets,
                note: "New & active tickets",
                icon: "board",
                tone: "text-blue-300 bg-blue-500/10",
              },
              {
                label: "In Progress",
                value: inProgressTickets,
                note: "Being worked on",
                icon: "calendar",
                tone: "text-amber-300 bg-amber-500/10",
              },
              {
                label: "Resolved / Done",
                value: resolvedTickets,
                note: closedTickets ? `${closedTickets} closed` : "Completed tickets",
                icon: "table",
                tone: "text-emerald-300 bg-emerald-500/10",
              },
            ]
          ).map((stat) => (
            <div
              key={stat.label}
              className="min-w-0 rounded-2xl border border-[#263650] bg-[#101a2d] p-3.5 sm:p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-xs text-slate-400 sm:text-sm">
                  {stat.label}
                </span>

                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl sm:h-10 sm:w-10 ${stat.tone}`}
                >
                  <Icon name={stat.icon} size={18} />
                </span>
              </div>

              <div className="mt-2.5 flex items-end justify-between gap-2 sm:mt-3">
                <span className="text-2xl font-bold text-white sm:text-3xl">
                  {stat.value}
                </span>

                <span className="truncate text-right text-[11px] text-slate-500 sm:text-xs">
                  {stat.note}
                </span>
              </div>
            </div>
          ))}
        </section>


        {/* <nav className="mb-5 flex w-full flex-nowrap items-center gap-1.5 overflow-x-auto rounded-xl border border-[#263650] bg-[#101a2d] p-1.5 sm:w-fit">
          {["Tickets", "Stories & Tasks", "Ticket Activity"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`shrink-0 rounded-lg px-3 py-2.5 text-xs font-semibold transition sm:px-4 sm:text-sm ${activeTab === tab
                  ? "bg-blue-600 text-white shadow"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
                }`}
            >
              {tab}
            </button>
          ))}
        </nav> */}


        {/* Combined Navigation + Filters */}
        <section className="mb-5 flex min-w-0 flex-col justify-between gap-3 rounded-xl border border-[#263650] bg-[#101a2d] p-2 sm:flex-row sm:items-center">

          {/* Tabs on the left */}
          <nav className="flex min-w-0 flex-nowrap items-center gap-1 overflow-x-auto">
            {[
              "Table",
              "Board",
              "Stories & Tasks",
              "Ticket Activity",
            ].map((tab) => (
              <button
                key={tab}
                onClick={() => {
                  if (tab === "Table" || tab === "Board") {
                    setActiveTab("Tickets");
                    setView(tab);
                  } else {
                    setActiveTab(tab);
                  }
                }}
                className={`shrink-0 rounded-lg px-3 py-2.5 text-xs font-semibold transition sm:px-4 sm:text-sm ${(activeTab === "Tickets" && view === tab) ||
                  activeTab === tab
                  ? "bg-blue-600 text-white shadow"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
                  }`}
              >
                {tab}
              </button>
            ))}
          </nav>

          {/* Filters on the right */}
          {activeTab === "Tickets" && (
            <div className="grid w-full min-w-0 grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:justify-end">
              <select
                value={project}
                onChange={(event) => setProject(event.target.value)}
                className={`${inputClass} min-w-0 sm:!w-[160px]`}
              >
                {projects.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>

              <select
                value={priority}
                onChange={(event) => setPriority(event.target.value)}
                className={`${inputClass} min-w-0 sm:!w-[145px]`}
              >
                <option>All Priorities</option>
                <option>Critical</option>
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>

              <button
                onClick={() => {
                  setProject("All Projects");
                  setPriority("All Priorities");
                  setSearch("");
                }}
                className="col-span-2 h-11 shrink-0 rounded-lg border border-[#263650] px-3 text-xs text-slate-400 hover:bg-white/5 hover:text-white sm:col-span-1 sm:w-auto"
              >
                Reset
              </button>
            </div>
          )}
        </section>

        {/* Stories & Tasks - unchanged */}
        {activeTab === "Stories & Tasks" && (
          <WorkItems
            onCountsChange={setWorkItemCounts}
            onWorkItemsChanged={handleWorkItemsChanged}
          />
        )}

        {/* Ticket Activity */}
        {activeTab === "Ticket Activity" && (
          <TicketActivity tickets={visible} />
        )}

        {/* Tickets - Table and Board */}
        {activeTab === "Tickets" && (
          <div className="min-w-0 space-y-5">

            {/* Ticket Filters */}
            {/* <section className="flex min-w-0 flex-col justify-between gap-3 rounded-2xl border border-[#263650] bg-[#101a2d] p-3 sm:p-4 lg:flex-row lg:items-center">
              <div className="inline-flex w-fit shrink-0 rounded-xl border border-[#263650] bg-[#0b1425] p-1">
                {["Table", "Board"].map((item) => (
                  <button
                    key={item}
                    onClick={() => setView(item)}
                    className={`rounded-lg px-4 py-2 text-sm font-semibold ${view === item
                      ? "bg-blue-600 text-white shadow"
                      : "text-slate-400 hover:text-white"
                      }`}
                  >
                    {item}
                  </button>
                ))}
              </div>

              <div className="grid w-full min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 lg:flex lg:w-auto lg:flex-wrap lg:justify-end">
                <select
                  value={project}
                  onChange={(event) => setProject(event.target.value)}
                  className={`${inputClass} min-w-0 sm:col-span-1 sm:!w-full lg:!w-[180px]`}
                >
                  {projects.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>

                <select
                  value={priority}
                  onChange={(event) => setPriority(event.target.value)}
                  className={`${inputClass} min-w-0 sm:col-span-1 sm:!w-full lg:!w-[160px]`}
                >
                  <option>All Priorities</option>
                  <option>Critical</option>
                  <option>High</option>
                  <option>Medium</option>
                  <option>Low</option>
                </select>

                <button
                  onClick={() => {
                    setProject("All Projects");
                    setPriority("All Priorities");
                    setSearch("");
                  }}
                  className="h-11 w-full rounded-lg border border-[#263650] px-3 text-xs text-slate-400 hover:bg-white/5 hover:text-white sm:col-span-2 lg:w-auto"
                >
                  Reset filters
                </button>
              </div>
            </section> */}

            {/* Loading */}
            {loading ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {statusOptions.map((column) => (
                  <div
                    key={column}
                    className="min-h-[300px] animate-pulse rounded-2xl border border-[#263650] bg-[#0d1729] p-4"
                  >
                    <div className="mb-5 h-4 w-28 rounded bg-slate-700/50" />
                    <div className="h-28 rounded-xl bg-slate-700/30" />
                    <div className="mt-3 h-28 rounded-xl bg-slate-700/30" />
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="rounded-2xl border border-rose-500/20 bg-[#101a2d] p-6 text-center sm:p-8">
                <p className="text-sm text-rose-300">{error}</p>

                <button
                  onClick={() => loadTickets({ force: true })}
                  className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
                >
                  Retry
                </button>
              </div>
            ) : view === "Board" ? (

              /* Kanban Board */
              <div
                className={`grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2 ${boardColumns.length >= 5
                  ? "xl:grid-cols-5"
                  : boardColumns.length === 4
                    ? "xl:grid-cols-4"
                    : "xl:grid-cols-3"
                  }`}
              >
                {boardColumns.map((col) => {
                  const status = col.label;
                  const column = visible.filter(
                    (ticket) =>
                      normalizeStatusKey(ticket.status) ===
                      normalizeStatusKey(status)
                  );

                  return (
                    <section
                      key={status}
                      onDragEnter={(event) => {
                        event.preventDefault();
                        setDragOver(status);
                      }}
                      onDragOver={(event) => {
                        event.preventDefault();
                        event.dataTransfer.dropEffect = "move";
                        if (dragOver !== status) setDragOver(status);
                      }}
                      onDragLeave={(event) => {
                        if (!event.currentTarget.contains(event.relatedTarget)) {
                          setDragOver("");
                        }
                      }}
                      onDrop={(event) => handleDrop(event, status)}
                      className={`min-h-[300px] min-w-0 rounded-2xl border bg-[#0d1729] p-3 transition sm:min-h-[420px] sm:p-4 ${dragOver === status
                        ? "border-blue-400 bg-blue-500/[0.06] ring-1 ring-blue-400/40"
                        : "border-[#263650]"
                        }`}
                    >
                      <div className="mb-4 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`h-2.5 w-2.5 rounded-full ${col.dot}`}
                          />

                          <h2 className="text-sm font-bold text-white">
                            {status}
                          </h2>

                          <span className="rounded-md bg-[#1a2941] px-2 py-0.5 text-[11px] text-slate-400">
                            {column.length}
                          </span>
                        </div>
                      </div>

                      <div className="min-w-0 w-full space-y-3">
                        {column.map((ticket) => {
                          const children = getChildTickets(ticket.id);

                          return (
                            <TicketCard
                              key={ticket.id}
                              ticket={ticket}
                              children={children}
                              parentTitle={
                                ticket.parentId
                                  ? parentTitleById.get(String(ticket.parentId)) || ""
                                  : ""
                              }
                              isDragging={String(draggedId) === String(ticket.id)}
                              onOpen={setSelectedTicket}
                              onDragStart={(event, id) => {
                                event.dataTransfer.setData(
                                  "text/plain",
                                  String(id)
                                );

                                event.dataTransfer.effectAllowed = "move";
                                setDraggedId(id);
                              }}
                              onDragEnd={() => {
                                setDraggedId(null);
                                setDragOver("");
                              }}
                            />
                          );
                        })}

                        {!column.length && (
                          <div className="rounded-xl border border-dashed border-[#34445f] px-4 py-10 text-center text-xs text-slate-600">
                            No tickets in this column.
                          </div>
                        )}

                        <button
                          onClick={() => {
                            setNewStatus(status);
                            setShowCreate(true);
                          }}
                          className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#34445f] py-3 text-xs font-semibold text-slate-500 hover:border-blue-500/50 hover:text-blue-300"
                        >
                          <Icon name="plus" size={15} />
                          Add story
                        </button>
                      </div>
                    </section>
                  );
                })}
              </div>
            ) : (

              /* Ticket Table - Parent / Child Hierarchy */
              <section className="min-w-0 overflow-hidden rounded-2xl border border-[#263650] bg-[#101a2d]">
                <div className="border-b border-[#263650] px-4 py-4 sm:px-5">
                  <h2 className="text-sm font-bold text-white">
                    All tickets
                  </h2>

                  <p className="mt-1 text-xs text-slate-500">
                    Expand a Story to view its child Tasks. Select a row to view details.
                  </p>
                </div>

                {/* Mobile Ticket Cards */}
                <div className="divide-y divide-[#263650] md:hidden">
                  {roots.length === 0 ? (
                    <div className="px-4 py-12 text-center text-sm text-slate-500">
                      No tickets found.
                    </div>
                  ) : (
                    roots.map((ticket) => {
                      const children = getChildTickets(ticket.id);
                      const isExpanded = !!expandedStories[ticket.id];

                      return (
                        <div key={ticket.id} className="p-4">
                          <div
                            onClick={() => setSelectedTicket(ticket)}
                            className="cursor-pointer space-y-2.5"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex min-w-0 items-center gap-2">
                                {children.length > 0 && (
                                  <button
                                    type="button"
                                    onClick={(event) => {
                                      event.stopPropagation();
                                      toggleStory(ticket.id);
                                    }}
                                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#34445f] bg-[#17243a] text-slate-300 transition hover:border-blue-500 hover:text-blue-300"
                                    aria-label={
                                      isExpanded
                                        ? "Collapse child tasks"
                                        : "Expand child tasks"
                                    }
                                  >
                                    <span className="text-base leading-none">
                                      {isExpanded ? "⌄" : "›"}
                                    </span>
                                  </button>
                                )}
                                <TypeBadge type={ticket.ticketType} />
                              </div>

                              <Badge status={ticket.status} />
                            </div>

                            <p className="break-all text-[10px] text-slate-500">
                              {ticket.id}
                            </p>

                            <h3 className="break-words [overflow-wrap:anywhere] text-sm font-semibold text-slate-100">
                              {ticket.title}
                            </h3>

                            {ticket.ticketType === "STORY" &&
                              children.length > 0 && (
                                <p className="text-[11px] text-blue-300">
                                  {children.length} child{" "}
                                  {children.length === 1 ? "task" : "tasks"}
                                </p>
                              )}

                            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                              <span className="rounded-md border border-[#2a3b57] bg-[#0c1628] px-2 py-0.5 text-[11px] text-slate-400">
                                {ticket.project}
                              </span>
                              <Priority value={ticket.priority} />
                            </div>

                            <div className="flex items-center justify-between gap-2 border-t border-[#263650]/70 pt-2.5 text-xs text-slate-400">
                              <div className="flex min-w-0 items-center gap-2">
                                <Avatar name={ticket.assignee} />
                                <span className="truncate">{ticket.assignee}</span>
                              </div>
                              <span className="shrink-0 text-[11px] text-slate-500">
                                Due: {ticket.due}
                              </span>
                            </div>
                          </div>

                          {isExpanded && children.length > 0 && (
                            <div className="mt-3 space-y-2 border-l-2 border-blue-500/40 pl-3">
                              {children.map((child) => (
                                <div
                                  key={child.id}
                                  onClick={() => setSelectedTicket(child)}
                                  className="cursor-pointer rounded-xl border border-[#263650] bg-[#0c1628] p-3"
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <TypeBadge type={child.ticketType} />
                                    <Badge status={child.status} />
                                  </div>
                                  <p className="mt-1.5 break-all text-[10px] text-slate-500">
                                    {child.id}
                                  </p>
                                  <p className="mt-1 break-words [overflow-wrap:anywhere] text-xs font-medium text-slate-200">
                                    {child.title}
                                  </p>
                                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                                    <span>{child.assignee}</span>
                                    <Priority value={child.priority} />
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Desktop Table */}
                <div className="hidden w-full overflow-x-auto md:block">
                  <table className="w-full min-w-[860px] text-left text-sm">
                    <thead className="bg-[#0c1526] text-xs text-slate-500">
                      <tr>
                        {[
                          "Ticket",
                          "Type",
                          "Project",
                          "Status",
                          "Priority",
                          "Assignee",
                          "Due date",
                        ].map((heading) => (
                          <th
                            key={heading}
                            className="px-5 py-4 font-medium"
                          >
                            {heading}
                          </th>
                        ))}
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-[#263650]">
                      {roots.map((ticket) => {
                        const children = getChildTickets(ticket.id);
                        const isExpanded = !!expandedStories[ticket.id];

                        return (
                          <React.Fragment key={ticket.id}>
                            {/* Parent Story or standalone ticket */}
                            <tr
                              onClick={() => setSelectedTicket(ticket)}
                              className="cursor-pointer transition hover:bg-white/[0.04]"
                            >
                              <td className="px-5 py-4">
                                <div className="flex items-center gap-3">
                                  {children.length > 0 ? (
                                    <button
                                      type="button"
                                      onClick={(event) => {
                                        event.stopPropagation();
                                        toggleStory(ticket.id);
                                      }}
                                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#34445f] bg-[#17243a] text-slate-300 transition hover:border-blue-500 hover:text-blue-300"
                                      aria-label={
                                        isExpanded
                                          ? "Collapse child tasks"
                                          : "Expand child tasks"
                                      }
                                    >
                                      <span className="text-lg leading-none">
                                        {isExpanded ? "⌄" : "›"}
                                      </span>
                                    </button>
                                  ) : (
                                    <span className="w-7 shrink-0" />
                                  )}

                                  <div className="min-w-0">
                                    <p className="text-[10px] text-slate-500">
                                      {ticket.id}
                                    </p>

                                    <p className="mt-1 max-w-xs break-words [overflow-wrap:anywhere] font-semibold text-slate-100">
                                      {ticket.title}
                                    </p>

                                    {ticket.ticketType === "STORY" &&
                                      children.length > 0 && (
                                        <p className="mt-1 text-[11px] text-blue-300">
                                          {children.length} child{" "}
                                          {children.length === 1
                                            ? "task"
                                            : "tasks"}
                                        </p>
                                      )}
                                  </div>
                                </div>
                              </td>

                              <td className="px-5 py-4">
                                <TypeBadge type={ticket.ticketType} />
                              </td>

                              <td className="px-5 py-4 text-slate-400">
                                {ticket.project}
                              </td>

                              <td className="px-5 py-4">
                                <Badge status={ticket.status} />
                              </td>

                              <td className="px-5 py-4">
                                <Priority value={ticket.priority} />
                              </td>

                              <td className="px-5 py-4 text-slate-300">
                                {ticket.assignee}
                              </td>

                              <td className="px-5 py-4 text-slate-400">
                                {ticket.due}
                              </td>
                            </tr>

                            {/* Nested child Tasks */}
                            {isExpanded &&
                              children.map((child, index) => (
                                <tr
                                  key={child.id}
                                  onClick={() => setSelectedTicket(child)}
                                  className="cursor-pointer bg-[#0c1628]/80 transition hover:bg-blue-500/[0.06]"
                                >
                                  <td className="px-5 py-3">
                                    <div className="flex items-center gap-3 pl-10">
                                      <span className="text-lg text-blue-400">
                                        {index === children.length - 1
                                          ? "└"
                                          : "├"}
                                      </span>

                                      <div className="min-w-0">
                                        <p className="text-[10px] text-slate-500">
                                          {child.id}
                                        </p>

                                        <p className="mt-1 text-sm font-medium text-slate-300">
                                          {child.title}
                                        </p>
                                      </div>
                                    </div>
                                  </td>

                                  <td className="px-5 py-3">
                                    <TypeBadge type={child.ticketType} />
                                  </td>

                                  <td className="px-5 py-3 text-slate-500">
                                    {child.project}
                                  </td>

                                  <td className="px-5 py-3">
                                    <Badge status={child.status} />
                                  </td>

                                  <td className="px-5 py-3">
                                    <Priority value={child.priority} />
                                  </td>

                                  <td className="px-5 py-3 text-slate-400">
                                    {child.assignee}
                                  </td>

                                  <td className="px-5 py-3 text-slate-500">
                                    {child.due}
                                  </td>
                                </tr>
                              ))}
                          </React.Fragment>
                        );
                      })}

                      {!roots.length && (
                        <tr>
                          <td
                            colSpan="7"
                            className="px-5 py-12 text-center text-sm text-slate-500"
                          >
                            No tickets found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </div>
        )}
      </div>

      {/* Ticket Details */}
      {selectedTicket && (
        <TicketDetails
          key={selectedTicket.id}
          ticket={selectedTicket}
          statuses={statusOptions}
          children={
            selectedTicket.ticketType === "STORY"
              ? getChildTickets(selectedTicket.id)
              : []
          }
          onClose={() => setSelectedTicket(null)}
          onStatusChange={changeStatus}
          onDelete={setDeleteTarget}
          onCommentsLoaded={handleCommentsLoaded}
        />
      )}

      {/* Create Story Modal */}
      {showCreate && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/65 p-3 backdrop-blur-sm sm:p-4"
          onClick={() => !saving && setShowCreate(false)}
        >
          <form
            onSubmit={handleCreateTicket}
            onClick={(event) => event.stopPropagation()}
            className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#2a3b57] bg-[#0e192c] p-4 shadow-2xl sm:max-h-none sm:overflow-visible sm:p-6"
          >
            <div className="mb-5 flex items-start justify-between">
              <div>
                <h2 className="text-xl font-bold text-white">
                  Create Story
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Add a new story to your project.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white"
              >
                <Icon name="close" />
              </button>
            </div>

            <label className="mb-2 block text-xs font-semibold text-slate-400">
              Story title *
            </label>

            <input
              autoFocus
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Enter story title"
              className="mb-4 h-11 w-full rounded-xl border border-[#2a3b57] bg-[#111c31] px-3 text-sm text-white outline-none focus:border-blue-500"
              required
            />

            <label className="mb-2 block text-xs font-semibold text-slate-400">
              Description
            </label>

            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={2}
              placeholder="Describe the story..."
              className="mb-4 w-full resize-none rounded-xl border border-[#2a3b57] bg-[#111c31] px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
            />

            <label className="mb-2 block text-xs font-semibold text-slate-400">
              Project
            </label>

            {backendProjects.length > 0 ? (
              <select
                value={newProject}
                onChange={(event) => setNewProject(event.target.value)}
                className={`mb-4 ${inputClass}`}
              >
                <option value="">Select project</option>
                {backendProjects.map((p) => {
                  const id = p.project_id ?? p.id;
                  const label = p.project_name ?? p.name;
                  return (
                    <option key={id} value={id}>
                      {label}
                    </option>
                  );
                })}
              </select>
            ) : (
              <input
                value={newProject}
                onChange={(event) => setNewProject(event.target.value)}
                placeholder="Enter project name"
                className="mb-4 h-11 w-full rounded-xl border border-[#2a3b57] bg-[#111c31] px-3 text-sm text-white outline-none focus:border-blue-500"
              />
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-400">
                  Status
                </label>

                <select
                  value={newStatus}
                  onChange={(event) => setNewStatus(event.target.value)}
                  className={inputClass}
                >
                  {statusOptions.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-400">
                  Priority
                </label>

                <select
                  value={newPriority}
                  onChange={(event) => setNewPriority(event.target.value)}
                  className={inputClass}
                >
                  {priorityOptions.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="rounded-xl border border-[#34445f] px-5 py-2.5 text-sm font-semibold text-slate-300 hover:bg-white/5"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className={buttonClass}
              >
                {saving ? "Creating..." : "Create Story"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 p-3 sm:p-4">
          <div className="w-full max-w-sm rounded-2xl border border-[#2a3b57] bg-[#0e192c] p-5 shadow-2xl">
            <h2 className="text-lg font-bold text-white">
              Delete ticket?
            </h2>

            <p className="mt-2 break-words text-sm text-slate-400">
              Are you sure you want to delete "{deleteTarget.title}"?
            </p>

            <div className="mt-6 flex flex-col-reverse justify-end gap-2 sm:flex-row">
              <button
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="rounded-xl border border-[#34445f] px-4 py-2 text-sm text-slate-300"
              >
                Cancel
              </button>

              <button
                onClick={handleDeleteTicket}
                disabled={deleting}
                className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-500 disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
