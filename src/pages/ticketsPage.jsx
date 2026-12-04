// import { useEffect, useMemo, useState } from "react";
// import {
//   getTickets,
//   createTicket,
//   updateTicket,
//   deleteTicket,
// } from "../api/tickets.js";

// import WorkItems from "../components/tickets/workItems.jsx";

// const COLUMNS = ["Open", "In Progress", "Resolved"];

// const statusStyle = {
//   Open: "bg-blue-500/15 text-blue-300 border-blue-500/25",
//   "In Progress": "bg-amber-500/15 text-amber-300 border-amber-500/25",
//   Resolved: "bg-emerald-500/15 text-emerald-300 border-emerald-500/25",
// };

// const priorityStyle = {
//   Low: "bg-sky-500/10 text-sky-300",
//   Medium: "bg-amber-500/10 text-amber-300",
//   High: "bg-rose-500/10 text-rose-300",
//   Critical: "bg-red-500/15 text-red-300",
// };

// const inputClass =
//   "h-11 w-full rounded-xl border border-[#2a3b57] bg-[#111c31] px-3 text-sm text-slate-200 outline-none focus:border-blue-500";

// const buttonClass =
//   "rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50";

// // Handle common API response structures
// const getResponseList = (response) => {
//   const data = response?.data ?? response;

//   if (Array.isArray(data)) return data;
//   if (Array.isArray(data?.data)) return data.data;
//   if (Array.isArray(data?.tickets)) return data.tickets;
//   if (Array.isArray(data?.results)) return data.results;

//   return [];
// };

// // Normalize API ticket data before displaying it
// const normalizeTicket = (ticket) => {
//   const assignee =
//     typeof ticket.assignee === "object"
//       ? ticket.assignee?.name || ticket.assignee?.full_name
//       : ticket.assignee;

//   const project =
//     typeof ticket.project === "object"
//       ? ticket.project?.name
//       : ticket.project;

//   const status =
//     typeof ticket.status === "object"
//       ? ticket.status?.name
//       : ticket.status;

//   const priority =
//     typeof ticket.priority === "object"
//       ? ticket.priority?.name
//       : ticket.priority;

//   return {
//     ...ticket,

//     id: ticket.id ?? ticket.ticket_id,
//     title: ticket.title ?? ticket.name ?? "Untitled ticket",
//     description: ticket.description ?? "",

//     project: project || ticket.project_name || "—",
//     status: status || "Open",
//     priority: priority || "Medium",
//     assignee: assignee || ticket.assignee_name || "Unassigned",

//     // NEW: Identify Story, Task or regular Ticket
//     ticketType: String(
//       ticket.ticket_type || ticket.type || "TICKET"
//     ).toUpperCase(),

//     due:
//       ticket.due_date || ticket.dueDate
//         ? new Date(
//           ticket.due_date || ticket.dueDate
//         ).toLocaleDateString()
//         : "Not set",

//     comments: Array.isArray(ticket.comments)
//       ? ticket.comments
//       : [],

//     activity: Array.isArray(ticket.activity)
//       ? ticket.activity
//       : [],

//     parentId:
//       ticket.parent_ticket_id ??
//       ticket.parent_id ??
//       ticket.parentId ??
//       null,
//   };
// };

// function Icon({ name, size = 17 }) {
//   const paths = {
//     search: (
//       <>
//         <circle cx="11" cy="11" r="7" />
//         <path d="m20 20-4-4" />
//       </>
//     ),

//     board: (
//       <>
//         <rect x="3" y="4" width="8" height="16" rx="1.5" />
//         <rect x="13" y="4" width="8" height="7" rx="1.5" />
//         <rect x="13" y="13" width="8" height="7" rx="1.5" />
//       </>
//     ),

//     table: (
//       <>
//         <rect x="3" y="4" width="18" height="16" rx="2" />
//         <path d="M3 10h18M9 4v16M15 10v10" />
//       </>
//     ),

//     plus: <path d="M12 5v14M5 12h14" />,

//     close: <path d="m18 6-12 12M6 6l12 12" />,

//     calendar: (
//       <>
//         <rect x="3" y="5" width="18" height="16" rx="2" />
//         <path d="M16 3v4M8 3v4M3 10h18" />
//       </>
//     ),

//     more: (
//       <>
//         <circle cx="5" cy="12" r="1" fill="currentColor" />
//         <circle cx="12" cy="12" r="1" fill="currentColor" />
//         <circle cx="19" cy="12" r="1" fill="currentColor" />
//       </>
//     ),
//   };

//   return (
//     <svg
//       width={size}
//       height={size}
//       viewBox="0 0 24 24"
//       fill="none"
//       stroke="currentColor"
//       strokeWidth="1.8"
//       strokeLinecap="round"
//       strokeLinejoin="round"
//       aria-hidden="true"
//     >
//       {paths[name]}
//     </svg>
//   );
// }

// function Badge({ status }) {
//   return (
//     <span
//       className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${statusStyle[status] ||
//         "border-slate-700 bg-slate-800 text-slate-300"
//         }`}
//     >
//       <span className="h-1.5 w-1.5 rounded-full bg-current" />
//       {status}
//     </span>
//   );
// }

// function Priority({ value }) {
//   return (
//     <span
//       className={`rounded-md px-2 py-1 text-[11px] font-semibold ${priorityStyle[value] || "bg-slate-800 text-slate-300"
//         }`}
//     >
//       {value}
//     </span>
//   );
// }

// // NEW: Story / Task / Ticket type badge
// function TypeBadge({ type }) {
//   const normalizedType = String(type || "TICKET").toUpperCase();

//   const styles = {
//     STORY:
//       "border-purple-500/30 bg-purple-500/10 text-purple-300",

//     TASK:
//       "border-blue-500/30 bg-blue-500/10 text-blue-300",

//     TICKET:
//       "border-slate-500/30 bg-slate-500/10 text-slate-300",
//   };

//   const labels = {
//     STORY: "Story",
//     TASK: "Task",
//     TICKET: "Ticket",
//   };

//   return (
//     <span
//       className={`inline-flex items-center rounded-md border px-2.5 py-1 text-[11px] font-semibold ${styles[normalizedType] || styles.TICKET
//         }`}
//     >
//       {labels[normalizedType] || "Ticket"}
//     </span>
//   );
// }

// function Avatar({ name = "Unassigned" }) {
//   const initials = String(name)
//     .split(" ")
//     .filter(Boolean)
//     .slice(0, 2)
//     .map((part) => part[0])
//     .join("")
//     .toUpperCase();

//   return (
//     <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-blue-300/20 bg-gradient-to-br from-blue-500 to-indigo-600 text-[10px] font-semibold text-white">
//       {initials || "NA"}
//     </span>
//   );
// }

// function TicketCard({ ticket, children, onOpen, onDragStart }) {
//   const completed = children.filter(
//     (child) => child.status === "Resolved"
//   ).length;

//   return (
//     <article
//       draggable
//       onDragStart={(event) => onDragStart(event, ticket.id)}
//       onClick={() => onOpen(ticket)}
//       className="cursor-pointer rounded-xl border border-[#263650] bg-[#111c31] p-3.5 transition hover:-translate-y-0.5 hover:border-blue-500/60 hover:bg-[#15223a]"
//     >
//       <div className="mb-2 flex items-center justify-between">
//         <span className="text-[11px] font-semibold tracking-wide text-slate-500">
//           {ticket.id}
//         </span>

//         <Icon name="more" size={16} />
//       </div>

//       <h3 className="text-sm font-semibold leading-5 text-slate-100">
//         {ticket.title}
//       </h3>

//       <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">
//         {ticket.description || "No description added."}
//       </p>

//       {children.length > 0 && (
//         <div className="mt-3 rounded-lg border border-blue-500/15 bg-blue-500/[0.04] p-2.5">
//           <div className="mb-2 flex justify-between text-[11px]">
//             <span className="font-medium text-blue-200">
//               Child tickets · {children.length}
//             </span>

//             <span className="text-slate-400">
//               {completed}/{children.length} done
//             </span>
//           </div>

//           <div className="h-1.5 overflow-hidden rounded-full bg-[#263650]">
//             <div
//               className="h-full rounded-full bg-emerald-500"
//               style={{
//                 width: `${(completed / children.length) * 100}%`,
//               }}
//             />
//           </div>

//           <div className="mt-2 space-y-1.5">
//             {children.map((child) => (
//               <div
//                 key={child.id}
//                 className="flex items-center gap-2 text-[11px] text-slate-400"
//               >
//                 <span className="text-slate-500">{child.id}</span>

//                 <span className="min-w-0 flex-1 truncate">
//                   {child.title}
//                 </span>

//                 <span>{child.status}</span>
//               </div>
//             ))}
//           </div>
//         </div>
//       )}

//       <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
//         <span className="rounded-md border border-[#2a3b57] bg-[#0c1628] px-2 py-1 text-[10px] text-slate-400">
//           {ticket.project}
//         </span>

//         <div className="flex items-center gap-2">
//           <Priority value={ticket.priority} />
//           <Avatar name={ticket.assignee} />
//         </div>
//       </div>

//       <div className="mt-3 flex items-center justify-between border-t border-[#263650] pt-2.5 text-[11px] text-slate-500">
//         <span className="flex items-center gap-1.5">
//           <Icon name="calendar" size={13} />
//           {ticket.due}
//         </span>

//         <span>{ticket.comments.length} comments</span>
//       </div>
//     </article>
//   );
// }

// function TicketDetails({
//   ticket,
//   onClose,
//   onStatusChange,
//   onDelete,
// }) {
//   if (!ticket) return null;

//   return (
//     <div
//       className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-[2px]"
//       onClick={onClose}
//     >
//       <aside
//         onClick={(event) => event.stopPropagation()}
//         className="flex h-full w-full max-w-[560px] flex-col border-l border-[#263650] bg-[#0c1527] shadow-2xl"
//       >
//         <div className="border-b border-[#263650] p-4 sm:p-6">
//           <div className="mb-4 flex items-center justify-between">
//             <Badge status={ticket.status} />

//             <button
//               onClick={onClose}
//               className="rounded-lg border border-[#2a3b57] p-2 text-slate-400 hover:bg-white/5 hover:text-white"
//               aria-label="Close details"
//             >
//               <Icon name="close" />
//             </button>
//           </div>

//           <p className="text-xs font-semibold tracking-wide text-slate-500">
//             {ticket.id}
//           </p>

//           <h2 className="mt-1 break-words text-xl font-bold text-white">
//             {ticket.title}
//           </h2>

//           <p className="mt-2 text-sm leading-6 text-slate-400">
//             {ticket.description || "No description added."}
//           </p>

//           <div className="mt-4 flex flex-wrap items-center gap-2">
//             <select
//               value={ticket.status}
//               onChange={(event) =>
//                 onStatusChange(ticket.id, event.target.value)
//               }
//               className={`${inputClass} w-auto max-w-full`}
//             >
//               {COLUMNS.map((status) => (
//                 <option key={status}>{status}</option>
//               ))}
//             </select>

//             <Priority value={ticket.priority} />
//           </div>
//         </div>

//         <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6">
//           <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
//             <div className="rounded-xl border border-[#263650] bg-[#111c31] p-4">
//               <p className="text-xs text-slate-500">Assignee</p>

//               <div className="mt-2 flex items-center gap-2">
//                 <Avatar name={ticket.assignee} />

//                 <span className="break-words text-sm text-slate-200">
//                   {ticket.assignee}
//                 </span>
//               </div>
//             </div>

//             <div className="rounded-xl border border-[#263650] bg-[#111c31] p-4">
//               <p className="text-xs text-slate-500">Project</p>

//               <p className="mt-3 break-words text-sm font-medium text-slate-200">
//                 {ticket.project}
//               </p>
//             </div>
//           </div>

//           <div className="rounded-xl border border-[#263650] bg-[#111c31] p-4">
//             <p className="text-xs font-semibold text-slate-400">
//               Description
//             </p>

//             <p className="mt-2 text-sm leading-6 text-slate-300">
//               {ticket.description || "No description added."}
//             </p>
//           </div>

//           <div className="rounded-xl border border-[#263650] bg-[#111c31] p-4">
//             <p className="text-xs font-semibold text-slate-400">
//               Comments
//             </p>

//             {ticket.comments.length ? (
//               ticket.comments.map((comment, index) => (
//                 <p
//                   key={comment.id || index}
//                   className="mt-3 text-sm text-slate-300"
//                 >
//                   {comment.text || comment.comment}
//                 </p>
//               ))
//             ) : (
//               <p className="mt-3 text-sm text-slate-500">
//                 No comments available.
//               </p>
//             )}
//           </div>

//           <div className="rounded-xl border border-rose-500/20 bg-rose-500/[0.04] p-4">
//             <p className="text-sm font-semibold text-rose-300">
//               Delete ticket
//             </p>

//             <p className="mt-1 text-xs text-slate-500">
//               This action will remove this ticket.
//             </p>

//             <button
//               onClick={() => onDelete(ticket)}
//               className="mt-3 rounded-lg border border-rose-500/30 px-4 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/10"
//             >
//               Delete ticket
//             </button>
//           </div>
//         </div>
//       </aside>
//     </div>
//   );
// }

// function TicketActivity({ tickets }) {
//   const activities = [...tickets]
//     .filter((ticket) => ticket.created_at)
//     .sort(
//       (a, b) =>
//         new Date(b.created_at).getTime() -
//         new Date(a.created_at).getTime()
//     );

//   return (
//     <section className="rounded-2xl border border-[#263650] bg-[#101a2d] p-4 sm:p-6">
//       <div className="mb-6">
//         <h2 className="text-lg font-bold text-white">
//           Recent Ticket Activity
//         </h2>

//         <p className="mt-1 text-sm text-slate-500">
//           Track recently created tickets, stories and tasks.
//         </p>
//       </div>

//       {activities.length === 0 ? (
//         <div className="rounded-xl border border-dashed border-[#34445f] py-14 text-center">
//           <p className="text-sm font-medium text-slate-300">
//             No activity available yet.
//           </p>

//           <p className="mt-2 text-xs text-slate-500">
//             Newly created tickets will appear here.
//           </p>
//         </div>
//       ) : (
//         <div className="relative ml-2 space-y-6 border-l border-[#34445f] pl-6">
//           {activities.map((ticket) => {
//             const creator = ticket.creator?.name || "Unknown user";
//             const date = new Date(ticket.created_at);

//             return (
//               <article key={ticket.id} className="relative">
//                 <span className="absolute -left-[31px] top-1 flex h-3 w-3 rounded-full border-2 border-blue-400 bg-[#101a2d]" />

//                 <div className="rounded-xl border border-[#263650] bg-[#111c31] p-4 transition hover:border-blue-500/40">
//                   <div className="flex flex-wrap items-center justify-between gap-2">
//                     <span className="rounded-md bg-blue-500/10 px-2.5 py-1 text-[11px] font-semibold text-blue-300">
//                       {ticket.ticket_type || "TICKET"}
//                     </span>

//                     <span className="text-xs text-slate-500">
//                       {Number.isNaN(date.getTime())
//                         ? "Date unavailable"
//                         : date.toLocaleString()}
//                     </span>
//                   </div>

//                   <h3 className="mt-3 break-words text-sm font-semibold text-white">
//                     {ticket.title}
//                   </h3>

//                   <p className="mt-2 text-xs text-slate-400">
//                     <span className="text-blue-300">{creator}</span>
//                     {" created this "}
//                     {(ticket.ticket_type || "ticket").toLowerCase()}.
//                   </p>

//                   <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
//                     <span className="rounded-md bg-[#0c1628] px-2.5 py-1">
//                       {ticket.project}
//                     </span>

//                     <span className="rounded-md bg-[#0c1628] px-2.5 py-1">
//                       {ticket.id}
//                     </span>

//                     <span className="rounded-md bg-[#0c1628] px-2.5 py-1">
//                       {ticket.status}
//                     </span>
//                   </div>
//                 </div>
//               </article>
//             );
//           })}
//         </div>
//       )}
//     </section>
//   );
// }

// export default function TicketsPage() {
//   const [tickets, setTickets] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [notice, setNotice] = useState("");

//   const [activeTab, setActiveTab] = useState("Tickets");
//   const [view, setView] = useState("Table");

//   const [search, setSearch] = useState("");
//   const [project, setProject] = useState("All Projects");
//   const [priority, setPriority] = useState("All Priorities");

//   const [selectedTicket, setSelectedTicket] = useState(null);
//   const [draggedId, setDraggedId] = useState(null);
//   const [dragOver, setDragOver] = useState("");

//   const [showCreate, setShowCreate] = useState(false);
//   const [saving, setSaving] = useState(false);

//   const [title, setTitle] = useState("");
//   const [description, setDescription] = useState("");
//   const [newProject, setNewProject] = useState("");
//   const [newPriority, setNewPriority] = useState("Medium");
//   const [newStatus, setNewStatus] = useState("Open");

//   const [deleteTarget, setDeleteTarget] = useState(null);
//   const [deleting, setDeleting] = useState(false);

//   const loadTickets = async () => {
//     try {
//       setLoading(true);
//       setError("");

//       const response = await getTickets();
//       const records = getResponseList(response).map(normalizeTicket);

//       setTickets(records);
//     } catch (err) {
//       console.error("Unable to load tickets:", err);

//       setError(
//         err.response?.data?.message ||
//         err.message ||
//         "Unable to load tickets. Please try again."
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     loadTickets();
//   }, []);

//   const projects = useMemo(
//     () => [
//       "All Projects",
//       ...new Set(
//         tickets
//           .map((ticket) => ticket.project)
//           .filter((p) => p && p !== "—")
//       ),
//     ],
//     [tickets]
//   );

//   const visible = useMemo(() => {
//     return tickets.filter((ticket) => {
//       const searchText = [
//         ticket.id,
//         ticket.title,
//         ticket.description,
//         ticket.project,
//         ticket.assignee,
//         ticket.ticketType,
//       ]
//         .join(" ")
//         .toLowerCase();

//       return (
//         searchText.includes(search.toLowerCase()) &&
//         (project === "All Projects" || ticket.project === project) &&
//         (priority === "All Priorities" || ticket.priority === priority)
//       );
//     });
//   }, [tickets, search, project, priority]);

//   const roots = visible.filter((ticket) => !ticket.parentId);

//   const inProgress = tickets.filter(
//     (ticket) => ticket.status === "In Progress"
//   ).length;

//   const resolved = tickets.filter(
//     (ticket) => ticket.status === "Resolved"
//   ).length;

//   const handleCreateTicket = async (event) => {
//     event.preventDefault();

//     if (!title.trim()) return;

//     try {
//       setSaving(true);
//       setNotice("");

//       await createTicket({
//         title: title.trim(),
//         description: description.trim(),
//         project: newProject.trim(),
//         status: newStatus,
//         priority: newPriority,
//       });

//       setShowCreate(false);
//       setTitle("");
//       setDescription("");
//       setNewProject("");
//       setNewPriority("Medium");
//       setNewStatus("Open");

//       setNotice("Ticket created successfully.");
//       await loadTickets();
//     } catch (err) {
//       console.error("Unable to create ticket:", err);

//       setNotice(
//         err.response?.data?.message ||
//         err.message ||
//         "Unable to create ticket."
//       );
//     } finally {
//       setSaving(false);
//     }
//   };

//   const changeStatus = async (ticketId, status) => {
//     try {
//       setNotice("");

//       await updateTicket(ticketId, { status });

//       setTickets((old) =>
//         old.map((ticket) =>
//           ticket.id === ticketId ? { ...ticket, status } : ticket
//         )
//       );

//       setSelectedTicket((old) =>
//         old?.id === ticketId ? { ...old, status } : old
//       );
//     } catch (err) {
//       console.error("Unable to update ticket status:", err);

//       setNotice(
//         err.response?.data?.message ||
//         err.message ||
//         "Unable to update ticket status."
//       );
//     }
//   };

//   const handleDeleteTicket = async () => {
//     if (!deleteTarget) return;

//     try {
//       setDeleting(true);

//       await deleteTicket(deleteTarget.id);

//       setTickets((old) =>
//         old.filter((ticket) => ticket.id !== deleteTarget.id)
//       );

//       setSelectedTicket(null);
//       setDeleteTarget(null);
//       setNotice("Ticket deleted successfully.");
//     } catch (err) {
//       console.error("Unable to delete ticket:", err);

//       setNotice(
//         err.response?.data?.message ||
//         err.message ||
//         "Unable to delete ticket."
//       );
//     } finally {
//       setDeleting(false);
//     }
//   };

//   const handleDrop = async (event, status) => {
//     event.preventDefault();

//     const id =
//       event.dataTransfer.getData("text/plain") || draggedId;

//     if (id) {
//       await changeStatus(id, status);
//     }

//     setDraggedId(null);
//     setDragOver("");
//   };

//   return (
//     <div className="min-h-screen w-full min-w-0 bg-[#080e1b] p-3 text-slate-100 sm:p-5 lg:p-6 xl:p-7">
//       <div className="mx-auto w-full max-w-[1700px] min-w-0">

//         {/* Page Header */}
//         <header className="mb-6 flex min-w-0 flex-col justify-between gap-4 lg:mb-7 lg:flex-row lg:items-start">
//           <div className="min-w-0">
//             <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-blue-400">
//               Workspace / Manage
//             </p>

//             <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
//               Tickets
//             </h1>

//             <p className="mt-2 text-sm text-slate-400">
//               Plan, track and collaborate on your team's work.
//             </p>
//           </div>

//           <div className="flex w-full min-w-0 flex-col gap-3 sm:flex-row lg:w-auto">
//             <div className="relative w-full min-w-0 sm:w-72">
//               <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
//                 <Icon name="search" />
//               </span>

//               <input
//                 value={search}
//                 onChange={(event) => setSearch(event.target.value)}
//                 placeholder="Search tickets..."
//                 className="h-11 w-full rounded-xl border border-[#263650] bg-[#101a2d] pl-10 pr-4 text-sm outline-none placeholder:text-slate-500 focus:border-blue-500"
//               />
//             </div>

//             <button
//               onClick={() => setShowCreate(true)}
//               className="inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white shadow-lg shadow-blue-950/30 hover:bg-blue-500 sm:w-auto"
//             >
//               <Icon name="plus" />
//               New ticket
//             </button>
//           </div>
//         </header>

//         {/* Notification */}
//         {notice && (
//           <div className="mb-4 flex items-start justify-between gap-3 rounded-xl border border-[#34445f] bg-[#101a2d] px-4 py-3 text-sm text-slate-300">
//             <span>{notice}</span>

//             <button
//               onClick={() => setNotice("")}
//               className="shrink-0 text-slate-500 hover:text-white"
//               aria-label="Dismiss message"
//             >
//               <Icon name="close" size={15} />
//             </button>
//           </div>
//         )}

//         {/* Summary Cards */}

//         <section className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
//           {[
//             {
//               label: "Total tickets",
//               value: tickets.length,
//               note: "Across all projects",
//               icon: "table",
//               tone: "text-blue-300 bg-blue-500/10",
//             },
//             {
//               label: "Stories",
//               value: storiesCount,
//               note: "Total stories",
//               icon: "book-open",
//               tone: "text-purple-300 bg-purple-500/10",
//             },
//             {
//               label: "Tasks",
//               value: tasksCount,
//               note: "Total tasks",
//               icon: "board",
//               tone: "text-amber-300 bg-amber-500/10",
//             },
//             {
//               label: "Employees",
//               value: employeesCount,
//               note: "Team members",
//               icon: "users",
//               tone: "text-emerald-300 bg-emerald-500/10",
//             },
//           ].map((stat) => (
//             <div
//               key={stat.label}
//               className="rounded-2xl border border-[#263650] bg-[#101a2d] p-4 sm:p-5"
//             >
//               <div className="flex items-center justify-between">
//                 <span className="text-sm text-slate-400">
//                   {stat.label}
//                 </span>

//                 <span
//                   className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.tone}`}
//                 >
//                   <Icon name={stat.icon} size={19} />
//                 </span>
//               </div>

//               <div className="mt-3 flex items-end justify-between gap-2">
//                 <span className="text-3xl font-bold text-white">
//                   {stat.value}
//                 </span>

//                 <span className="text-right text-xs text-slate-500">
//                   {stat.note}
//                 </span>
//               </div>
//             </div>
//           ))}
//         </section>

//         {/* Main Tabs */}
//         <nav className="mb-5 flex w-full flex-nowrap items-center gap-1.5 overflow-x-auto rounded-xl border border-[#263650] bg-[#101a2d] p-1.5 sm:w-fit">
//           {["Tickets", "Stories & Tasks", "Ticket Activity"].map((tab) => (
//             <button
//               key={tab}
//               onClick={() => setActiveTab(tab)}
//               className={`shrink-0 rounded-lg px-3 py-2.5 text-xs font-semibold transition sm:px-4 sm:text-sm ${activeTab === tab
//                 ? "bg-blue-600 text-white shadow"
//                 : "text-slate-400 hover:bg-white/5 hover:text-white"
//                 }`}
//             >
//               {tab}
//             </button>
//           ))}
//         </nav>

//         {/* Stories & Tasks */}
//         {activeTab === "Stories & Tasks" && <WorkItems />}

//         {/* Ticket Activity */}
//         {activeTab === "Ticket Activity" && (
//           <TicketActivity tickets={visible} />
//         )}

//         {/* Tickets - Table and Board */}
//         {activeTab === "Tickets" && (
//           <div className="min-w-0 space-y-5">

//             {/* Ticket Filters */}
//             <section className="flex min-w-0 flex-col justify-between gap-3 rounded-2xl border border-[#263650] bg-[#101a2d] p-3 sm:p-4 lg:flex-row lg:items-center">
//               <div className="inline-flex w-fit shrink-0 rounded-xl border border-[#263650] bg-[#0b1425] p-1">
//                 {["Table", "Board"].map((item) => (
//                   <button
//                     key={item}
//                     onClick={() => setView(item)}
//                     className={`rounded-lg px-4 py-2 text-sm font-semibold ${view === item
//                       ? "bg-blue-600 text-white shadow"
//                       : "text-slate-400 hover:text-white"
//                       }`}
//                   >
//                     {item}
//                   </button>
//                 ))}
//               </div>

//               <div className="grid w-full min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 lg:flex lg:w-auto lg:flex-wrap lg:justify-end">
//                 <select
//                   value={project}
//                   onChange={(event) => setProject(event.target.value)}
//                   className={`${inputClass} min-w-0 sm:col-span-1 sm:!w-full lg:!w-[180px]`}
//                 >
//                   {projects.map((item) => (
//                     <option key={item}>{item}</option>
//                   ))}
//                 </select>

//                 <select
//                   value={priority}
//                   onChange={(event) => setPriority(event.target.value)}
//                   className={`${inputClass} min-w-0 sm:col-span-1 sm:!w-full lg:!w-[160px]`}
//                 >
//                   <option>All Priorities</option>
//                   <option>Critical</option>
//                   <option>High</option>
//                   <option>Medium</option>
//                   <option>Low</option>
//                 </select>

//                 <button
//                   onClick={() => {
//                     setProject("All Projects");
//                     setPriority("All Priorities");
//                     setSearch("");
//                   }}
//                   className="h-11 w-full rounded-lg border border-[#263650] px-3 text-xs text-slate-400 hover:bg-white/5 hover:text-white sm:col-span-2 lg:w-auto"
//                 >
//                   Reset filters
//                 </button>
//               </div>
//             </section>

//             {/* Loading */}
//             {loading ? (
//               <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
//                 {COLUMNS.map((column) => (
//                   <div
//                     key={column}
//                     className="min-h-[300px] animate-pulse rounded-2xl border border-[#263650] bg-[#0d1729] p-4"
//                   >
//                     <div className="mb-5 h-4 w-28 rounded bg-slate-700/50" />
//                     <div className="h-28 rounded-xl bg-slate-700/30" />
//                     <div className="mt-3 h-28 rounded-xl bg-slate-700/30" />
//                   </div>
//                 ))}
//               </div>
//             ) : error ? (
//               <div className="rounded-2xl border border-rose-500/20 bg-[#101a2d] p-6 text-center sm:p-8">
//                 <p className="text-sm text-rose-300">{error}</p>

//                 <button
//                   onClick={loadTickets}
//                   className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
//                 >
//                   Retry
//                 </button>
//               </div>
//             ) : view === "Board" ? (

//               /* Kanban Board */
//               <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
//                 {COLUMNS.map((status) => {
//                   const column = roots.filter(
//                     (ticket) => ticket.status === status
//                   );

//                   return (
//                     <section
//                       key={status}
//                       onDragOver={(event) => {
//                         event.preventDefault();
//                         setDragOver(status);
//                       }}
//                       onDragLeave={() => setDragOver("")}
//                       onDrop={(event) => handleDrop(event, status)}
//                       className={`min-h-[300px] min-w-0 rounded-2xl border bg-[#0d1729] p-3 transition sm:min-h-[420px] sm:p-4 ${dragOver === status
//                         ? "border-blue-400 bg-blue-500/[0.04]"
//                         : "border-[#263650]"
//                         }`}
//                     >
//                       <div className="mb-4 flex items-center justify-between">
//                         <div className="flex items-center gap-2.5">
//                           <span
//                             className={`h-2.5 w-2.5 rounded-full ${status === "Open"
//                               ? "bg-blue-400"
//                               : status === "In Progress"
//                                 ? "bg-amber-400"
//                                 : "bg-emerald-400"
//                               }`}
//                           />

//                           <h2 className="text-sm font-bold text-white">
//                             {status}
//                           </h2>

//                           <span className="rounded-md bg-[#1a2941] px-2 py-0.5 text-[11px] text-slate-400">
//                             {column.length}
//                           </span>
//                         </div>
//                       </div>

//                       <div className="space-y-3">
//                         {column.map((ticket) => {
//                           const children = tickets.filter(
//                             (item) => item.parentId === ticket.id
//                           );

//                           return (
//                             <TicketCard
//                               key={ticket.id}
//                               ticket={ticket}
//                               children={children}
//                               onOpen={setSelectedTicket}
//                               onDragStart={(event, id) => {
//                                 event.dataTransfer.setData(
//                                   "text/plain",
//                                   String(id)
//                                 );

//                                 event.dataTransfer.effectAllowed = "move";
//                                 setDraggedId(id);
//                               }}
//                             />
//                           );
//                         })}

//                         {!column.length && (
//                           <div className="rounded-xl border border-dashed border-[#34445f] px-4 py-10 text-center text-xs text-slate-600">
//                             No tickets in this column.
//                           </div>
//                         )}

//                         <button
//                           onClick={() => {
//                             setNewStatus(status);
//                             setShowCreate(true);
//                           }}
//                           className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#34445f] py-3 text-xs font-semibold text-slate-500 hover:border-blue-500/50 hover:text-blue-300"
//                         >
//                           <Icon name="plus" size={15} />
//                           Add ticket
//                         </button>
//                       </div>
//                     </section>
//                   );
//                 })}
//               </div>
//             ) : (

//               /* Ticket Table */
//               <section className="min-w-0 overflow-hidden rounded-2xl border border-[#263650] bg-[#101a2d]">
//                 <div className="border-b border-[#263650] px-4 py-4 sm:px-5">
//                   <h2 className="text-sm font-bold text-white">
//                     All tickets
//                   </h2>

//                   <p className="mt-1 text-xs text-slate-500">
//                     Select a row to view ticket details.
//                   </p>
//                 </div>

//                 <div className="w-full overflow-x-auto">
//                   <table className="w-full min-w-[860px] text-left text-sm">
//                     <thead className="bg-[#0c1526] text-xs text-slate-500">
//                       <tr>
//                         {[
//                           "Ticket",
//                           "Type",
//                           "Project",
//                           "Status",
//                           "Priority",
//                           "Assignee",
//                           "Due date",
//                         ].map((heading) => (
//                           <th
//                             key={heading}
//                             className="px-5 py-4 font-medium"
//                           >
//                             {heading}
//                           </th>
//                         ))}
//                       </tr>
//                     </thead>

//                     <tbody className="divide-y divide-[#263650]">
//                       {visible.map((ticket) => (
//                         <tr
//                           key={ticket.id}
//                           onClick={() => setSelectedTicket(ticket)}
//                           className="cursor-pointer hover:bg-white/[0.04]"
//                         >
//                           {/* Ticket title */}
//                           <td className="px-5 py-4">
//                             <p className="text-[10px] text-slate-500">
//                               {ticket.id}
//                             </p>

//                             <p className="mt-1 font-semibold text-slate-100">
//                               {ticket.title}
//                             </p>
//                           </td>

//                           {/* NEW: Story / Task / Ticket type */}
//                           <td className="px-5 py-4">
//                             <TypeBadge type={ticket.ticketType} />
//                           </td>

//                           {/* Project */}
//                           <td className="px-5 py-4 text-slate-400">
//                             {ticket.project}
//                           </td>

//                           {/* Status */}
//                           <td className="px-5 py-4">
//                             <Badge status={ticket.status} />
//                           </td>

//                           {/* Priority */}
//                           <td className="px-5 py-4">
//                             <Priority value={ticket.priority} />
//                           </td>

//                           {/* Assignee */}
//                           <td className="px-5 py-4 text-slate-300">
//                             {ticket.assignee}
//                           </td>

//                           {/* Due date */}
//                           <td className="px-5 py-4 text-slate-400">
//                             {ticket.due}
//                           </td>
//                         </tr>
//                       ))}

//                       {!visible.length && (
//                         <tr>
//                           <td
//                             colSpan="7"
//                             className="px-5 py-12 text-center text-sm text-slate-500"
//                           >
//                             No tickets found.
//                           </td>
//                         </tr>
//                       )}
//                     </tbody>
//                   </table>
//                 </div>
//               </section>
//             )}
//           </div>
//         )}
//       </div>

//       {/* Ticket Details */}
//       {selectedTicket && (
//         <TicketDetails
//           ticket={selectedTicket}
//           onClose={() => setSelectedTicket(null)}
//           onStatusChange={changeStatus}
//           onDelete={setDeleteTarget}
//         />
//       )}

//       {/* Create Ticket Modal */}
//       {showCreate && (
//         <div
//           className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/65 p-3 backdrop-blur-sm sm:p-4"
//           onClick={() => !saving && setShowCreate(false)}
//         >
//           <form
//             onSubmit={handleCreateTicket}
//             onClick={(event) => event.stopPropagation()}
//             className="my-auto max-h-[95vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#2a3b57] bg-[#0e192c] p-4 shadow-2xl sm:p-6"
//           >
//             <div className="mb-5 flex items-start justify-between">
//               <div>
//                 <h2 className="text-xl font-bold text-white">
//                   Create ticket
//                 </h2>

//                 <p className="mt-1 text-sm text-slate-500">
//                   Add a new ticket to your project.
//                 </p>
//               </div>

//               <button
//                 type="button"
//                 onClick={() => setShowCreate(false)}
//                 className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white"
//               >
//                 <Icon name="close" />
//               </button>
//             </div>

//             <label className="mb-2 block text-xs font-semibold text-slate-400">
//               Ticket title *
//             </label>

//             <input
//               autoFocus
//               value={title}
//               onChange={(event) => setTitle(event.target.value)}
//               placeholder="Enter ticket title"
//               className="mb-4 h-11 w-full rounded-xl border border-[#2a3b57] bg-[#111c31] px-3 text-sm text-white outline-none focus:border-blue-500"
//               required
//             />

//             <label className="mb-2 block text-xs font-semibold text-slate-400">
//               Description
//             </label>

//             <textarea
//               value={description}
//               onChange={(event) => setDescription(event.target.value)}
//               rows={3}
//               placeholder="Describe the ticket..."
//               className="mb-4 w-full rounded-xl border border-[#2a3b57] bg-[#111c31] px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
//             />

//             <label className="mb-2 block text-xs font-semibold text-slate-400">
//               Project
//             </label>

//             <input
//               value={newProject}
//               onChange={(event) => setNewProject(event.target.value)}
//               placeholder="Enter project name"
//               className="mb-4 h-11 w-full rounded-xl border border-[#2a3b57] bg-[#111c31] px-3 text-sm text-white outline-none focus:border-blue-500"
//             />

//             <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
//               <div>
//                 <label className="mb-2 block text-xs font-semibold text-slate-400">
//                   Status
//                 </label>

//                 <select
//                   value={newStatus}
//                   onChange={(event) => setNewStatus(event.target.value)}
//                   className={inputClass}
//                 >
//                   {COLUMNS.map((status) => (
//                     <option key={status}>{status}</option>
//                   ))}
//                 </select>
//               </div>

//               <div>
//                 <label className="mb-2 block text-xs font-semibold text-slate-400">
//                   Priority
//                 </label>

//                 <select
//                   value={newPriority}
//                   onChange={(event) => setNewPriority(event.target.value)}
//                   className={inputClass}
//                 >
//                   <option>Low</option>
//                   <option>Medium</option>
//                   <option>High</option>
//                   <option>Critical</option>
//                 </select>
//               </div>
//             </div>

//             <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
//               <button
//                 type="button"
//                 onClick={() => setShowCreate(false)}
//                 className="rounded-xl border border-[#34445f] px-5 py-2.5 text-sm font-semibold text-slate-300 hover:bg-white/5"
//               >
//                 Cancel
//               </button>

//               <button
//                 type="submit"
//                 disabled={saving}
//                 className={buttonClass}
//               >
//                 {saving ? "Creating..." : "Create ticket"}
//               </button>
//             </div>
//           </form>
//         </div>
//       )}

//       {/* Delete Confirmation */}
//       {deleteTarget && (
//         <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 p-3 sm:p-4">
//           <div className="w-full max-w-sm rounded-2xl border border-[#2a3b57] bg-[#0e192c] p-5 shadow-2xl">
//             <h2 className="text-lg font-bold text-white">
//               Delete ticket?
//             </h2>

//             <p className="mt-2 break-words text-sm text-slate-400">
//               Are you sure you want to delete "{deleteTarget.title}"?
//             </p>

//             <div className="mt-6 flex flex-col-reverse justify-end gap-2 sm:flex-row">
//               <button
//                 onClick={() => setDeleteTarget(null)}
//                 disabled={deleting}
//                 className="rounded-xl border border-[#34445f] px-4 py-2 text-sm text-slate-300"
//               >
//                 Cancel
//               </button>

//               <button
//                 onClick={handleDeleteTicket}
//                 disabled={deleting}
//                 className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-500 disabled:opacity-50"
//               >
//                 {deleting ? "Deleting..." : "Delete"}
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }


// import { useEffect, useMemo, useState } from "react";
// import {
//   getTickets,
//   createTicket,
//   updateTicket,
//   deleteTicket,
// } from "../api/tickets.js";

// import WorkItems from "../components/tickets/workItems.jsx";

// const COLUMNS = ["Open", "In Progress", "Resolved"];

// const statusStyle = {
//   Open: "bg-blue-500/15 text-blue-300 border-blue-500/25",
//   "In Progress": "bg-amber-500/15 text-amber-300 border-amber-500/25",
//   Resolved: "bg-emerald-500/15 text-emerald-300 border-emerald-500/25",
// };

// const priorityStyle = {
//   Low: "bg-sky-500/10 text-sky-300",
//   Medium: "bg-amber-500/10 text-amber-300",
//   High: "bg-rose-500/10 text-rose-300",
//   Critical: "bg-red-500/15 text-red-300",
// };

// const inputClass =
//   "h-11 w-full rounded-xl border border-[#2a3b57] bg-[#111c31] px-3 text-sm text-slate-200 outline-none focus:border-blue-500";

// const buttonClass =
//   "rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50";

// // Handle common API response structures
// const getResponseList = (response) => {
//   const data = response?.data ?? response;

//   if (Array.isArray(data)) return data;
//   if (Array.isArray(data?.data)) return data.data;
//   if (Array.isArray(data?.tickets)) return data.tickets;
//   if (Array.isArray(data?.results)) return data.results;

//   return [];
// };

// // Normalize API ticket data before displaying it
// const normalizeTicket = (ticket) => {
//   const assignee =
//     typeof ticket.assignee === "object"
//       ? ticket.assignee?.name || ticket.assignee?.full_name
//       : ticket.assignee;

//   const project =
//     typeof ticket.project === "object"
//       ? ticket.project?.name
//       : ticket.project;

//   const status =
//     typeof ticket.status === "object"
//       ? ticket.status?.name
//       : ticket.status;

//   const priority =
//     typeof ticket.priority === "object"
//       ? ticket.priority?.name
//       : ticket.priority;

//   return {
//     ...ticket,

//     id: ticket.id ?? ticket.ticket_id,
//     title: ticket.title ?? ticket.name ?? "Untitled ticket",
//     description: ticket.description ?? "",

//     project: project || ticket.project_name || "—",
//     status: status || "Open",
//     priority: priority || "Medium",
//     assignee: assignee || ticket.assignee_name || "Unassigned",

//     ticketType: String(
//       ticket.ticket_type || ticket.type || "TICKET"
//     ).toUpperCase(),

//     due:
//       ticket.due_date || ticket.dueDate
//         ? new Date(
//           ticket.due_date || ticket.dueDate
//         ).toLocaleDateString()
//         : "Not set",

//     comments: Array.isArray(ticket.comments)
//       ? ticket.comments
//       : [],

//     activity: Array.isArray(ticket.activity)
//       ? ticket.activity
//       : [],

//     parentId:
//       ticket.parent_ticket_id ??
//       ticket.parent_id ??
//       ticket.parentId ??
//       null,
//   };
// };

// function Icon({ name, size = 17 }) {
//   const paths = {
//     search: (
//       <>
//         <circle cx="11" cy="11" r="7" />
//         <path d="m20 20-4-4" />
//       </>
//     ),

//     board: (
//       <>
//         <rect x="3" y="4" width="8" height="16" rx="1.5" />
//         <rect x="13" y="4" width="8" height="7" rx="1.5" />
//         <rect x="13" y="13" width="8" height="7" rx="1.5" />
//       </>
//     ),

//     table: (
//       <>
//         <rect x="3" y="4" width="18" height="16" rx="2" />
//         <path d="M3 10h18M9 4v16M15 10v10" />
//       </>
//     ),

//     plus: <path d="M12 5v14M5 12h14" />,

//     close: <path d="m18 6-12 12M6 6l12 12" />,

//     calendar: (
//       <>
//         <rect x="3" y="5" width="18" height="16" rx="2" />
//         <path d="M16 3v4M8 3v4M3 10h18" />
//       </>
//     ),

//     more: (
//       <>
//         <circle cx="5" cy="12" r="1" fill="currentColor" />
//         <circle cx="12" cy="12" r="1" fill="currentColor" />
//         <circle cx="19" cy="12" r="1" fill="currentColor" />
//       </>
//     ),

//     "book-open": (
//       <>
//         <path d="M12 7v14" />
//         <path d="M3 18V5a1 1 0 0 1 1-1h3a5 5 0 0 1 5 5 5 5 0 0 1 5-5h3a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-3a5 5 0 0 0-5 3 5 5 0 0 0-5-3H4a1 1 0 0 1-1-1Z" />
//       </>
//     ),

//     users: (
//       <>
//         <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
//         <circle cx="10" cy="7" r="4" />
//         <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
//       </>
//     ),
//   };

//   return (
//     <svg
//       width={size}
//       height={size}
//       viewBox="0 0 24 24"
//       fill="none"
//       stroke="currentColor"
//       strokeWidth="1.8"
//       strokeLinecap="round"
//       strokeLinejoin="round"
//       aria-hidden="true"
//     >
//       {paths[name]}
//     </svg>
//   );
// }

// function Badge({ status }) {
//   return (
//     <span
//       className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${statusStyle[status] ||
//         "border-slate-700 bg-slate-800 text-slate-300"
//         }`}
//     >
//       <span className="h-1.5 w-1.5 rounded-full bg-current" />
//       {status}
//     </span>
//   );
// }

// function Priority({ value }) {
//   return (
//     <span
//       className={`rounded-md px-2 py-1 text-[11px] font-semibold ${priorityStyle[value] || "bg-slate-800 text-slate-300"
//         }`}
//     >
//       {value}
//     </span>
//   );
// }

// function TypeBadge({ type }) {
//   const normalizedType = String(type || "TICKET").toUpperCase();

//   const styles = {
//     STORY: "border-purple-500/30 bg-purple-500/10 text-purple-300",
//     TASK: "border-blue-500/30 bg-blue-500/10 text-blue-300",
//     TICKET: "border-slate-500/30 bg-slate-500/10 text-slate-300",
//   };

//   const labels = {
//     STORY: "Story",
//     TASK: "Task",
//     TICKET: "Ticket",
//   };

//   return (
//     <span
//       className={`inline-flex items-center rounded-md border px-2.5 py-1 text-[11px] font-semibold ${styles[normalizedType] || styles.TICKET
//         }`}
//     >
//       {labels[normalizedType] || "Ticket"}
//     </span>
//   );
// }

// function Avatar({ name = "Unassigned" }) {
//   const initials = String(name)
//     .split(" ")
//     .filter(Boolean)
//     .slice(0, 2)
//     .map((part) => part[0])
//     .join("")
//     .toUpperCase();

//   return (
//     <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-blue-300/20 bg-gradient-to-br from-blue-500 to-indigo-600 text-[10px] font-semibold text-white">
//       {initials || "NA"}
//     </span>
//   );
// }

// function TicketCard({ ticket, children, onOpen, onDragStart }) {
//   const completed = children.filter(
//     (child) => child.status === "Resolved"
//   ).length;

//   return (
//     <article
//       draggable
//       onDragStart={(event) => onDragStart(event, ticket.id)}
//       onClick={() => onOpen(ticket)}
//       className="cursor-pointer rounded-xl border border-[#263650] bg-[#111c31] p-3.5 transition hover:-translate-y-0.5 hover:border-blue-500/60 hover:bg-[#15223a]"
//     >
//       <div className="mb-2 flex items-center justify-between">
//         <span className="text-[11px] font-semibold tracking-wide text-slate-500">
//           {ticket.id}
//         </span>

//         <Icon name="more" size={16} />
//       </div>

//       <h3 className="text-sm font-semibold leading-5 text-slate-100">
//         {ticket.title}
//       </h3>

//       <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">
//         {ticket.description || "No description added."}
//       </p>

//       {children.length > 0 && (
//         <div className="mt-3 rounded-lg border border-blue-500/15 bg-blue-500/[0.04] p-2.5">
//           <div className="mb-2 flex justify-between text-[11px]">
//             <span className="font-medium text-blue-200">
//               Child tickets · {children.length}
//             </span>

//             <span className="text-slate-400">
//               {completed}/{children.length} done
//             </span>
//           </div>

//           <div className="h-1.5 overflow-hidden rounded-full bg-[#263650]">
//             <div
//               className="h-full rounded-full bg-emerald-500"
//               style={{
//                 width: `${(completed / children.length) * 100}%`,
//               }}
//             />
//           </div>

//           <div className="mt-2 space-y-1.5">
//             {children.map((child) => (
//               <div
//                 key={child.id}
//                 className="flex items-center gap-2 text-[11px] text-slate-400"
//               >
//                 <span className="text-slate-500">{child.id}</span>

//                 <span className="min-w-0 flex-1 truncate">
//                   {child.title}
//                 </span>

//                 <span>{child.status}</span>
//               </div>
//             ))}
//           </div>
//         </div>
//       )}

//       <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
//         <span className="rounded-md border border-[#2a3b57] bg-[#0c1628] px-2 py-1 text-[10px] text-slate-400">
//           {ticket.project}
//         </span>

//         <div className="flex items-center gap-2">
//           <Priority value={ticket.priority} />
//           <Avatar name={ticket.assignee} />
//         </div>
//       </div>

//       <div className="mt-3 flex items-center justify-between border-t border-[#263650] pt-2.5 text-[11px] text-slate-500">
//         <span className="flex items-center gap-1.5">
//           <Icon name="calendar" size={13} />
//           {ticket.due}
//         </span>

//         <span>{ticket.comments.length} comments</span>
//       </div>
//     </article>
//   );
// }

// function TicketDetails({
//   ticket,
//   onClose,
//   onStatusChange,
//   onDelete,
// }) {
//   if (!ticket) return null;

//   return (
//     <div
//       className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-[2px]"
//       onClick={onClose}
//     >
//       <aside
//         onClick={(event) => event.stopPropagation()}
//         className="flex h-full w-full max-w-[560px] flex-col border-l border-[#263650] bg-[#0c1527] shadow-2xl"
//       >
//         <div className="border-b border-[#263650] p-4 sm:p-6">
//           <div className="mb-4 flex items-center justify-between">
//             <Badge status={ticket.status} />

//             <button
//               onClick={onClose}
//               className="rounded-lg border border-[#2a3b57] p-2 text-slate-400 hover:bg-white/5 hover:text-white"
//               aria-label="Close details"
//             >
//               <Icon name="close" />
//             </button>
//           </div>

//           <p className="text-xs font-semibold tracking-wide text-slate-500">
//             {ticket.id}
//           </p>

//           <h2 className="mt-1 break-words text-xl font-bold text-white">
//             {ticket.title}
//           </h2>

//           <p className="mt-2 text-sm leading-6 text-slate-400">
//             {ticket.description || "No description added."}
//           </p>

//           <div className="mt-4 flex flex-wrap items-center gap-2">
//             <select
//               value={ticket.status}
//               onChange={(event) =>
//                 onStatusChange(ticket.id, event.target.value)
//               }
//               className={`${inputClass} w-auto max-w-full`}
//             >
//               {COLUMNS.map((status) => (
//                 <option key={status}>{status}</option>
//               ))}
//             </select>

//             <Priority value={ticket.priority} />
//           </div>
//         </div>

//         <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6">
//           <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
//             <div className="rounded-xl border border-[#263650] bg-[#111c31] p-4">
//               <p className="text-xs text-slate-500">Assignee</p>

//               <div className="mt-2 flex items-center gap-2">
//                 <Avatar name={ticket.assignee} />

//                 <span className="break-words text-sm text-slate-200">
//                   {ticket.assignee}
//                 </span>
//               </div>
//             </div>

//             <div className="rounded-xl border border-[#263650] bg-[#111c31] p-4">
//               <p className="text-xs text-slate-500">Project</p>

//               <p className="mt-3 break-words text-sm font-medium text-slate-200">
//                 {ticket.project}
//               </p>
//             </div>
//           </div>

//           <div className="rounded-xl border border-[#263650] bg-[#111c31] p-4">
//             <p className="text-xs font-semibold text-slate-400">
//               Description
//             </p>

//             <p className="mt-2 text-sm leading-6 text-slate-300">
//               {ticket.description || "No description added."}
//             </p>
//           </div>

//           <div className="rounded-xl border border-[#263650] bg-[#111c31] p-4">
//             <p className="text-xs font-semibold text-slate-400">
//               Comments
//             </p>

//             {ticket.comments.length ? (
//               ticket.comments.map((comment, index) => (
//                 <p
//                   key={comment.id || index}
//                   className="mt-3 text-sm text-slate-300"
//                 >
//                   {comment.text || comment.comment}
//                 </p>
//               ))
//             ) : (
//               <p className="mt-3 text-sm text-slate-500">
//                 No comments available.
//               </p>
//             )}
//           </div>

//           <div className="rounded-xl border border-rose-500/20 bg-rose-500/[0.04] p-4">
//             <p className="text-sm font-semibold text-rose-300">
//               Delete ticket
//             </p>

//             <p className="mt-1 text-xs text-slate-500">
//               This action will remove this ticket.
//             </p>

//             <button
//               onClick={() => onDelete(ticket)}
//               className="mt-3 rounded-lg border border-rose-500/30 px-4 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/10"
//             >
//               Delete ticket
//             </button>
//           </div>
//         </div>
//       </aside>
//     </div>
//   );
// }

// function TicketActivity({ tickets }) {
//   const activities = [...tickets]
//     .filter((ticket) => ticket.created_at)
//     .sort(
//       (a, b) =>
//         new Date(b.created_at).getTime() -
//         new Date(a.created_at).getTime()
//     );

//   return (
//     <section className="rounded-2xl border border-[#263650] bg-[#101a2d] p-4 sm:p-6">
//       <div className="mb-6">
//         <h2 className="text-lg font-bold text-white">
//           Recent Ticket Activity
//         </h2>

//         <p className="mt-1 text-sm text-slate-500">
//           Track recently created tickets, stories and tasks.
//         </p>
//       </div>

//       {activities.length === 0 ? (
//         <div className="rounded-xl border border-dashed border-[#34445f] py-14 text-center">
//           <p className="text-sm font-medium text-slate-300">
//             No activity available yet.
//           </p>

//           <p className="mt-2 text-xs text-slate-500">
//             Newly created tickets will appear here.
//           </p>
//         </div>
//       ) : (
//         <div className="relative ml-2 space-y-6 border-l border-[#34445f] pl-6">
//           {activities.map((ticket) => {
//             const creator = ticket.creator?.name || "Unknown user";
//             const date = new Date(ticket.created_at);

//             return (
//               <article key={ticket.id} className="relative">
//                 <span className="absolute -left-[31px] top-1 flex h-3 w-3 rounded-full border-2 border-blue-400 bg-[#101a2d]" />

//                 <div className="rounded-xl border border-[#263650] bg-[#111c31] p-4 transition hover:border-blue-500/40">
//                   <div className="flex flex-wrap items-center justify-between gap-2">
//                     <span className="rounded-md bg-blue-500/10 px-2.5 py-1 text-[11px] font-semibold text-blue-300">
//                       {ticket.ticket_type || "TICKET"}
//                     </span>

//                     <span className="text-xs text-slate-500">
//                       {Number.isNaN(date.getTime())
//                         ? "Date unavailable"
//                         : date.toLocaleString()}
//                     </span>
//                   </div>

//                   <h3 className="mt-3 break-words text-sm font-semibold text-white">
//                     {ticket.title}
//                   </h3>

//                   <p className="mt-2 text-xs text-slate-400">
//                     <span className="text-blue-300">{creator}</span>
//                     {" created this "}
//                     {(ticket.ticket_type || "ticket").toLowerCase()}.
//                   </p>

//                   <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
//                     <span className="rounded-md bg-[#0c1628] px-2.5 py-1">
//                       {ticket.project}
//                     </span>

//                     <span className="rounded-md bg-[#0c1628] px-2.5 py-1">
//                       {ticket.id}
//                     </span>

//                     <span className="rounded-md bg-[#0c1628] px-2.5 py-1">
//                       {ticket.status}
//                     </span>
//                   </div>
//                 </div>
//               </article>
//             );
//           })}
//         </div>
//       )}
//     </section>
//   );
// }

// export default function TicketsPage() {
//   const [tickets, setTickets] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [notice, setNotice] = useState("");

//   // Counts received from WorkItems component
//   const [workItemCounts, setWorkItemCounts] = useState({
//     stories: 0,
//     tasks: 0,
//     employees: 0,
//   });

//   const [activeTab, setActiveTab] = useState("Tickets");
//   const [view, setView] = useState("Table");

//   const [search, setSearch] = useState("");
//   const [project, setProject] = useState("All Projects");
//   const [priority, setPriority] = useState("All Priorities");

//   const [selectedTicket, setSelectedTicket] = useState(null);
//   const [draggedId, setDraggedId] = useState(null);
//   const [dragOver, setDragOver] = useState("");

//   const [showCreate, setShowCreate] = useState(false);
//   const [saving, setSaving] = useState(false);

//   const [title, setTitle] = useState("");
//   const [description, setDescription] = useState("");
//   const [newProject, setNewProject] = useState("");
//   const [newPriority, setNewPriority] = useState("Medium");
//   const [newStatus, setNewStatus] = useState("Open");

//   const [deleteTarget, setDeleteTarget] = useState(null);
//   const [deleting, setDeleting] = useState(false);

//   const loadTickets = async () => {
//     try {
//       setLoading(true);
//       setError("");

//       const response = await getTickets();
//       const records = getResponseList(response).map(normalizeTicket);

//       setTickets(records);
//     } catch (err) {
//       console.error("Unable to load tickets:", err);

//       setError(
//         err.response?.data?.message ||
//         err.message ||
//         "Unable to load tickets. Please try again."
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     loadTickets();
//   }, []);

//   const projects = useMemo(
//     () => [
//       "All Projects",
//       ...new Set(
//         tickets
//           .map((ticket) => ticket.project)
//           .filter((p) => p && p !== "—")
//       ),
//     ],
//     [tickets]
//   );

//   const visible = useMemo(() => {
//     return tickets.filter((ticket) => {
//       const searchText = [
//         ticket.id,
//         ticket.title,
//         ticket.description,
//         ticket.project,
//         ticket.assignee,
//         ticket.ticketType,
//       ]
//         .join(" ")
//         .toLowerCase();

//       return (
//         searchText.includes(search.toLowerCase()) &&
//         (project === "All Projects" || ticket.project === project) &&
//         (priority === "All Priorities" || ticket.priority === priority)
//       );
//     });
//   }, [tickets, search, project, priority]);

//   const roots = visible.filter((ticket) => !ticket.parentId);

//   // Only regular tickets are included in the Tickets summary cards
//   const ticketRecords = tickets.filter(
//     (ticket) => ticket.ticketType === "TICKET"
//   );

//   const openTickets = ticketRecords.filter(
//     (ticket) => ticket.status === "Open"
//   ).length;

//   const inProgressTickets = ticketRecords.filter(
//     (ticket) => ticket.status === "In Progress"
//   ).length;

//   const resolvedTickets = ticketRecords.filter(
//     (ticket) => ticket.status === "Resolved"
//   ).length;

//   const handleCreateTicket = async (event) => {
//     event.preventDefault();

//     if (!title.trim()) return;

//     try {
//       setSaving(true);
//       setNotice("");

//       await createTicket({
//         title: title.trim(),
//         description: description.trim(),
//         project: newProject.trim(),
//         status: newStatus,
//         priority: newPriority,
//       });

//       setShowCreate(false);
//       setTitle("");
//       setDescription("");
//       setNewProject("");
//       setNewPriority("Medium");
//       setNewStatus("Open");

//       setNotice("Ticket created successfully.");
//       await loadTickets();
//     } catch (err) {
//       console.error("Unable to create ticket:", err);

//       setNotice(
//         err.response?.data?.message ||
//         err.message ||
//         "Unable to create ticket."
//       );
//     } finally {
//       setSaving(false);
//     }
//   };

//   const changeStatus = async (ticketId, status) => {
//     try {
//       setNotice("");

//       await updateTicket(ticketId, { status });

//       setTickets((old) =>
//         old.map((ticket) =>
//           ticket.id === ticketId ? { ...ticket, status } : ticket
//         )
//       );

//       setSelectedTicket((old) =>
//         old?.id === ticketId ? { ...old, status } : old
//       );
//     } catch (err) {
//       console.error("Unable to update ticket status:", err);

//       setNotice(
//         err.response?.data?.message ||
//         err.message ||
//         "Unable to update ticket status."
//       );
//     }
//   };

//   const handleDeleteTicket = async () => {
//     if (!deleteTarget) return;

//     try {
//       setDeleting(true);

//       await deleteTicket(deleteTarget.id);

//       setTickets((old) =>
//         old.filter((ticket) => ticket.id !== deleteTarget.id)
//       );

//       setSelectedTicket(null);
//       setDeleteTarget(null);
//       setNotice("Ticket deleted successfully.");
//     } catch (err) {
//       console.error("Unable to delete ticket:", err);

//       setNotice(
//         err.response?.data?.message ||
//         err.message ||
//         "Unable to delete ticket."
//       );
//     } finally {
//       setDeleting(false);
//     }
//   };

//   const handleDrop = async (event, status) => {
//     event.preventDefault();

//     const id =
//       event.dataTransfer.getData("text/plain") || draggedId;

//     if (id) {
//       await changeStatus(id, status);
//     }

//     setDraggedId(null);
//     setDragOver("");
//   };

//   return (
//     <div className="min-h-screen w-full min-w-0 bg-[#080e1b] p-3 text-slate-100 sm:p-5 lg:p-6 xl:p-7">
//       <div className="mx-auto w-full max-w-[1700px] min-w-0">

//         {/* Page Header */}
//         <header className="mb-6 flex min-w-0 flex-col justify-between gap-4 lg:mb-7 lg:flex-row lg:items-start">
//           <div className="min-w-0">
//             <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-blue-400">
//               Workspace / Manage
//             </p>

//             <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
//               Tickets
//             </h1>

//             <p className="mt-2 text-sm text-slate-400">
//               Plan, track and collaborate on your team's work.
//             </p>
//           </div>

//           <div className="flex w-full min-w-0 flex-col gap-3 sm:flex-row lg:w-auto">
//             <div className="relative w-full min-w-0 sm:w-72">
//               <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
//                 <Icon name="search" />
//               </span>

//               <input
//                 value={search}
//                 onChange={(event) => setSearch(event.target.value)}
//                 placeholder="Search tickets..."
//                 className="h-11 w-full rounded-xl border border-[#263650] bg-[#101a2d] pl-10 pr-4 text-sm outline-none placeholder:text-slate-500 focus:border-blue-500"
//               />
//             </div>

//             <button
//               onClick={() => setShowCreate(true)}
//               className="inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white shadow-lg shadow-blue-950/30 hover:bg-blue-500 sm:w-auto"
//             >
//               <Icon name="plus" />
//               New ticket
//             </button>
//           </div>
//         </header>

//         {/* Notification */}
//         {notice && (
//           <div className="mb-4 flex items-start justify-between gap-3 rounded-xl border border-[#34445f] bg-[#101a2d] px-4 py-3 text-sm text-slate-300">
//             <span>{notice}</span>

//             <button
//               onClick={() => setNotice("")}
//               className="shrink-0 text-slate-500 hover:text-white"
//               aria-label="Dismiss message"
//             >
//               <Icon name="close" size={15} />
//             </button>
//           </div>
//         )}

//         {/* Dynamic Summary Cards */}
//         <section
//           className={`mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 ${activeTab === "Stories & Tasks"
//             ? "xl:grid-cols-3"
//             : "xl:grid-cols-4"
//             }`}
//         >
//           {(activeTab === "Stories & Tasks"
//             ? [
//               {
//                 label: "Stories",
//                 value: workItemCounts.stories,
//                 note: "Total stories",
//                 icon: "book-open",
//                 tone: "text-purple-300 bg-purple-500/10",
//               },
//               {
//                 label: "Tasks",
//                 value: workItemCounts.tasks,
//                 note: "Total tasks",
//                 icon: "board",
//                 tone: "text-amber-300 bg-amber-500/10",
//               },
//               {
//                 label: "Employees",
//                 value: workItemCounts.employees,
//                 note: "Team members",
//                 icon: "users",
//                 tone: "text-emerald-300 bg-emerald-500/10",
//               },
//             ]
//             : [
//               {
//                 label: "Total tickets",
//                 value: ticketRecords.length,
//                 note: "Across all projects",
//                 icon: "table",
//                 tone: "text-blue-300 bg-blue-500/10",
//               },
//               {
//                 label: "Open",
//                 value: openTickets,
//                 note: "Open tickets",
//                 icon: "board",
//                 tone: "text-blue-300 bg-blue-500/10",
//               },
//               {
//                 label: "In Progress",
//                 value: inProgressTickets,
//                 note: "Being worked on",
//                 icon: "calendar",
//                 tone: "text-amber-300 bg-amber-500/10",
//               },
//               {
//                 label: "Resolved",
//                 value: resolvedTickets,
//                 note: "Completed tickets",
//                 icon: "table",
//                 tone: "text-emerald-300 bg-emerald-500/10",
//               },
//             ]
//           ).map((stat) => (
//             <div
//               key={stat.label}
//               className="rounded-2xl border border-[#263650] bg-[#101a2d] p-4 sm:p-5"
//             >
//               <div className="flex items-center justify-between">
//                 <span className="text-sm text-slate-400">
//                   {stat.label}
//                 </span>

//                 <span
//                   className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.tone}`}
//                 >
//                   <Icon name={stat.icon} size={19} />
//                 </span>
//               </div>

//               <div className="mt-3 flex items-end justify-between gap-2">
//                 <span className="text-3xl font-bold text-white">
//                   {stat.value}
//                 </span>

//                 <span className="text-right text-xs text-slate-500">
//                   {stat.note}
//                 </span>
//               </div>
//             </div>
//           ))}
//         </section>

//         {/* Main Tabs */}
//         <nav className="mb-5 flex w-full flex-nowrap items-center gap-1.5 overflow-x-auto rounded-xl border border-[#263650] bg-[#101a2d] p-1.5 sm:w-fit">
//           {["Tickets", "Stories & Tasks", "Ticket Activity"].map((tab) => (
//             <button
//               key={tab}
//               onClick={() => setActiveTab(tab)}
//               className={`shrink-0 rounded-lg px-3 py-2.5 text-xs font-semibold transition sm:px-4 sm:text-sm ${activeTab === tab
//                 ? "bg-blue-600 text-white shadow"
//                 : "text-slate-400 hover:bg-white/5 hover:text-white"
//                 }`}
//             >
//               {tab}
//             </button>
//           ))}
//         </nav>

//         {/* Stories & Tasks */}
//         {activeTab === "Stories & Tasks" && (
//           <WorkItems onCountsChange={setWorkItemCounts} />
//         )}

//         {/* Ticket Activity */}
//         {activeTab === "Ticket Activity" && (
//           <TicketActivity tickets={visible} />
//         )}

//         {/* Tickets - Table and Board */}
//         {activeTab === "Tickets" && (
//           <div className="min-w-0 space-y-5">

//             {/* Ticket Filters */}
//             <section className="flex min-w-0 flex-col justify-between gap-3 rounded-2xl border border-[#263650] bg-[#101a2d] p-3 sm:p-4 lg:flex-row lg:items-center">
//               <div className="inline-flex w-fit shrink-0 rounded-xl border border-[#263650] bg-[#0b1425] p-1">
//                 {["Table", "Board"].map((item) => (
//                   <button
//                     key={item}
//                     onClick={() => setView(item)}
//                     className={`rounded-lg px-4 py-2 text-sm font-semibold ${view === item
//                       ? "bg-blue-600 text-white shadow"
//                       : "text-slate-400 hover:text-white"
//                       }`}
//                   >
//                     {item}
//                   </button>
//                 ))}
//               </div>

//               <div className="grid w-full min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 lg:flex lg:w-auto lg:flex-wrap lg:justify-end">
//                 <select
//                   value={project}
//                   onChange={(event) => setProject(event.target.value)}
//                   className={`${inputClass} min-w-0 sm:col-span-1 sm:!w-full lg:!w-[180px]`}
//                 >
//                   {projects.map((item) => (
//                     <option key={item}>{item}</option>
//                   ))}
//                 </select>

//                 <select
//                   value={priority}
//                   onChange={(event) => setPriority(event.target.value)}
//                   className={`${inputClass} min-w-0 sm:col-span-1 sm:!w-full lg:!w-[160px]`}
//                 >
//                   <option>All Priorities</option>
//                   <option>Critical</option>
//                   <option>High</option>
//                   <option>Medium</option>
//                   <option>Low</option>
//                 </select>

//                 <button
//                   onClick={() => {
//                     setProject("All Projects");
//                     setPriority("All Priorities");
//                     setSearch("");
//                   }}
//                   className="h-11 w-full rounded-lg border border-[#263650] px-3 text-xs text-slate-400 hover:bg-white/5 hover:text-white sm:col-span-2 lg:w-auto"
//                 >
//                   Reset filters
//                 </button>
//               </div>
//             </section>

//             {/* Loading */}
//             {loading ? (
//               <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
//                 {COLUMNS.map((column) => (
//                   <div
//                     key={column}
//                     className="min-h-[300px] animate-pulse rounded-2xl border border-[#263650] bg-[#0d1729] p-4"
//                   >
//                     <div className="mb-5 h-4 w-28 rounded bg-slate-700/50" />
//                     <div className="h-28 rounded-xl bg-slate-700/30" />
//                     <div className="mt-3 h-28 rounded-xl bg-slate-700/30" />
//                   </div>
//                 ))}
//               </div>
//             ) : error ? (
//               <div className="rounded-2xl border border-rose-500/20 bg-[#101a2d] p-6 text-center sm:p-8">
//                 <p className="text-sm text-rose-300">{error}</p>

//                 <button
//                   onClick={loadTickets}
//                   className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
//                 >
//                   Retry
//                 </button>
//               </div>
//             ) : view === "Board" ? (

//               /* Kanban Board */
//               <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
//                 {COLUMNS.map((status) => {
//                   const column = roots.filter(
//                     (ticket) => ticket.status === status
//                   );

//                   return (
//                     <section
//                       key={status}
//                       onDragOver={(event) => {
//                         event.preventDefault();
//                         setDragOver(status);
//                       }}
//                       onDragLeave={() => setDragOver("")}
//                       onDrop={(event) => handleDrop(event, status)}
//                       className={`min-h-[300px] min-w-0 rounded-2xl border bg-[#0d1729] p-3 transition sm:min-h-[420px] sm:p-4 ${dragOver === status
//                         ? "border-blue-400 bg-blue-500/[0.04]"
//                         : "border-[#263650]"
//                         }`}
//                     >
//                       <div className="mb-4 flex items-center justify-between">
//                         <div className="flex items-center gap-2.5">
//                           <span
//                             className={`h-2.5 w-2.5 rounded-full ${status === "Open"
//                               ? "bg-blue-400"
//                               : status === "In Progress"
//                                 ? "bg-amber-400"
//                                 : "bg-emerald-400"
//                               }`}
//                           />

//                           <h2 className="text-sm font-bold text-white">
//                             {status}
//                           </h2>

//                           <span className="rounded-md bg-[#1a2941] px-2 py-0.5 text-[11px] text-slate-400">
//                             {column.length}
//                           </span>
//                         </div>
//                       </div>

//                       <div className="space-y-3">
//                         {column.map((ticket) => {
//                           const children = tickets.filter(
//                             (item) => item.parentId === ticket.id
//                           );

//                           return (
//                             <TicketCard
//                               key={ticket.id}
//                               ticket={ticket}
//                               children={children}
//                               onOpen={setSelectedTicket}
//                               onDragStart={(event, id) => {
//                                 event.dataTransfer.setData(
//                                   "text/plain",
//                                   String(id)
//                                 );

//                                 event.dataTransfer.effectAllowed = "move";
//                                 setDraggedId(id);
//                               }}
//                             />
//                           );
//                         })}

//                         {!column.length && (
//                           <div className="rounded-xl border border-dashed border-[#34445f] px-4 py-10 text-center text-xs text-slate-600">
//                             No tickets in this column.
//                           </div>
//                         )}

//                         <button
//                           onClick={() => {
//                             setNewStatus(status);
//                             setShowCreate(true);
//                           }}
//                           className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#34445f] py-3 text-xs font-semibold text-slate-500 hover:border-blue-500/50 hover:text-blue-300"
//                         >
//                           <Icon name="plus" size={15} />
//                           Add ticket
//                         </button>
//                       </div>
//                     </section>
//                   );
//                 })}
//               </div>
//             ) : (

//               /* Ticket Table */
//               <section className="min-w-0 overflow-hidden rounded-2xl border border-[#263650] bg-[#101a2d]">
//                 <div className="border-b border-[#263650] px-4 py-4 sm:px-5">
//                   <h2 className="text-sm font-bold text-white">
//                     All tickets
//                   </h2>

//                   <p className="mt-1 text-xs text-slate-500">
//                     Select a row to view ticket details.
//                   </p>
//                 </div>

//                 <div className="w-full overflow-x-auto">
//                   <table className="w-full min-w-[860px] text-left text-sm">
//                     <thead className="bg-[#0c1526] text-xs text-slate-500">
//                       <tr>
//                         {[
//                           "Ticket",
//                           "Type",
//                           "Project",
//                           "Status",
//                           "Priority",
//                           "Assignee",
//                           "Due date",
//                         ].map((heading) => (
//                           <th
//                             key={heading}
//                             className="px-5 py-4 font-medium"
//                           >
//                             {heading}
//                           </th>
//                         ))}
//                       </tr>
//                     </thead>

//                     <tbody className="divide-y divide-[#263650]">
//                       {visible.map((ticket) => (
//                         <tr
//                           key={ticket.id}
//                           onClick={() => setSelectedTicket(ticket)}
//                           className="cursor-pointer hover:bg-white/[0.04]"
//                         >
//                           <td className="px-5 py-4">
//                             <p className="text-[10px] text-slate-500">
//                               {ticket.id}
//                             </p>

//                             <p className="mt-1 font-semibold text-slate-100">
//                               {ticket.title}
//                             </p>
//                           </td>

//                           <td className="px-5 py-4">
//                             <TypeBadge type={ticket.ticketType} />
//                           </td>

//                           <td className="px-5 py-4 text-slate-400">
//                             {ticket.project}
//                           </td>

//                           <td className="px-5 py-4">
//                             <Badge status={ticket.status} />
//                           </td>

//                           <td className="px-5 py-4">
//                             <Priority value={ticket.priority} />
//                           </td>

//                           <td className="px-5 py-4 text-slate-300">
//                             {ticket.assignee}
//                           </td>

//                           <td className="px-5 py-4 text-slate-400">
//                             {ticket.due}
//                           </td>
//                         </tr>
//                       ))}

//                       {!visible.length && (
//                         <tr>
//                           <td
//                             colSpan="7"
//                             className="px-5 py-12 text-center text-sm text-slate-500"
//                           >
//                             No tickets found.
//                           </td>
//                         </tr>
//                       )}
//                     </tbody>
//                   </table>
//                 </div>
//               </section>
//             )}
//           </div>
//         )}
//       </div>

//       {/* Ticket Details */}
//       {selectedTicket && (
//         <TicketDetails
//           ticket={selectedTicket}
//           onClose={() => setSelectedTicket(null)}
//           onStatusChange={changeStatus}
//           onDelete={setDeleteTarget}
//         />
//       )}

//       {/* Create Ticket Modal */}
//       {showCreate && (
//         <div
//           className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/65 p-3 backdrop-blur-sm sm:p-4"
//           onClick={() => !saving && setShowCreate(false)}
//         >
//           <form
//             onSubmit={handleCreateTicket}
//             onClick={(event) => event.stopPropagation()}
//             className="my-auto max-h-[95vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#2a3b57] bg-[#0e192c] p-4 shadow-2xl sm:p-6"
//           >
//             <div className="mb-5 flex items-start justify-between">
//               <div>
//                 <h2 className="text-xl font-bold text-white">
//                   Create ticket
//                 </h2>

//                 <p className="mt-1 text-sm text-slate-500">
//                   Add a new ticket to your project.
//                 </p>
//               </div>

//               <button
//                 type="button"
//                 onClick={() => setShowCreate(false)}
//                 className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white"
//               >
//                 <Icon name="close" />
//               </button>
//             </div>

//             <label className="mb-2 block text-xs font-semibold text-slate-400">
//               Ticket title *
//             </label>

//             <input
//               autoFocus
//               value={title}
//               onChange={(event) => setTitle(event.target.value)}
//               placeholder="Enter ticket title"
//               className="mb-4 h-11 w-full rounded-xl border border-[#2a3b57] bg-[#111c31] px-3 text-sm text-white outline-none focus:border-blue-500"
//               required
//             />

//             <label className="mb-2 block text-xs font-semibold text-slate-400">
//               Description
//             </label>

//             <textarea
//               value={description}
//               onChange={(event) => setDescription(event.target.value)}
//               rows={3}
//               placeholder="Describe the ticket..."
//               className="mb-4 w-full rounded-xl border border-[#2a3b57] bg-[#111c31] px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
//             />

//             <label className="mb-2 block text-xs font-semibold text-slate-400">
//               Project
//             </label>

//             <input
//               value={newProject}
//               onChange={(event) => setNewProject(event.target.value)}
//               placeholder="Enter project name"
//               className="mb-4 h-11 w-full rounded-xl border border-[#2a3b57] bg-[#111c31] px-3 text-sm text-white outline-none focus:border-blue-500"
//             />

//             <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
//               <div>
//                 <label className="mb-2 block text-xs font-semibold text-slate-400">
//                   Status
//                 </label>

//                 <select
//                   value={newStatus}
//                   onChange={(event) => setNewStatus(event.target.value)}
//                   className={inputClass}
//                 >
//                   {COLUMNS.map((status) => (
//                     <option key={status}>{status}</option>
//                   ))}
//                 </select>
//               </div>

//               <div>
//                 <label className="mb-2 block text-xs font-semibold text-slate-400">
//                   Priority
//                 </label>

//                 <select
//                   value={newPriority}
//                   onChange={(event) => setNewPriority(event.target.value)}
//                   className={inputClass}
//                 >
//                   <option>Low</option>
//                   <option>Medium</option>
//                   <option>High</option>
//                   <option>Critical</option>
//                 </select>
//               </div>
//             </div>

//             <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
//               <button
//                 type="button"
//                 onClick={() => setShowCreate(false)}
//                 className="rounded-xl border border-[#34445f] px-5 py-2.5 text-sm font-semibold text-slate-300 hover:bg-white/5"
//               >
//                 Cancel
//               </button>

//               <button
//                 type="submit"
//                 disabled={saving}
//                 className={buttonClass}
//               >
//                 {saving ? "Creating..." : "Create ticket"}
//               </button>
//             </div>
//           </form>
//         </div>
//       )}

//       {/* Delete Confirmation */}
//       {deleteTarget && (
//         <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 p-3 sm:p-4">
//           <div className="w-full max-w-sm rounded-2xl border border-[#2a3b57] bg-[#0e192c] p-5 shadow-2xl">
//             <h2 className="text-lg font-bold text-white">
//               Delete ticket?
//             </h2>

//             <p className="mt-2 break-words text-sm text-slate-400">
//               Are you sure you want to delete "{deleteTarget.title}"?
//             </p>

//             <div className="mt-6 flex flex-col-reverse justify-end gap-2 sm:flex-row">
//               <button
//                 onClick={() => setDeleteTarget(null)}
//                 disabled={deleting}
//                 className="rounded-xl border border-[#34445f] px-4 py-2 text-sm text-slate-300"
//               >
//                 Cancel
//               </button>

//               <button
//                 onClick={handleDeleteTicket}
//                 disabled={deleting}
//                 className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-500 disabled:opacity-50"
//               >
//                 {deleting ? "Deleting..." : "Delete"}
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }



import React, { useEffect, useMemo, useState } from "react";
import {
  getTickets,
  createTicket,
  updateTicket,
  deleteTicket,
} from "../api/tickets.js";

import WorkItems from "../components/tickets/workItems.jsx";

const COLUMNS = ["Open", "In Progress", "Resolved"];

const statusStyle = {
  Open: "bg-blue-500/15 text-blue-300 border-blue-500/25",
  "In Progress": "bg-amber-500/15 text-amber-300 border-amber-500/25",
  Resolved: "bg-emerald-500/15 text-emerald-300 border-emerald-500/25",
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
const normalizeTicket = (ticket) => {
  const assignee =
    typeof ticket.assignee === "object"
      ? ticket.assignee?.name || ticket.assignee?.full_name
      : ticket.assignee;

  const project =
    typeof ticket.project === "object"
      ? ticket.project?.name
      : ticket.project;

  const status =
    typeof ticket.status === "object"
      ? ticket.status?.name
      : ticket.status;

  const priority =
    typeof ticket.priority === "object"
      ? ticket.priority?.name
      : ticket.priority;

  return {
    ...ticket,

    id: ticket.id ?? ticket.ticket_id,
    title: ticket.title ?? ticket.name ?? "Untitled ticket",
    description: ticket.description ?? "",

    project: project || ticket.project_name || "—",
    status: status || "Open",
    priority: priority || "Medium",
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

function TicketCard({ ticket, children, onOpen, onDragStart }) {
  const completed = children.filter(
    (child) => child.status === "Resolved"
  ).length;

  return (
    <article
      draggable
      onDragStart={(event) => onDragStart(event, ticket.id)}
      onClick={() => onOpen(ticket)}
      className="cursor-pointer rounded-xl border border-[#263650] bg-[#111c31] p-3.5 transition hover:-translate-y-0.5 hover:border-blue-500/60 hover:bg-[#15223a]"
    >
      <div className="mb-2 flex items-center justify-between">
        <span className="text-[11px] font-semibold tracking-wide text-slate-500">
          {ticket.id}
        </span>
        <Icon name="more" size={16} />
      </div>

      <h3 className="text-sm font-semibold leading-5 text-slate-100">
        {ticket.title}
      </h3>

      <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">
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
                className="flex items-center gap-2 text-[11px] text-slate-400"
              >
                <span className="text-slate-500">{child.id}</span>
                <span className="min-w-0 flex-1 truncate">
                  {child.title}
                </span>
                <span>{child.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <span className="rounded-md border border-[#2a3b57] bg-[#0c1628] px-2 py-1 text-[10px] text-slate-400">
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

function TicketDetails({
  ticket,
  children = [],
  onClose,
  onStatusChange,
  onDelete,
}) {
  if (!ticket) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <aside
        onClick={(event) => event.stopPropagation()}
        className="flex h-full w-full max-w-[560px] flex-col border-l border-[#263650] bg-[#0c1527] shadow-2xl"
      >
        <div className="border-b border-[#263650] p-4 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <Badge status={ticket.status} />

            <button
              onClick={onClose}
              className="rounded-lg border border-[#2a3b57] p-2 text-slate-400 hover:bg-white/5 hover:text-white"
              aria-label="Close details"
            >
              <Icon name="close" />
            </button>
          </div>

          <p className="text-xs font-semibold tracking-wide text-slate-500">
            {ticket.id}
          </p>

          <h2 className="mt-1 break-words text-xl font-bold text-white">
            {ticket.title}
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-400">
            {ticket.description || "No description added."}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <select
              value={ticket.status}
              onChange={(event) =>
                onStatusChange(ticket.id, event.target.value)
              }
              className={`${inputClass} w-auto max-w-full`}
            >
              {COLUMNS.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>

            <Priority value={ticket.priority} />
          </div>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-[#263650] bg-[#111c31] p-4">
              <p className="text-xs text-slate-500">Assignee</p>
              <div className="mt-2 flex items-center gap-2">
                <Avatar name={ticket.assignee} />
                <span className="break-words text-sm text-slate-200">
                  {ticket.assignee}
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-[#263650] bg-[#111c31] p-4">
              <p className="text-xs text-slate-500">Project</p>
              <p className="mt-3 break-words text-sm font-medium text-slate-200">
                {ticket.project}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#263650] bg-[#111c31] p-4">
            <p className="text-xs font-semibold text-slate-400">
              Description
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              {ticket.description || "No description added."}
            </p>
          </div>

          {/* Child Tasks - shown when a parent Story is opened */}
          {children.length > 0 && (
            <div className="rounded-xl border border-blue-500/20 bg-[#111c31] p-4">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-semibold text-blue-300">
                  Child Tasks
                </p>
                <span className="rounded-md bg-blue-500/10 px-2 py-1 text-xs text-blue-300">
                  {children.length} Tasks
                </span>
              </div>

              <div className="space-y-2">
                {children.map((child) => (
                  <div
                    key={child.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-[#263650] bg-[#0c1628] p-3"
                  >
                    <div className="min-w-0">
                      <p className="text-[10px] text-slate-500">
                        {child.id}
                      </p>
                      <p className="mt-1 text-sm font-medium text-slate-200">
                        {child.title}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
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

          <div className="rounded-xl border border-[#263650] bg-[#111c31] p-4">
            <p className="text-xs font-semibold text-slate-400">
              Comments
            </p>

            {ticket.comments.length ? (
              ticket.comments.map((comment, index) => (
                <p
                  key={comment.id || index}
                  className="mt-3 text-sm text-slate-300"
                >
                  {comment.text || comment.comment}
                </p>
              ))
            ) : (
              <p className="mt-3 text-sm text-slate-500">
                No comments available.
              </p>
            )}
          </div>

          <div className="rounded-xl border border-rose-500/20 bg-rose-500/[0.04] p-4">
            <p className="text-sm font-semibold text-rose-300">
              Delete ticket
            </p>
            <p className="mt-1 text-xs text-slate-500">
              This action will remove this ticket.
            </p>
            <button
              onClick={() => onDelete(ticket)}
              className="mt-3 rounded-lg border border-rose-500/30 px-4 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/10"
            >
              Delete ticket
            </button>
          </div>
        </div>
      </aside>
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
        <div className="relative ml-2 space-y-6 border-l border-[#34445f] pl-6">
          {activities.map((ticket) => {
            const creator = ticket.creator?.name || "Unknown user";
            const date = new Date(ticket.created_at);

            return (
              <article key={ticket.id} className="relative">
                <span className="absolute -left-[31px] top-1 flex h-3 w-3 rounded-full border-2 border-blue-400 bg-[#101a2d]" />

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
                    <span className="rounded-md bg-[#0c1628] px-2.5 py-1">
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
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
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
  const [newStatus, setNewStatus] = useState("Open");

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadTickets = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getTickets();
      const records = getResponseList(response).map(normalizeTicket);

      setTickets(records);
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
  };

  useEffect(() => {
    loadTickets();
  }, []);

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
    return tickets.filter((ticket) => {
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

      return (
        searchText.includes(search.toLowerCase()) &&
        (project === "All Projects" || ticket.project === project) &&
        (priority === "All Priorities" || ticket.priority === priority)
      );
    });
  }, [tickets, search, project, priority]);

  // Get child tickets for a parent Story
  const getChildTickets = (parentId) =>
    tickets.filter(
      (ticket) => String(ticket.parentId) === String(parentId)
    );

  // Expand / collapse Story rows in the Tickets Table
  const toggleStory = (storyId) => {
    setExpandedStories((previous) => ({
      ...previous,
      [storyId]: !previous[storyId],
    }));
  };

  const roots = visible.filter((ticket) => !ticket.parentId);

  const ticketRecords = tickets.filter(
    (ticket) => ticket.ticketType === "TICKET"
  );

  const openTickets = ticketRecords.filter(
    (ticket) => ticket.status === "Open"
  ).length;

  const inProgressTickets = ticketRecords.filter(
    (ticket) => ticket.status === "In Progress"
  ).length;

  const resolvedTickets = ticketRecords.filter(
    (ticket) => ticket.status === "Resolved"
  ).length;

  const handleCreateTicket = async (event) => {
    event.preventDefault();

    if (!title.trim()) return;

    try {
      setSaving(true);
      setNotice("");

      await createTicket({
        title: title.trim(),
        description: description.trim(),
        project: newProject.trim(),
        status: newStatus,
        priority: newPriority,
      });

      setShowCreate(false);
      setTitle("");
      setDescription("");
      setNewProject("");
      setNewPriority("Medium");
      setNewStatus("Open");

      setNotice("Ticket created successfully.");
      await loadTickets();
    } catch (err) {
      console.error("Unable to create ticket:", err);

      setNotice(
        err.response?.data?.message ||
        err.message ||
        "Unable to create ticket."
      );
    } finally {
      setSaving(false);
    }
  };

  const changeStatus = async (ticketId, status) => {
    try {
      setNotice("");

      await updateTicket(ticketId, { status });

      setTickets((old) =>
        old.map((ticket) =>
          String(ticket.id) === String(ticketId)
            ? { ...ticket, status }
            : ticket
        )
      );

      setSelectedTicket((old) =>
        old && String(old.id) === String(ticketId)
          ? { ...old, status }
          : old
      );
    } catch (err) {
      console.error("Unable to update ticket status:", err);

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

      setTickets((old) =>
        old.filter(
          (ticket) => String(ticket.id) !== String(deleteTarget.id)
        )
      );

      setSelectedTicket(null);
      setDeleteTarget(null);
      setNotice("Ticket deleted successfully.");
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

  return (
    <div className="min-h-screen w-full min-w-0 bg-[#080e1b] p-3 text-slate-100 sm:p-5 lg:p-6 xl:p-7">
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
              New ticket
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
          className={`mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 ${activeTab === "Stories & Tasks"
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
                value: ticketRecords.length,
                note: "Across all projects",
                icon: "table",
                tone: "text-blue-300 bg-blue-500/10",
              },
              {
                label: "Open",
                value: openTickets,
                note: "Open tickets",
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
                label: "Resolved",
                value: resolvedTickets,
                note: "Completed tickets",
                icon: "table",
                tone: "text-emerald-300 bg-emerald-500/10",
              },
            ]
          ).map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#263650] bg-[#101a2d] p-4 sm:p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-400">
                  {stat.label}
                </span>

                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.tone}`}
                >
                  <Icon name={stat.icon} size={19} />
                </span>
              </div>

              <div className="mt-3 flex items-end justify-between gap-2">
                <span className="text-3xl font-bold text-white">
                  {stat.value}
                </span>

                <span className="text-right text-xs text-slate-500">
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
            <div className="flex min-w-0 flex-wrap items-center gap-2 sm:justify-end">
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
                className="h-11 shrink-0 rounded-lg border border-[#263650] px-3 text-xs text-slate-400 hover:bg-white/5 hover:text-white"
              >
                Reset
              </button>
            </div>
          )}
        </section>

        {/* Stories & Tasks - unchanged */}
        {activeTab === "Stories & Tasks" && (
          <WorkItems onCountsChange={setWorkItemCounts} />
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
                {COLUMNS.map((column) => (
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
                  onClick={loadTickets}
                  className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
                >
                  Retry
                </button>
              </div>
            ) : view === "Board" ? (

              /* Kanban Board - unchanged */
              <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {COLUMNS.map((status) => {
                  const column = roots.filter(
                    (ticket) => ticket.status === status
                  );

                  return (
                    <section
                      key={status}
                      onDragOver={(event) => {
                        event.preventDefault();
                        setDragOver(status);
                      }}
                      onDragLeave={() => setDragOver("")}
                      onDrop={(event) => handleDrop(event, status)}
                      className={`min-h-[300px] min-w-0 rounded-2xl border bg-[#0d1729] p-3 transition sm:min-h-[420px] sm:p-4 ${dragOver === status
                        ? "border-blue-400 bg-blue-500/[0.04]"
                        : "border-[#263650]"
                        }`}
                    >
                      <div className="mb-4 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`h-2.5 w-2.5 rounded-full ${status === "Open"
                              ? "bg-blue-400"
                              : status === "In Progress"
                                ? "bg-amber-400"
                                : "bg-emerald-400"
                              }`}
                          />

                          <h2 className="text-sm font-bold text-white">
                            {status}
                          </h2>

                          <span className="rounded-md bg-[#1a2941] px-2 py-0.5 text-[11px] text-slate-400">
                            {column.length}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-3">
                        {column.map((ticket) => {
                          const children = getChildTickets(ticket.id);

                          return (
                            <TicketCard
                              key={ticket.id}
                              ticket={ticket}
                              children={children}
                              onOpen={setSelectedTicket}
                              onDragStart={(event, id) => {
                                event.dataTransfer.setData(
                                  "text/plain",
                                  String(id)
                                );

                                event.dataTransfer.effectAllowed = "move";
                                setDraggedId(id);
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
                          Add ticket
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

                <div className="w-full overflow-x-auto">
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

                                    <p className="mt-1 font-semibold text-slate-100">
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
          ticket={selectedTicket}
          children={
            selectedTicket.ticketType === "STORY"
              ? getChildTickets(selectedTicket.id)
              : []
          }
          onClose={() => setSelectedTicket(null)}
          onStatusChange={changeStatus}
          onDelete={setDeleteTarget}
        />
      )}

      {/* Create Ticket Modal */}
      {showCreate && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/65 p-3 backdrop-blur-sm sm:p-4"
          onClick={() => !saving && setShowCreate(false)}
        >
          <form
            onSubmit={handleCreateTicket}
            onClick={(event) => event.stopPropagation()}
            className="my-auto max-h-[95vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#2a3b57] bg-[#0e192c] p-4 shadow-2xl sm:p-6"
          >
            <div className="mb-5 flex items-start justify-between">
              <div>
                <h2 className="text-xl font-bold text-white">
                  Create ticket
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Add a new ticket to your project.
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
              Ticket title *
            </label>

            <input
              autoFocus
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Enter ticket title"
              className="mb-4 h-11 w-full rounded-xl border border-[#2a3b57] bg-[#111c31] px-3 text-sm text-white outline-none focus:border-blue-500"
              required
            />

            <label className="mb-2 block text-xs font-semibold text-slate-400">
              Description
            </label>

            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={3}
              placeholder="Describe the ticket..."
              className="mb-4 w-full rounded-xl border border-[#2a3b57] bg-[#111c31] px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
            />

            <label className="mb-2 block text-xs font-semibold text-slate-400">
              Project
            </label>

            <input
              value={newProject}
              onChange={(event) => setNewProject(event.target.value)}
              placeholder="Enter project name"
              className="mb-4 h-11 w-full rounded-xl border border-[#2a3b57] bg-[#111c31] px-3 text-sm text-white outline-none focus:border-blue-500"
            />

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
                  {COLUMNS.map((status) => (
                    <option key={status}>{status}</option>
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
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                  <option>Critical</option>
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
                {saving ? "Creating..." : "Create ticket"}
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
