// import { useMemo, useState } from "react";

// const SEED = [
//   { id: "TCK-100", title: "Notification System", description: "Build a complete notification system for the application.", project: "Edutech", status: "In Progress", priority: "High", assignee: "Supriyo Maity", initials: "SM", due: "16 Dec 2026", parentId: null, comments: [{ author: "Smriti Panday", initials: "SP", time: "2h ago", text: "Made the required changes. Please review 🙏" }, { author: "Aman Kumar", initials: "AK", time: "3h ago", text: "Looks good!" }], activity: ["Smriti updated the ticket description", "Supriyo moved the ticket to In Progress"] },
//   { id: "TCK-101", title: "Notification UI", description: "Create the notification dropdown and page UI.", project: "Edutech", status: "Resolved", priority: "Medium", assignee: "Aman Kumar", initials: "AK", due: "12 Dec 2026", parentId: "TCK-100", comments: [], activity: ["Aman completed this subtask"] },
//   { id: "TCK-102", title: "API Integration", description: "Connect notification endpoints.", project: "Edutech", status: "Resolved", priority: "High", assignee: "Riya Patel", initials: "RP", due: "14 Dec 2026", parentId: "TCK-100", comments: [], activity: ["Riya completed this subtask"] },
//   { id: "TCK-103", title: "Notification Testing", description: "Test notification states and unread counts.", project: "Edutech", status: "In Progress", priority: "Low", assignee: "Riya Patel", initials: "RP", due: "18 Dec 2026", parentId: "TCK-100", comments: [], activity: ["Ticket moved to In Progress"] },
//   { id: "TCK-104", title: "Dashboard Analytics", description: "Improve dashboard metrics and charts.", project: "Edutech", status: "Open", priority: "Medium", assignee: "Aman Kumar", initials: "AK", due: "19 Dec 2026", parentId: null, comments: [], activity: ["Ticket created"] },
//   { id: "TCK-105", title: "Payment Gateway Fix", description: "Resolve payment callback failures.", project: "Fintech", status: "Open", priority: "High", assignee: "Smriti Panday", initials: "SP", due: "20 Dec 2026", parentId: null, comments: [], activity: ["Ticket created"] },
//   { id: "TCK-096", title: "Login UI Redesign", description: "Refresh the login and registration experience.", project: "Website", status: "Resolved", priority: "Low", assignee: "Supriyo Maity", initials: "SM", due: "10 Dec 2026", parentId: null, comments: [], activity: ["Ticket resolved"] },
//   { id: "TCK-097", title: "Performance Optimization", description: "Improve initial page load performance.", project: "Website", status: "Resolved", priority: "Medium", assignee: "Riya Patel", initials: "RP", due: "11 Dec 2026", parentId: null, comments: [], activity: ["Ticket resolved"] },
// ];
// const STORIES_SEED = [
//   {
//     id: "ST-001",
//     title: "Develop Employee Management",
//     type: "Feature",
//     description: "Provide administrators with a central place to manage employee records and access.",
//     status: "In Progress",
//     priority: "High",
//     owner: "Smriti Panday",
//     requirements: [
//       "Admin can view the employee directory.",
//       "Admin can add and edit employee details.",
//       "Admin can assign roles and update employee status.",
//     ],
//     history: ["Story created by Smriti Panday", "Priority set to High", "Three child tasks linked"],
//     activity: ["Smriti added acceptance criteria", "Aman Kumar was assigned to Build add/edit employee form"],
//     comments: [{ author: "Smriti Panday", initials: "SP", time: "Today · 9:30 AM", text: "Please review the acceptance criteria before we move this feature forward." }],
//     tasks: [
//       { id: "TSK-001", title: "Design employee listing UI", status: "Resolved", assignee: "Smriti Panday", description: "Create the employee directory layout and responsive listing.", history: ["Task created", "Status changed from In Progress to Resolved"], activity: ["Smriti added the final UI design"], comments: [{ author: "Aman Kumar", initials: "AK", time: "Yesterday", text: "The listing layout looks good." }] },
//       { id: "TSK-002", title: "Build add/edit employee form", status: "In Progress", assignee: "Aman Kumar", description: "Build forms to add new employees and edit existing employee details.", history: ["Task created", "Assigned to Aman Kumar"], activity: ["Aman started working on the employee form"], comments: [] },
//       { id: "TSK-003", title: "Implement role and access controls", status: "Open", assignee: "Riya Patel", description: "Add role assignment and employee access controls.", history: ["Task created"], activity: ["Task linked to Develop Employee Management"], comments: [] },
//     ],
//   },
// ];
// const COLUMNS = ["Open", "In Progress", "Resolved"];
// const statusStyle = { Open: "bg-blue-500/15 text-blue-300 border-blue-500/25", "In Progress": "bg-amber-500/15 text-amber-300 border-amber-500/25", Resolved: "bg-emerald-500/15 text-emerald-300 border-emerald-500/25" };
// const priorityStyle = { Low: "bg-sky-500/10 text-sky-300", Medium: "bg-amber-500/10 text-amber-300", High: "bg-rose-500/10 text-rose-300", Critical: "bg-red-500/15 text-red-300" };

// function Icon({ name, size = 17 }) {
//   const p = {
//     search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
//     board: <><rect x="3" y="4" width="8" height="16" rx="1.5" /><rect x="13" y="4" width="8" height="7" rx="1.5" /><rect x="13" y="13" width="8" height="7" rx="1.5" /></>,
//     table: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 10h18M9 4v16M15 10v10" /></>,
//     plus: <><path d="M12 5v14M5 12h14" /></>,
//     close: <path d="m18 6-12 12M6 6l12 12" />,
//     calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
//     message: <><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" /></>,
//     activity: <><path d="M3 12h4l3-8 4 16 3-8h4" /></>,
//     check: <path d="m5 12 4 4L19 6" />,
//     paperclip: <path d="m21.4 11.1-8.5 8.5a5 5 0 0 1-7.1-7.1l9.2-9.2a3.5 3.5 0 0 1 5 5l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5" />,
//     send: <><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></>,
//     filter: <><path d="M4 7h16M7 12h10M10 17h4" /></>,
//     more: <><circle cx="5" cy="12" r="1" fill="currentColor" /><circle cx="12" cy="12" r="1" fill="currentColor" /><circle cx="19" cy="12" r="1" fill="currentColor" /></>,
//   };
//   return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{p[name]}</svg>;
// }
// function Avatar({ initials, small = false }) {
//   return <span className={`${small ? "h-7 w-7 text-[10px]" : "h-9 w-9 text-xs"} inline-flex shrink-0 items-center justify-center rounded-full border border-blue-300/20 bg-gradient-to-br from-blue-500 to-indigo-600 font-semibold text-white`}>{initials || "NA"}</span>;
// }
// function Badge({ status }) {
//   return <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${statusStyle[status] || "border-slate-700 bg-slate-800 text-slate-300"}`}><span className="h-1.5 w-1.5 rounded-full bg-current" />{status}</span>;
// }
// function Priority({ value }) {
//   return <span className={`rounded-md px-2 py-1 text-[11px] font-semibold ${priorityStyle[value] || "bg-slate-800 text-slate-300"}`}>{value}</span>;
// }

// function TicketCard({ ticket, children, onOpen, onDragStart, onDragEnd, dragging }) {
//   const done = children.filter((x) => x.status === "Resolved").length;
//   return <article draggable onDragStart={(e) => onDragStart(e, ticket.id)} onDragEnd={onDragEnd} onClick={() => onOpen(ticket.id)} className={`group cursor-grab rounded-xl border bg-[#111c31] p-3.5 transition hover:-translate-y-0.5 hover:border-blue-500/60 hover:bg-[#15223a] active:cursor-grabbing ${dragging ? "border-blue-400 opacity-40" : "border-[#263650]"}`}>
//     <div className="mb-2 flex items-center justify-between"><span className="text-[11px] font-semibold tracking-wide text-slate-500">{ticket.id}</span><button type="button" onClick={(e) => e.stopPropagation()} className="text-slate-500 opacity-0 group-hover:opacity-100" aria-label="More actions"><Icon name="more" size={16} /></button></div>
//     <h3 className="text-sm font-semibold leading-5 text-slate-100">{ticket.title}</h3>
//     <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">{ticket.description}</p>
//     {children.length > 0 && <div className="mt-3 rounded-lg border border-blue-500/15 bg-blue-500/[0.04] p-2.5">
//       <div className="mb-2 flex justify-between text-[11px]"><span className="font-medium text-blue-200">Parent ticket · {children.length} subtasks</span><span className="text-slate-400">{done}/{children.length} done</span></div>
//       <div className="h-1.5 overflow-hidden rounded-full bg-[#263650]"><div className="h-full rounded-full bg-emerald-500" style={{ width: `${done / children.length * 100}%` }} /></div>
//       <div className="mt-2 space-y-1.5">{children.map((child) => <div key={child.id} className="flex items-center gap-2 text-[11px] text-slate-400"><span className={`flex h-4 w-4 items-center justify-center rounded-full ${child.status === "Resolved" ? "bg-emerald-500/20 text-emerald-300" : "border border-slate-600 text-transparent"}`}><Icon name="check" size={10} /></span><span className="text-slate-500">{child.id}</span><span className="min-w-0 flex-1 truncate">{child.title}</span><span className={child.status === "Resolved" ? "text-emerald-300" : "text-amber-300"}>{child.status === "Resolved" ? "Done" : "Active"}</span></div>)}</div>
//     </div>}
//     <div className="mt-3 flex flex-wrap items-center justify-between gap-2"><span className="rounded-md border border-[#2a3b57] bg-[#0c1628] px-2 py-1 text-[10px] text-slate-400">{ticket.project}</span><div className="flex items-center gap-2"><Priority value={ticket.priority} /><Avatar initials={ticket.initials} small /></div></div>
//     <div className="mt-3 flex items-center justify-between border-t border-[#263650] pt-2.5 text-[11px] text-slate-500"><span className="flex items-center gap-1.5"><Icon name="calendar" size={13} />{ticket.due}</span><span className="flex items-center gap-1.5"><Icon name="message" size={13} />{ticket.comments.length}</span></div>
//   </article>;
// }

// function DetailsPanel({ ticket, tickets, close, changeStatus, addComment }) {
//   const [tab, setTab] = useState("Overview");
//   const [draft, setDraft] = useState("");
//   if (!ticket) return null;
//   const children = tickets.filter((x) => x.parentId === ticket.id);
//   const parent = tickets.find((x) => x.id === ticket.parentId);
//   const tabs = ["Overview", "Subtasks", "Activity", "Comments"];
//   const send = (e) => { e.preventDefault(); if (!draft.trim()) return; addComment(ticket.id, draft.trim()); setDraft(""); setTab("Comments"); };
//   return <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-[2px]" onClick={close}>
//     <aside onClick={(e) => e.stopPropagation()} className="flex h-full w-full max-w-[560px] flex-col border-l border-[#263650] bg-[#0c1527] shadow-2xl">
//       <div className="border-b border-[#263650] p-5 sm:p-6">
//         <div className="mb-4 flex items-center justify-between gap-3"><div className="flex flex-wrap items-center gap-2">{parent && <span className="rounded-full border border-blue-500/30 bg-blue-500/15 px-2.5 py-1 text-[11px] font-semibold text-blue-300">Child ticket</span>}{!parent && children.length > 0 && <span className="rounded-full border border-blue-500/30 bg-blue-500/15 px-2.5 py-1 text-[11px] font-semibold text-blue-300">Parent ticket</span>}<Badge status={ticket.status} /></div><button onClick={close} className="rounded-lg border border-[#2a3b57] p-2 text-slate-400 hover:bg-white/5 hover:text-white" aria-label="Close"><Icon name="close" /></button></div>
//         <p className="text-xs font-semibold tracking-wide text-slate-500">{ticket.id}</p><h2 className="mt-1 text-xl font-bold text-white">{ticket.title}</h2><p className="mt-2 text-sm leading-6 text-slate-400">{ticket.description}</p>
//         <div className="mt-4 flex flex-wrap items-center gap-2"><select value={ticket.status} onChange={(e) => changeStatus(ticket.id, e.target.value)} className="rounded-lg border border-[#2a3b57] bg-[#111c31] px-3 py-2 text-xs text-slate-200 outline-none focus:border-blue-500">{COLUMNS.map((s) => <option key={s}>{s}</option>)}</select><Priority value={ticket.priority} /><span className="rounded-lg border border-[#2a3b57] px-3 py-2 text-xs text-slate-400">{ticket.project}</span></div>
//       </div>
//       <div className="flex gap-5 overflow-x-auto border-b border-[#263650] px-5 sm:px-6">{tabs.map((t) => <button key={t} onClick={() => setTab(t)} className={`relative shrink-0 py-4 text-xs font-semibold ${tab === t ? "text-blue-300" : "text-slate-500 hover:text-slate-200"}`}>{t}{t === "Comments" && ticket.comments.length ? ` (${ticket.comments.length})` : t === "Subtasks" && children.length ? ` (${children.length})` : ""}{tab === t && <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-blue-500" />}</button>)}</div>
//       <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">
//         {tab === "Overview" && <div className="space-y-5">
//           <div className="grid grid-cols-2 gap-3"><div className="rounded-xl border border-[#263650] bg-[#111c31] p-4"><p className="text-xs text-slate-500">Assignee</p><div className="mt-2 flex items-center gap-2"><Avatar initials={ticket.initials} small /><span className="text-sm font-medium text-slate-200">{ticket.assignee}</span></div></div><div className="rounded-xl border border-[#263650] bg-[#111c31] p-4"><p className="text-xs text-slate-500">Due date</p><p className="mt-3 flex items-center gap-2 text-sm font-medium text-slate-200"><Icon name="calendar" size={15} />{ticket.due}</p></div></div>
//           {parent && <div className="rounded-xl border border-blue-500/20 bg-blue-500/[0.06] p-4"><p className="text-xs font-semibold text-blue-300">Parent ticket</p><p className="mt-1 text-sm text-slate-200">{parent.id} · {parent.title}</p></div>}
//           {children.length > 0 && <div><div className="mb-3 flex justify-between"><h3 className="text-sm font-semibold text-white">Subtask progress</h3><span className="text-xs text-slate-400">{children.filter((x) => x.status === "Resolved").length}/{children.length} completed</span></div><div className="mb-3 h-2 overflow-hidden rounded-full bg-[#263650]"><div className="h-full rounded-full bg-emerald-500" style={{ width: `${children.filter((x) => x.status === "Resolved").length / children.length * 100}%` }} /></div>{children.map((child) => <button key={child.id} onClick={() => changeStatus(child.id, child.status === "Resolved" ? "Open" : "Resolved")} className="mb-2 flex w-full items-center gap-3 rounded-lg border border-[#263650] bg-[#111c31] p-3 text-left hover:border-blue-500/40"><span className={`flex h-5 w-5 items-center justify-center rounded-full ${child.status === "Resolved" ? "bg-emerald-500 text-white" : "border border-slate-600 text-transparent"}`}><Icon name="check" size={12} /></span><span className="min-w-0 flex-1"><span className="block text-[10px] text-slate-500">{child.id}</span><span className="block truncate text-sm text-slate-200">{child.title}</span></span><Badge status={child.status} /></button>)}</div>}
//           <div className="rounded-xl border border-[#263650] bg-[#111c31] p-4"><p className="text-xs font-semibold text-slate-400">Description</p><p className="mt-2 text-sm leading-6 text-slate-300">{ticket.description}</p></div>
//         </div>}
//         {tab === "Subtasks" && <div><h3 className="mb-4 text-sm font-semibold text-white">Child tickets ({children.length})</h3>{children.length ? children.map((child) => <div key={child.id} className="mb-3 rounded-xl border border-[#263650] bg-[#111c31] p-4"><div className="flex items-start justify-between gap-3"><div><p className="text-[11px] text-slate-500">{child.id}</p><p className="mt-1 text-sm font-semibold text-slate-200">{child.title}</p></div><Badge status={child.status} /></div><p className="mt-2 text-xs text-slate-500">{child.assignee} · {child.due}</p></div>) : <p className="rounded-xl border border-dashed border-[#34445f] p-8 text-center text-sm text-slate-500">No subtasks linked to this ticket.</p>}</div>}
//         {tab === "Activity" && <div className="space-y-4">{ticket.activity.map((item, i) => <div key={i} className="flex gap-3"><span className="mt-1 flex h-7 w-7 items-center justify-center rounded-full bg-blue-500/15 text-blue-300"><Icon name="activity" size={14} /></span><div><p className="text-sm text-slate-300">{item}</p><p className="mt-1 text-xs text-slate-600">{i === 0 ? "Today · 10:42 AM" : "Yesterday · 4:15 PM"}</p></div></div>)}</div>}
//         {tab === "Comments" && <div className="space-y-4">{ticket.comments.length ? ticket.comments.map((c, i) => <div key={i} className="flex gap-3"><Avatar initials={c.initials} /><div className="min-w-0 flex-1 rounded-xl border border-[#263650] bg-[#111c31] p-3"><div className="flex flex-wrap justify-between gap-2"><span className="text-xs font-semibold text-slate-200">{c.author}</span><span className="text-[11px] text-slate-500">{c.time}</span></div><p className="mt-2 text-sm leading-5 text-slate-300">{c.text}</p></div></div>) : <p className="py-10 text-center text-sm text-slate-500">No comments yet. Start the conversation.</p>}</div>}
//       </div>
//       <form onSubmit={send} className="border-t border-[#263650] bg-[#0e192c] p-4 sm:p-5"><div className="flex items-center gap-3"><Avatar initials="SP" /><div className="flex min-w-0 flex-1 items-center rounded-xl border border-[#2a3b57] bg-[#111c31] px-3 focus-within:border-blue-500"><input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Write a comment..." className="h-11 min-w-0 flex-1 bg-transparent text-sm text-slate-200 outline-none placeholder:text-slate-500" /><button type="button" className="p-2 text-slate-500 hover:text-slate-200" aria-label="Attachment preview only"><Icon name="paperclip" size={17} /></button></div><button type="submit" disabled={!draft.trim()} className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white hover:bg-blue-500 disabled:opacity-40" aria-label="Send comment"><Icon name="send" size={17} /></button></div><p className="mt-2 pl-12 text-[10px] text-slate-600">Comments are stored locally for this UI preview only.</p></form>
//     </aside>
//   </div>;
// }


// function WorkItemDetailsPanel({ item, close, addComment }) {
//   const [tab, setTab] = useState("History");
//   const [draft, setDraft] = useState("");
//   if (!item) return null;
//   const comments = item.comments || [];
//   const send = (e) => {
//     e.preventDefault();
//     if (!draft.trim()) return;
//     addComment(item, draft.trim());
//     setDraft("");
//     setTab("Comments");
//   };
//   const tabs = ["History", "Activity", "Comments"];
//   return <div className="fixed inset-0 z-[80] flex justify-end bg-black/60 backdrop-blur-[2px]" onClick={close}>
//     <aside onClick={(e) => e.stopPropagation()} className="flex h-full w-full max-w-[560px] flex-col border-l border-[#263650] bg-[#0c1527] shadow-2xl">
//       <div className="border-b border-[#263650] p-5 sm:p-6">
//         <div className="mb-4 flex items-center justify-between gap-3">
//           <div className="flex items-center gap-2">
//             <span className="rounded-md border border-violet-400/20 bg-violet-500/10 px-2 py-1 text-[10px] font-semibold text-violet-200">{item.kind === "story" ? item.type : "CHILD TASK"}</span>
//             <span className="text-xs font-semibold tracking-wide text-slate-500">{item.id}</span>
//           </div>
//           <button onClick={close} className="rounded-lg border border-[#2a3b57] p-2 text-slate-400 hover:bg-white/5 hover:text-white" aria-label="Close details"><Icon name="close" /></button>
//         </div>
//         <h2 className="text-xl font-bold text-white">{item.title}</h2>
//         <p className="mt-2 text-sm leading-6 text-slate-400">{item.description || "No description has been added yet."}</p>
//         <div className="mt-4 flex flex-wrap items-center gap-2">
//           <Badge status={item.status || "Open"} />
//           {item.priority && <Priority value={item.priority} />}
//           {item.owner && <span className="rounded-lg border border-[#2a3b57] px-3 py-2 text-xs text-slate-400">Owner · {item.owner}</span>}
//           {item.assignee && <span className="rounded-lg border border-[#2a3b57] px-3 py-2 text-xs text-slate-400">Assigned · {item.assignee}</span>}
//           {item.storyTitle && <span className="rounded-lg border border-violet-400/20 px-3 py-2 text-xs text-violet-200">Story · {item.storyTitle}</span>}
//         </div>
//       </div>
//       <div className="flex gap-6 border-b border-[#263650] px-5 sm:px-6">
//         {tabs.map((t) => <button key={t} onClick={() => setTab(t)} className={`relative shrink-0 py-4 text-xs font-semibold ${tab === t ? "text-blue-300" : "text-slate-500 hover:text-slate-200"}`}>{t}{t === "Comments" && comments.length ? ` (${comments.length})` : ""}{tab === t && <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-blue-500" />}</button>)}
//       </div>
//       <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">
//         {tab === "History" && <div className="space-y-4">
//           {(item.history || ["No history recorded yet."]).map((entry, i) => <div key={i} className="flex gap-3"><span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-violet-500/15 text-violet-300"><Icon name="calendar" size={14} /></span><div><p className="text-sm text-slate-300">{entry}</p><p className="mt-1 text-xs text-slate-600">{i === 0 ? "Today · 10:42 AM" : "Earlier"}</p></div></div>)}
//         </div>}
//         {tab === "Activity" && <div className="space-y-4">
//           {(item.activity || ["No activity recorded yet."]).map((entry, i) => <div key={i} className="flex gap-3"><span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-500/15 text-blue-300"><Icon name="activity" size={14} /></span><div><p className="text-sm text-slate-300">{entry}</p><p className="mt-1 text-xs text-slate-600">{i === 0 ? "Today · 10:42 AM" : "Earlier"}</p></div></div>)}
//         </div>}
//         {tab === "Comments" && <div className="space-y-4">
//           {comments.length ? comments.map((comment, i) => <div key={i} className="flex gap-3"><Avatar initials={comment.initials || "NA"} /><div className="min-w-0 flex-1 rounded-xl border border-[#263650] bg-[#111c31] p-3"><div className="flex flex-wrap justify-between gap-2"><span className="text-xs font-semibold text-slate-200">{comment.author}</span><span className="text-[11px] text-slate-500">{comment.time}</span></div><p className="mt-2 text-sm leading-5 text-slate-300">{comment.text}</p></div></div>) : <p className="py-10 text-center text-sm text-slate-500">No comments yet. Start the conversation.</p>}
//         </div>}
//       </div>
//       {tab === "Comments" && <form onSubmit={send} className="border-t border-[#263650] bg-[#0e192c] p-4 sm:p-5"><div className="flex items-center gap-3"><Avatar initials="SP" /><input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Write a comment..." className="h-11 min-w-0 flex-1 rounded-xl border border-[#2a3b57] bg-[#111c31] px-3 text-sm text-slate-200 outline-none placeholder:text-slate-500 focus:border-blue-500" /><button type="submit" disabled={!draft.trim()} className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white hover:bg-blue-500 disabled:opacity-40" aria-label="Send comment"><Icon name="send" size={17} /></button></div><p className="mt-2 pl-12 text-[10px] text-slate-600">Comments are stored locally for this UI preview only.</p></form>}
//     </aside>
//   </div>;
// }

// export default function TicketsPage() {
//   const [tickets, setTickets] = useState(SEED);
//   const [view, setView] = useState("Board");
//   const [activeTab, setActiveTab] = useState("Board");
//   const [search, setSearch] = useState("");
//   const [project, setProject] = useState("All Projects");
//   const [priority, setPriority] = useState("All Priorities");
//   const [selectedId, setSelectedId] = useState(null);
//   const [draggedId, setDraggedId] = useState(null);
//   const [dragOver, setDragOver] = useState("");
//   const [showCreate, setShowCreate] = useState(false);
//   const [title, setTitle] = useState("");
//   const [newProject, setNewProject] = useState("Edutech");
//   const [newPriority, setNewPriority] = useState("Medium");
//   const [newStatus, setNewStatus] = useState("Open");
//   const [stories, setStories] = useState(STORIES_SEED);
//   const [showStoryForm, setShowStoryForm] = useState(false);
//   const [storyTitle, setStoryTitle] = useState("");
//   const [storyDescription, setStoryDescription] = useState("");
//   const [storyType, setStoryType] = useState("Feature");
//   const [storyPriority, setStoryPriority] = useState("High");
//   const [storyOwner, setStoryOwner] = useState("Smriti Panday");
//   const [expandedStory, setExpandedStory] = useState("ST-001");
//   const [expandedParents, setExpandedParents] = useState(["TCK-100"]);
//   const [selectedWorkItem, setSelectedWorkItem] = useState(null);
//   const [showTaskForm, setShowTaskForm] = useState(false);
//   const [taskStoryId, setTaskStoryId] = useState("");
//   const [taskTitle, setTaskTitle] = useState("");
//   const [taskDescription, setTaskDescription] = useState("");
//   const [taskAssignee, setTaskAssignee] = useState("Smriti Panday");
//   const [taskStatus, setTaskStatus] = useState("Open");
//   const [taskPriority, setTaskPriority] = useState("Medium");

//   const visible = useMemo(() => tickets.filter((t) => `${t.id} ${t.title} ${t.description} ${t.project} ${t.assignee}`.toLowerCase().includes(search.toLowerCase()) && (project === "All Projects" || t.project === project) && (priority === "All Priorities" || t.priority === priority) && (activeTab !== "My Tasks" || t.assignee === "Smriti Panday" || tickets.some((parent) => parent.id === t.parentId && parent.assignee === "Smriti Panday"))), [tickets, search, project, priority, activeTab]);
//   const roots = visible.filter((t) => !t.parentId);
//   const selected = tickets.find((t) => t.id === selectedId);
//   const inProgress = tickets.filter((t) => t.status === "In Progress").length;
//   const resolved = tickets.filter((t) => t.status === "Resolved").length;
//   const changeStatus = (id, status) => setTickets((old) => old.map((t) => t.id === id ? { ...t, status, activity: [`Status changed to ${status}`, ...t.activity] } : t));
//   const addComment = (id, text) => setTickets((old) => old.map((t) => t.id === id ? { ...t, comments: [...t.comments, { author: "Smriti Panday", initials: "SP", time: "Just now", text }] } : t));
//   const addWorkItemComment = (item, text) => setStories((old) => old.map((story) => {
//     if (story.id !== item.storyId) return story;
//     const comment = { author: "Smriti Panday", initials: "SP", time: "Just now", text };
//     if (item.kind === "story") return { ...story, comments: [...(story.comments || []), comment] };
//     return { ...story, tasks: story.tasks.map((task) => task.id === item.taskId ? { ...task, comments: [...(task.comments || []), comment] } : task) };
//   }));
//   const selectedWorkItemData = selectedWorkItem ? (() => {
//     const story = stories.find((entry) => entry.id === selectedWorkItem.storyId);
//     if (!story) return null;
//     if (selectedWorkItem.kind === "story") return { ...story, kind: "story", storyId: story.id };
//     const task = story.tasks.find((entry) => entry.id === selectedWorkItem.taskId);
//     return task ? { ...task, kind: "task", storyId: story.id, storyTitle: story.title } : null;
//   })() : null;
//   const drop = (e, status) => { e.preventDefault(); const id = e.dataTransfer.getData("text/plain") || draggedId; if (id) changeStatus(id, status); setDraggedId(null); setDragOver(""); };
//   const create = (e) => { e.preventDefault(); if (!title.trim()) return; const id = `TCK-${110 + tickets.length}`; setTickets((old) => [{ id, title: title.trim(), description: "New ticket created in UI preview.", project: newProject, status: newStatus, priority: newPriority, assignee: "Smriti Panday", initials: "SP", due: "Not set", parentId: null, comments: [], activity: ["Ticket created just now"] }, ...old]); setShowCreate(false); setTitle(""); setSelectedId(id); };
//   const createStory = (e) => {
//     e.preventDefault();
//     if (!storyTitle.trim()) return;
//     const story = {
//       id: `ST-${String(stories.length + 1).padStart(3, "0")}`,
//       title: storyTitle.trim(),
//       type: storyType,
//       description: storyDescription.trim() || "Description to be added.",
//       status: "Open",
//       priority: storyPriority,
//       owner: storyOwner,
//       requirements: [],
//       history: ["Story created by Smriti Panday"],
//       activity: ["Story added to Product Planning"],
//       comments: [],
//       tasks: [],
//     };
//     setStories((old) => [story, ...old]);
//     setExpandedStory(story.id);
//     setStoryTitle("");
//     setStoryDescription("");
//     setStoryType("Feature");
//     setStoryPriority("High");
//     setStoryOwner("Smriti Panday");
//     setShowStoryForm(false);
//   };
//   const openTaskForm = (storyId) => {
//     setTaskStoryId(storyId);
//     setTaskTitle("");
//     setTaskDescription("");
//     setTaskAssignee("Smriti Panday");
//     setTaskStatus("Open");
//     setTaskPriority("Medium");
//     setShowTaskForm(true);
//   };
//   const createChildTask = (e) => {
//     e.preventDefault();
//     if (!taskTitle.trim() || !taskStoryId) return;
//     const existingNumbers = stories.flatMap((story) => story.tasks.map((task) => Number((task.id.match(/(\\d+)$/) || [])[1]) || 0));
//     const nextNumber = Math.max(0, ...existingNumbers) + 1;
//     const task = {
//       id: `TSK-${String(nextNumber).padStart(3, "0")}`,
//       title: taskTitle.trim(),
//       description: taskDescription.trim() || "Task details to be added.",
//       status: taskStatus,
//       priority: taskPriority,
//       assignee: taskAssignee,
//       history: ["Task created by Smriti Panday"],
//       activity: ["Task linked to parent story"],
//       comments: [],
//     };
//     setStories((old) => old.map((story) => story.id === taskStoryId ? { ...story, tasks: [...story.tasks, task], history: [...(story.history || []), `Child task ${task.id} created`] } : story));
//     setExpandedStory(taskStoryId);
//     setShowTaskForm(false);
//   };

//   return <div className="min-h-screen w-full bg-[#080e1b] p-4 text-slate-100 sm:p-6 xl:p-7"><div className="mx-auto max-w-[1700px]">
//     <header className="mb-7 flex flex-col justify-between gap-5 xl:flex-row xl:items-start"><div><p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-blue-400">Workspace / Manage</p><h1 className="text-3xl font-bold tracking-tight text-white">Tickets</h1><p className="mt-2 text-sm text-slate-400">Plan, track and collaborate on your team's work.</p></div><div className="flex flex-col gap-3 sm:flex-row sm:items-center"><div className="relative min-w-0 sm:w-72"><span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"><Icon name="search" /></span><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search tickets..." className="h-11 w-full rounded-xl border border-[#263650] bg-[#101a2d] pl-10 pr-4 text-sm outline-none placeholder:text-slate-500 focus:border-blue-500" /></div><button onClick={() => setShowCreate(true)} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white shadow-lg shadow-blue-950/30 hover:bg-blue-500"><Icon name="plus" />New ticket</button></div></header>
//     <section className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">{[{ label: "Total tickets", value: tickets.length, note: "Across all projects", icon: "table", tone: "text-blue-300 bg-blue-500/10" }, { label: "In progress", value: inProgress, note: "Currently being worked on", icon: "activity", tone: "text-amber-300 bg-amber-500/10" }, { label: "Resolved", value: resolved, note: "Completed tickets", icon: "check", tone: "text-emerald-300 bg-emerald-500/10" }].map((s) => <div key={s.label} className="rounded-2xl border border-[#263650] bg-[#101a2d] p-4 sm:p-5"><div className="flex items-center justify-between"><span className="text-sm text-slate-400">{s.label}</span><span className={`flex h-10 w-10 items-center justify-center rounded-xl ${s.tone}`}><Icon name={s.icon} size={19} /></span></div><div className="mt-3 flex items-end justify-between"><span className="text-3xl font-bold text-white">{s.value}</span><span className="text-xs text-slate-500">{s.note}</span></div></div>)}</section>
//     <div className="space-y-5">
//       <nav className="flex w-fit flex-wrap items-center gap-2 rounded-xl border border-[#263650] bg-[#101a2d] p-1.5" aria-label="Ticket workspace sections">
//         {[{ label: "Board", icon: "board" }, { label: "Stories & Tasks", icon: "table" }, { label: "My Tasks", icon: "activity" }].map((tab) => {
//           const value = tab.label === "Stories & Tasks" ? "Stories & Tasks" : tab.label;
//           return <button key={value} onClick={() => setActiveTab(value)} className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition ${activeTab === value ? "bg-blue-600 text-white shadow" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}><Icon name={tab.icon} size={16} />{tab.label}</button>;
//         })}
//       </nav>
//       {activeTab === "Board" && <div className="min-w-0 space-y-5">
//         <section className="mb-5 flex flex-col justify-between gap-3 rounded-2xl border border-[#263650] bg-[#101a2d] p-3 sm:flex-row sm:items-center sm:p-4"><div className="inline-flex w-fit rounded-xl border border-[#263650] bg-[#0b1425] p-1">{["Table", "Board"].map((v) => <button key={v} onClick={() => setView(v)} className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${view === v ? "bg-blue-600 text-white shadow" : "text-slate-400 hover:text-white"}`}><Icon name={v === "Board" ? "board" : "table"} size={16} />{v}</button>)}</div><div className="flex flex-wrap gap-2"><select value={project} onChange={(e) => setProject(e.target.value)} className="h-10 rounded-lg border border-[#263650] bg-[#0b1425] px-3 text-xs text-slate-300 outline-none focus:border-blue-500"><option>All Projects</option><option>Edutech</option><option>Fintech</option><option>Website</option></select><select value={priority} onChange={(e) => setPriority(e.target.value)} className="h-10 rounded-lg border border-[#263650] bg-[#0b1425] px-3 text-xs text-slate-300 outline-none focus:border-blue-500"><option>All Priorities</option><option>Critical</option><option>High</option><option>Medium</option><option>Low</option></select><button onClick={() => { setProject("All Projects"); setPriority("All Priorities"); setSearch(""); }} className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#263650] px-3 text-xs text-slate-400 hover:bg-white/5 hover:text-white"><Icon name="filter" size={15} />Reset</button></div></section>

//         {view === "Board" ? <div className="grid grid-cols-1 gap-4 2xl:grid-cols-3">{COLUMNS.map((status) => { const column = roots.filter((t) => t.status === status); return <section key={status} onDragOver={(e) => { e.preventDefault(); setDragOver(status); }} onDragLeave={() => setDragOver("")} onDrop={(e) => drop(e, status)} className={`min-h-[520px] rounded-2xl border bg-[#0d1729] p-3 transition sm:p-4 ${dragOver === status ? "border-blue-400 bg-blue-500/[0.04]" : "border-[#263650]"}`}><div className="mb-4 flex items-center justify-between"><div className="flex items-center gap-2.5"><span className={`h-2.5 w-2.5 rounded-full ${status === "Open" ? "bg-blue-400" : status === "In Progress" ? "bg-amber-400" : "bg-emerald-400"}`} /><h2 className="text-sm font-bold text-white">{status}</h2><span className="rounded-md bg-[#1a2941] px-2 py-0.5 text-[11px] text-slate-400">{column.length}</span></div><button className="rounded-lg p-1.5 text-slate-500 hover:bg-white/5 hover:text-white" aria-label="Column menu"><Icon name="more" /></button></div><div className="space-y-3">{column.map((t) => { const childTickets = tickets.filter((x) => x.parentId === t.id); return <div key={t.id} className="space-y-2"><TicketCard ticket={t} children={childTickets} onOpen={setSelectedId} onDragStart={(e, id) => { e.dataTransfer.setData("text/plain", id); e.dataTransfer.effectAllowed = "move"; setDraggedId(id); }} onDragEnd={() => { setDraggedId(null); setDragOver(""); }} dragging={draggedId === t.id} />{childTickets.length > 0 && <div className="ml-4 space-y-2 border-l-2 border-violet-400/30 pl-3"><div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-violet-300"><span className="h-1.5 w-1.5 rounded-full bg-violet-400" />Child tickets · {childTickets.length}</div>{childTickets.map((child) => <article key={child.id} draggable onDragStart={(e) => { e.stopPropagation(); e.dataTransfer.setData("text/plain", child.id); e.dataTransfer.effectAllowed = "move"; setDraggedId(child.id); }} onDragEnd={() => { setDraggedId(null); setDragOver(""); }} onClick={() => setSelectedId(child.id)} className={`cursor-grab rounded-lg border bg-[#101b2e] p-3 hover:border-violet-400/50 ${draggedId === child.id ? "border-violet-400 opacity-40" : "border-[#34445f]"}`}><div className="flex items-center justify-between gap-2"><span className="text-[10px] text-slate-500">↳ {child.id} · CHILD</span><Badge status={child.status} /></div><p className="mt-1 text-xs font-semibold text-slate-200">{child.title}</p><div className="mt-2 flex items-center justify-between text-[10px] text-slate-500"><span>{child.assignee}</span><Priority value={child.priority} /></div></article>)}</div>}</div>; })}{!column.length && <div className="rounded-xl border border-dashed border-[#34445f] px-4 py-10 text-center text-xs text-slate-600">Drop a ticket here</div>}<button onClick={() => { setNewStatus(status); setShowCreate(true); }} className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#34445f] py-3 text-xs font-semibold text-slate-500 hover:border-blue-500/50 hover:text-blue-300"><Icon name="plus" size={15} />Add ticket</button></div></section>; })}</div> :
//           <section className="overflow-hidden rounded-2xl border border-[#263650] bg-[#101a2d]"><div className="flex items-center justify-between border-b border-[#263650] px-5 py-4"><div><h2 className="text-sm font-bold text-white">All tickets</h2><p className="mt-1 text-xs text-slate-500">Select a row to view ticket details.</p></div><span className="text-xs text-slate-500">{visible.length} tickets</span></div><div className="overflow-x-auto"><table className="w-full min-w-[800px] text-left text-sm"><thead className="bg-[#0c1526] text-xs text-slate-500"><tr>{["Ticket", "Project", "Status", "Priority", "Assignee", "Due date"].map((h) => <th key={h} className="px-5 py-4 font-medium">{h}</th>)}</tr></thead><tbody className="divide-y divide-[#263650]">{roots.flatMap((parent) => { const children = visible.filter((x) => x.parentId === parent.id); const hasChildren = tickets.some((x) => x.parentId === parent.id); const expanded = expandedParents.includes(parent.id); return [<tr key={parent.id} onClick={() => setSelectedId(parent.id)} className="cursor-pointer bg-[#111e33]/60 hover:bg-white/[0.04]"><td className="px-5 py-4"><div className="flex items-center gap-2"><button type="button" onClick={(e) => { e.stopPropagation(); setExpandedParents((old) => old.includes(parent.id) ? old.filter((id) => id !== parent.id) : [...old, parent.id]); }} className={`flex h-6 w-6 items-center justify-center rounded-md border border-[#34445f] text-xs text-violet-300 ${hasChildren ? "visible" : "invisible"}`} aria-label={expanded ? "Collapse child tickets" : "Expand child tickets"}>{expanded ? "−" : "+"}</button><div><p className="text-[10px] font-semibold tracking-wide text-violet-300">{parent.id} · PARENT</p><p className="mt-1 font-semibold text-slate-100">{parent.title}</p></div><span className="ml-1 rounded-md bg-violet-500/10 px-2 py-1 text-[10px] text-violet-200">{tickets.filter((x) => x.parentId === parent.id).length} children</span></div></td><td className="px-5 py-4 text-slate-400">{parent.project}</td><td className="px-5 py-4"><Badge status={parent.status} /></td><td className="px-5 py-4"><Priority value={parent.priority} /></td><td className="px-5 py-4"><span className="flex items-center gap-2 text-slate-300"><Avatar initials={parent.initials} small />{parent.assignee}</span></td><td className="px-5 py-4 text-slate-400">{parent.due}</td></tr>, ...(expanded ? children.map((child) => <tr key={child.id} onClick={() => setSelectedId(child.id)} className="cursor-pointer bg-[#0b1526] hover:bg-white/[0.04]"><td className="px-5 py-3"><div className="ml-10 flex items-start gap-3"><span className="mt-1 text-violet-400">↳</span><div><p className="text-[10px] font-medium text-slate-500">{child.id} · CHILD TICKET</p><p className="mt-1 text-sm font-medium text-slate-300">{child.title}</p></div></div></td><td className="px-5 py-3 text-xs text-slate-500">{child.project}</td><td className="px-5 py-3"><Badge status={child.status} /></td><td className="px-5 py-3"><Priority value={child.priority} /></td><td className="px-5 py-3"><span className="flex items-center gap-2 text-xs text-slate-400"><Avatar initials={child.initials} small />{child.assignee}</span></td><td className="px-5 py-3 text-xs text-slate-500">{child.due}</td></tr>) : [])]; })}</tbody></table></div></section>}
//       </div>}
//       {activeTab === "Stories & Tasks" && <section className="overflow-hidden rounded-2xl border border-[#263650] bg-[#101a2d]">
//         {/* STORIES / FEATURES / REQUIREMENTS */}
//         <div className="flex flex-col justify-between gap-3 border-b border-[#263650] p-4 sm:flex-row sm:items-center sm:p-5">
//           <div>
//             <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-300">Product planning</p>
//             <h2 className="mt-1 text-lg font-bold text-white">Stories & Requirements</h2>
//             <p className="mt-1 text-xs text-slate-500">Capture a feature or requirement, then break it into parent and child work items.</p>
//           </div>
//           <button onClick={() => setShowStoryForm(true)} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-violet-400/30 bg-violet-500/10 px-4 text-sm font-semibold text-violet-200 hover:bg-violet-500/20">
//             <Icon name="plus" size={16} />Create story
//           </button>
//         </div>
//         <div className="space-y-3 p-3 sm:p-4">
//           {stories.map((story) => {
//             const expanded = expandedStory === story.id;
//             const completed = story.tasks.filter((task) => task.status === "Resolved").length;
//             const progress = story.tasks.length ? Math.round(completed / story.tasks.length * 100) : 0;
//             return <article key={story.id} className="overflow-hidden rounded-xl border border-[#2a3b57] bg-[#0c1628]">
//               <div role="button" tabIndex={0} onClick={() => setSelectedWorkItem({ kind: "story", storyId: story.id })} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") setSelectedWorkItem({ kind: "story", storyId: story.id }); }} className="flex w-full cursor-pointer flex-col gap-3 p-4 text-left transition hover:bg-white/[0.02] sm:flex-row sm:items-center sm:justify-between">
//                 <div className="flex min-w-0 items-start gap-3">
//                   <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300"><Icon name="board" size={17} /></span>
//                   <div className="min-w-0">
//                     <div className="mb-1 flex flex-wrap items-center gap-2"><span className="text-[10px] font-semibold tracking-wide text-slate-500">{story.id}</span><span className="rounded-md border border-violet-400/20 bg-violet-500/10 px-2 py-0.5 text-[10px] font-semibold text-violet-200">{story.type}</span><Priority value={story.priority} /></div>
//                     <h3 className="truncate text-sm font-semibold text-white">{story.title}</h3>
//                     <p className="mt-1 line-clamp-2 text-xs text-slate-500">{story.description}</p>
//                   </div>
//                 </div>
//                 <div className="flex shrink-0 items-center gap-4 pl-12 sm:pl-0">
//                   <div className="min-w-28">
//                     <div className="mb-1 flex justify-between text-[10px] text-slate-500"><span>{completed}/{story.tasks.length} tasks done</span><span>{progress}%</span></div>
//                     <div className="h-1.5 overflow-hidden rounded-full bg-[#263650]"><div className="h-full rounded-full bg-emerald-500" style={{ width: `${progress}%` }} /></div>
//                   </div>
//                   <button type="button" onClick={(e) => { e.stopPropagation(); setExpandedStory(expanded ? "" : story.id); }} className="rounded-md border border-[#34445f] px-2 py-1 text-xs text-slate-400 hover:border-violet-400/50 hover:text-violet-200" aria-label={expanded ? "Collapse story requirements" : "Expand story requirements"}>{expanded ? "−" : "+"}</button>
//                 </div>
//               </div>
//               {expanded && <div className="border-t border-[#263650] p-4">
//                 <div className="grid grid-cols-1 gap-4">
//                   <div>
//                     <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Requirement / acceptance criteria</h4>
//                     {story.requirements.length ? <ul className="space-y-2">{story.requirements.map((req, i) => <li key={i} className="flex gap-2 text-xs leading-5 text-slate-300"><span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-300" />{req}</li>)}</ul> : <p className="text-xs text-slate-500">No acceptance criteria added yet.</p>}
//                   </div>
//                   <div>
//                     <div className="mb-2 flex items-center justify-between"><h4 className="text-xs font-semibold uppercase tracking-wide text-slate-400">Parent → child hierarchy</h4><span className="text-[10px] text-slate-500">{story.tasks.length} child tasks</span></div>
//                     <div className="rounded-lg border border-violet-400/20 bg-violet-500/[0.04] p-3">
//                       <div className="flex items-center gap-2 text-xs font-semibold text-violet-200"><span className="rounded bg-violet-500/15 px-2 py-1">PARENT</span>{story.title}</div>
//                       <div className="ml-3 mt-2 space-y-2 border-l border-violet-400/30 pl-4">
//                         {story.tasks.map((task) => <div key={task.id} role="button" tabIndex={0} onClick={() => setSelectedWorkItem({ kind: "task", storyId: story.id, taskId: task.id })} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") setSelectedWorkItem({ kind: "task", storyId: story.id, taskId: task.id }); }} className="relative flex cursor-pointer flex-wrap items-center justify-between gap-2 rounded-lg border border-[#2a3b57] bg-[#111c31] p-2.5 transition hover:border-violet-400/50 hover:bg-[#15223a]">
//                           <span className="absolute -left-[17px] top-1/2 h-px w-4 bg-violet-400/40" />
//                           <div><p className="text-[10px] text-slate-500">{task.id} · CHILD TASK</p><p className="mt-0.5 text-xs font-medium text-slate-200">{task.title}</p><p className="mt-1 text-[10px] text-slate-500">Assigned to {task.assignee}</p></div>
//                           <Badge status={task.status} />
//                         </div>)}
//                         {!story.tasks.length && <p className="text-xs text-slate-500">No child tasks linked yet.</p>}
//                       </div>
//                       <button type="button" onClick={() => openTaskForm(story.id)} className="mt-3 inline-flex items-center gap-2 rounded-lg border border-dashed border-violet-400/30 px-3 py-2 text-xs font-semibold text-violet-200 transition hover:border-violet-300/60 hover:bg-violet-500/10"><Icon name="plus" size={14} />Add child task</button>
//                     </div>
//                   </div>
//                 </div>
//               </div>}
//             </article>;
//           })}
//         </div>
//       </section>}
//       {activeTab === "My Tasks" && <div className="rounded-2xl border border-[#263650] bg-[#101a2d] p-5"><div className="mb-4"><h2 className="text-lg font-bold text-white">My Tasks</h2><p className="mt-1 text-xs text-slate-500">Tickets assigned to Smriti Panday and their related child tasks.</p></div>{visible.length ? <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">{visible.filter((t) => !t.parentId).map((ticket) => <TicketCard key={ticket.id} ticket={ticket} children={tickets.filter((x) => x.parentId === ticket.id)} onOpen={setSelectedId} onDragStart={(e, id) => { e.dataTransfer.setData("text/plain", id); setDraggedId(id); }} onDragEnd={() => setDraggedId(null)} dragging={draggedId === ticket.id} />)}</div> : <p className="py-10 text-center text-sm text-slate-500">No tasks are currently assigned to you.</p>}</div>}
//       <p className="mt-5 text-center text-[11px] text-slate-600">UI preview · Sample data and interactions are stored in React state and reset on refresh.</p>
//     </div>
//     {selected && <DetailsPanel ticket={selected} tickets={tickets} close={() => setSelectedId(null)} changeStatus={changeStatus} addComment={addComment} />}
//     {selectedWorkItemData && <WorkItemDetailsPanel item={selectedWorkItemData} close={() => setSelectedWorkItem(null)} addComment={addWorkItemComment} />}
//     {showStoryForm && <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm" onClick={() => setShowStoryForm(false)}><form onSubmit={createStory} onClick={(e) => e.stopPropagation()} className="w-full max-w-xl rounded-2xl border border-[#2a3b57] bg-[#0e192c] p-5 shadow-2xl sm:p-6"><div className="mb-5 flex items-start justify-between"><div><p className="text-xs font-semibold uppercase tracking-wide text-violet-300">Product planning</p><h2 className="mt-1 text-xl font-bold text-white">Create story / requirement</h2><p className="mt-1 text-sm text-slate-500">Add a feature or requirement before breaking it into child tasks.</p></div><button type="button" onClick={() => setShowStoryForm(false)} className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white"><Icon name="close" /></button></div>
//       <label className="mb-2 block text-xs font-semibold text-slate-400">Story title</label><input autoFocus value={storyTitle} onChange={(e) => setStoryTitle(e.target.value)} placeholder="e.g. Develop Employee Management" className="mb-4 h-11 w-full rounded-xl border border-[#2a3b57] bg-[#111c31] px-3 text-sm text-white outline-none focus:border-violet-400" required />
//       <label className="mb-2 block text-xs font-semibold text-slate-400">Description / requirement</label><textarea value={storyDescription} onChange={(e) => setStoryDescription(e.target.value)} rows={3} placeholder="Describe the feature and expected outcome..." className="mb-4 w-full rounded-xl border border-[#2a3b57] bg-[#111c31] px-3 py-2.5 text-sm text-white outline-none focus:border-violet-400" />
//       <div className="grid grid-cols-1 gap-4 sm:grid-cols-2"><div><label className="mb-2 block text-xs font-semibold text-slate-400">Work item type</label><select value={storyType} onChange={(e) => setStoryType(e.target.value)} className="h-11 w-full rounded-xl border border-[#2a3b57] bg-[#111c31] px-3 text-sm text-slate-200"><option>Feature</option><option>Requirement</option><option>User Story</option><option>Epic</option></select></div><div><label className="mb-2 block text-xs font-semibold text-slate-400">Priority</label><select value={storyPriority} onChange={(e) => setStoryPriority(e.target.value)} className="h-11 w-full rounded-xl border border-[#2a3b57] bg-[#111c31] px-3 text-sm text-slate-200"><option>Low</option><option>Medium</option><option>High</option><option>Critical</option></select></div></div>
//       <div className="mt-4"><label className="mb-2 block text-xs font-semibold text-slate-400">Story owner <span className="font-normal text-slate-500">(responsible for tracking this feature)</span></label><select value={storyOwner} onChange={(e) => setStoryOwner(e.target.value)} className="h-11 w-full rounded-xl border border-[#2a3b57] bg-[#111c31] px-3 text-sm text-slate-200"><option>Smriti Panday</option><option>Aman Kumar</option><option>Riya Patel</option><option>Supriyo Maity</option></select><p className="mt-1.5 text-[11px] text-slate-500">Individual development work is assigned separately when you create child tasks.</p></div>
//       <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><button type="button" onClick={() => setShowStoryForm(false)} className="rounded-xl border border-[#34445f] px-5 py-2.5 text-sm font-semibold text-slate-300 hover:bg-white/5">Cancel</button><button type="submit" className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-500">Create story</button></div></form></div>}
//     {showTaskForm && <div className="fixed inset-0 z-[75] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm" onClick={() => setShowTaskForm(false)}><form onSubmit={createChildTask} onClick={(e) => e.stopPropagation()} className="w-full max-w-xl rounded-2xl border border-[#2a3b57] bg-[#0e192c] p-5 shadow-2xl sm:p-6"><div className="mb-5 flex items-start justify-between"><div><p className="text-xs font-semibold uppercase tracking-wide text-violet-300">Stories &amp; Tasks</p><h2 className="mt-1 text-xl font-bold text-white">Create child task</h2><p className="mt-1 text-sm text-slate-500">This task will be linked under its parent story.</p></div><button type="button" onClick={() => setShowTaskForm(false)} className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white"><Icon name="close" /></button></div><label className="mb-2 block text-xs font-semibold text-slate-400">Task title</label><input autoFocus value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} placeholder="e.g. Create employee profile form" className="mb-4 h-11 w-full rounded-xl border border-[#2a3b57] bg-[#111c31] px-3 text-sm text-white outline-none focus:border-violet-400" required /><label className="mb-2 block text-xs font-semibold text-slate-400">Description</label><textarea value={taskDescription} onChange={(e) => setTaskDescription(e.target.value)} rows={3} placeholder="Describe what needs to be completed..." className="mb-4 w-full rounded-xl border border-[#2a3b57] bg-[#111c31] px-3 py-2.5 text-sm text-white outline-none focus:border-violet-400" /><div className="grid grid-cols-1 gap-4 sm:grid-cols-2"><div><label className="mb-2 block text-xs font-semibold text-slate-400">Assign to</label><select value={taskAssignee} onChange={(e) => setTaskAssignee(e.target.value)} className="h-11 w-full rounded-xl border border-[#2a3b57] bg-[#111c31] px-3 text-sm text-slate-200"><option>Smriti Panday</option><option>Aman Kumar</option><option>Riya Patel</option><option>Supriyo Maity</option></select></div><div><label className="mb-2 block text-xs font-semibold text-slate-400">Status</label><select value={taskStatus} onChange={(e) => setTaskStatus(e.target.value)} className="h-11 w-full rounded-xl border border-[#2a3b57] bg-[#111c31] px-3 text-sm text-slate-200">{COLUMNS.map((status) => <option key={status}>{status}</option>)}</select></div><div><label className="mb-2 block text-xs font-semibold text-slate-400">Priority</label><select value={taskPriority} onChange={(e) => setTaskPriority(e.target.value)} className="h-11 w-full rounded-xl border border-[#2a3b57] bg-[#111c31] px-3 text-sm text-slate-200"><option>Low</option><option>Medium</option><option>High</option><option>Critical</option></select></div></div><div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><button type="button" onClick={() => setShowTaskForm(false)} className="rounded-xl border border-[#34445f] px-5 py-2.5 text-sm font-semibold text-slate-300 hover:bg-white/5">Cancel</button><button type="submit" className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-500">Create task</button></div></form></div>}
//     {showCreate && <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm" onClick={() => setShowCreate(false)}><form onSubmit={create} onClick={(e) => e.stopPropagation()} className="w-full max-w-lg rounded-2xl border border-[#2a3b57] bg-[#0e192c] p-5 shadow-2xl sm:p-6"><div className="mb-5 flex items-start justify-between"><div><h2 className="text-xl font-bold text-white">Create ticket</h2><p className="mt-1 text-sm text-slate-500">Add a sample ticket to the UI preview.</p></div><button type="button" onClick={() => setShowCreate(false)} className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white"><Icon name="close" /></button></div><label className="mb-2 block text-xs font-semibold text-slate-400">Ticket title</label><input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Update user profile page" className="mb-4 h-11 w-full rounded-xl border border-[#2a3b57] bg-[#111c31] px-3 text-sm text-white outline-none focus:border-blue-500" required /><div className="grid grid-cols-1 gap-4 sm:grid-cols-2"><div><label className="mb-2 block text-xs font-semibold text-slate-400">Project</label><select value={newProject} onChange={(e) => setNewProject(e.target.value)} className="h-11 w-full rounded-xl border border-[#2a3b57] bg-[#111c31] px-3 text-sm text-slate-200"><option>Edutech</option><option>Fintech</option><option>Website</option></select></div><div><label className="mb-2 block text-xs font-semibold text-slate-400">Status</label><select value={newStatus} onChange={(e) => setNewStatus(e.target.value)} className="h-11 w-full rounded-xl border border-[#2a3b57] bg-[#111c31] px-3 text-sm text-slate-200">{COLUMNS.map((s) => <option key={s}>{s}</option>)}</select></div><div><label className="mb-2 block text-xs font-semibold text-slate-400">Priority</label><select value={newPriority} onChange={(e) => setNewPriority(e.target.value)} className="h-11 w-full rounded-xl border border-[#2a3b57] bg-[#111c31] px-3 text-sm text-slate-200"><option>Low</option><option>Medium</option><option>High</option><option>Critical</option></select></div></div><div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><button type="button" onClick={() => setShowCreate(false)} className="rounded-xl border border-[#34445f] px-5 py-2.5 text-sm font-semibold text-slate-300 hover:bg-white/5">Cancel</button><button type="submit" className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500">Create ticket</button></div></form></div>}
//   </div></div>;
// }

import { useEffect, useMemo, useState } from "react";
import {
  getTickets,
  createTicket,
  updateTicket,
  deleteTicket,
} from "../api/tickets.js";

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

// Handles common API response structures.
const getResponseList = (response) => {
  const data = response?.data ?? response;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.tickets)) return data.tickets;
  if (Array.isArray(data?.results)) return data.results;

  return [];
};

// Converts API records into the shape used by this page.
// Adjust these mappings if your backend uses different field names.
const normalizeTicket = (ticket) => {
  const assignee =
    typeof ticket.assignee === "object"
      ? ticket.assignee?.name || ticket.assignee?.full_name
      : ticket.assignee;

  const project =
    typeof ticket.project === "object"
      ? ticket.project?.name
      : ticket.project;

  return {
    ...ticket,
    id: ticket.id ?? ticket.ticket_id,
    title: ticket.title ?? ticket.name ?? "Untitled ticket",
    description: ticket.description ?? "",
    project: project || ticket.project_name || "—",
    status: ticket.status || "Open",
    priority: ticket.priority || "Medium",
    assignee: assignee || ticket.assignee_name || "Unassigned",
    due:
      ticket.due_date || ticket.dueDate
        ? new Date(ticket.due_date || ticket.dueDate).toLocaleDateString()
        : "Not set",
    comments: Array.isArray(ticket.comments) ? ticket.comments : [],
    activity: Array.isArray(ticket.activity) ? ticket.activity : [],
    parentId: ticket.parent_id ?? ticket.parentId ?? null,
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

function Avatar({ name = "Unassigned" }) {
  const initials = name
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

function TicketDetails({ ticket, onClose, onStatusChange, onDelete }) {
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
        <div className="border-b border-[#263650] p-5 sm:p-6">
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

          <h2 className="mt-1 text-xl font-bold text-white">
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
              className={inputClass + " w-auto"}
            >
              {COLUMNS.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>

            <Priority value={ticket.priority} />
          </div>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-[#263650] bg-[#111c31] p-4">
              <p className="text-xs text-slate-500">Assignee</p>
              <div className="mt-2 flex items-center gap-2">
                <Avatar name={ticket.assignee} />
                <span className="text-sm text-slate-200">
                  {ticket.assignee}
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-[#263650] bg-[#111c31] p-4">
              <p className="text-xs text-slate-500">Project</p>
              <p className="mt-3 text-sm font-medium text-slate-200">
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

export default function TicketsPage() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [activeTab, setActiveTab] = useState("Board");
  const [view, setView] = useState("Board");
  const [search, setSearch] = useState("");
  const [project, setProject] = useState("All Projects");
  const [priority, setPriority] = useState("All Priorities");

  const [selectedTicket, setSelectedTicket] = useState(null);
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
      ...new Set(tickets.map((ticket) => ticket.project).filter((p) => p && p !== "—")),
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

  const roots = visible.filter((ticket) => !ticket.parentId);

  const inProgress = tickets.filter(
    (ticket) => ticket.status === "In Progress"
  ).length;

  const resolved = tickets.filter(
    (ticket) => ticket.status === "Resolved"
  ).length;

  const handleCreateTicket = async (event) => {
    event.preventDefault();

    if (!title.trim()) return;

    try {
      setSaving(true);
      setNotice("");

      // Confirm the field names here against your backend's create-ticket schema.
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
          ticket.id === ticketId ? { ...ticket, status } : ticket
        )
      );

      setSelectedTicket((old) =>
        old?.id === ticketId ? { ...old, status } : old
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
        old.filter((ticket) => ticket.id !== deleteTarget.id)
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

    const id = event.dataTransfer.getData("text/plain") || draggedId;

    if (id) {
      await changeStatus(id, status);
    }

    setDraggedId(null);
    setDragOver("");
  };

  return (
    <div className="min-h-screen w-full bg-[#080e1b] p-4 text-slate-100 sm:p-6 xl:p-7">
      <div className="mx-auto max-w-[1700px]">
        <header className="mb-7 flex flex-col justify-between gap-5 xl:flex-row xl:items-start">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-blue-400">
              Workspace / Manage
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-white">
              Tickets
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              Plan, track and collaborate on your team's work.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative min-w-0 sm:w-72">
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
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white shadow-lg shadow-blue-950/30 hover:bg-blue-500"
            >
              <Icon name="plus" />
              New ticket
            </button>
          </div>
        </header>

        {notice && (
          <div className="mb-4 flex items-center justify-between rounded-xl border border-[#34445f] bg-[#101a2d] px-4 py-3 text-sm text-slate-300">
            <span>{notice}</span>
            <button
              onClick={() => setNotice("")}
              className="ml-3 text-slate-500 hover:text-white"
              aria-label="Dismiss message"
            >
              <Icon name="close" size={15} />
            </button>
          </div>
        )}

        <section className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            {
              label: "Total tickets",
              value: tickets.length,
              note: "Across all projects",
              icon: "table",
              tone: "text-blue-300 bg-blue-500/10",
            },
            {
              label: "In progress",
              value: inProgress,
              note: "Currently being worked on",
              icon: "board",
              tone: "text-amber-300 bg-amber-500/10",
            },
            {
              label: "Resolved",
              value: resolved,
              note: "Completed tickets",
              icon: "table",
              tone: "text-emerald-300 bg-emerald-500/10",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#263650] bg-[#101a2d] p-4 sm:p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-400">{stat.label}</span>
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.tone}`}
                >
                  <Icon name={stat.icon} size={19} />
                </span>
              </div>
              <div className="mt-3 flex items-end justify-between">
                <span className="text-3xl font-bold text-white">
                  {stat.value}
                </span>
                <span className="text-xs text-slate-500">{stat.note}</span>
              </div>
            </div>
          ))}
        </section>

        <nav className="mb-5 flex w-fit flex-wrap items-center gap-2 rounded-xl border border-[#263650] bg-[#101a2d] p-1.5">
          {["Board", "Stories & Tasks", "My Tasks"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`rounded-lg px-4 py-2.5 text-sm font-semibold transition ${activeTab === tab
                ? "bg-blue-600 text-white shadow"
                : "text-slate-400 hover:bg-white/5 hover:text-white"
                }`}
            >
              {tab}
            </button>
          ))}
        </nav>

        {activeTab === "Stories & Tasks" ? (
          <section className="rounded-2xl border border-[#263650] bg-[#101a2d] p-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-300">
                  Product planning
                </p>
                <h2 className="mt-1 text-lg font-bold text-white">
                  Stories & Tasks
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Stories can contain multiple Tasks. Tasks can also exist
                  independently.
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-dashed border-[#34445f] px-5 py-12 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/10 text-violet-300">
                <Icon name="board" size={22} />
              </div>
              <h3 className="mt-4 text-sm font-semibold text-slate-200">
                Story and Task APIs are not connected yet
              </h3>
              <p className="mx-auto mt-2 max-w-lg text-xs leading-5 text-slate-500">
                This section is ready for the Story and Task API integration.
                Once the backend endpoints and request fields are confirmed,
                we can connect Story creation, independent Tasks, child Tasks,
                and their details.
              </p>
            </div>
          </section>
        ) : (
          <div className="space-y-5">
            <section className="flex flex-col justify-between gap-3 rounded-2xl border border-[#263650] bg-[#101a2d] p-3 sm:flex-row sm:items-center sm:p-4">
              <div className="inline-flex w-fit rounded-xl border border-[#263650] bg-[#0b1425] p-1">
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

              <div className="flex flex-wrap gap-2">
                <select
                  value={project}
                  onChange={(event) => setProject(event.target.value)}
                  className={inputClass + " w-auto"}
                >
                  {projects.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>

                <select
                  value={priority}
                  onChange={(event) => setPriority(event.target.value)}
                  className={inputClass + " w-auto"}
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
                  className="h-11 rounded-lg border border-[#263650] px-3 text-xs text-slate-400 hover:bg-white/5 hover:text-white"
                >
                  Reset filters
                </button>
              </div>
            </section>

            {loading ? (
              <div className="grid grid-cols-1 gap-4 2xl:grid-cols-3">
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
              <div className="rounded-2xl border border-rose-500/20 bg-[#101a2d] p-8 text-center">
                <p className="text-sm text-rose-300">{error}</p>
                <button
                  onClick={loadTickets}
                  className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
                >
                  Retry
                </button>
              </div>
            ) : view === "Board" ? (
              <div className="grid grid-cols-1 gap-4 2xl:grid-cols-3">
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
                      className={`min-h-[420px] rounded-2xl border bg-[#0d1729] p-3 transition sm:p-4 ${dragOver === status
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
                          const children = tickets.filter(
                            (item) => item.parentId === ticket.id
                          );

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
              <section className="overflow-hidden rounded-2xl border border-[#263650] bg-[#101a2d]">
                <div className="border-b border-[#263650] px-5 py-4">
                  <h2 className="text-sm font-bold text-white">
                    All tickets
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Select a row to view ticket details.
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[800px] text-left text-sm">
                    <thead className="bg-[#0c1526] text-xs text-slate-500">
                      <tr>
                        {[
                          "Ticket",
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
                      {visible.map((ticket) => (
                        <tr
                          key={ticket.id}
                          onClick={() => setSelectedTicket(ticket)}
                          className="cursor-pointer hover:bg-white/[0.04]"
                        >
                          <td className="px-5 py-4">
                            <p className="text-[10px] text-slate-500">
                              {ticket.id}
                            </p>
                            <p className="mt-1 font-semibold text-slate-100">
                              {ticket.title}
                            </p>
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
                      ))}

                      {!visible.length && (
                        <tr>
                          <td
                            colSpan="6"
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

            {activeTab === "My Tasks" && (
              <p className="text-center text-xs text-slate-500">
                Showing tickets from the current ticket list. Employee-specific
                filtering can be connected once the logged-in user mapping is
                confirmed.
              </p>
            )}
          </div>
        )}
      </div>

      {selectedTicket && (
        <TicketDetails
          ticket={selectedTicket}
          onClose={() => setSelectedTicket(null)}
          onStatusChange={changeStatus}
          onDelete={setDeleteTarget}
        />
      )}

      {showCreate && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
          onClick={() => !saving && setShowCreate(false)}
        >
          <form
            onSubmit={handleCreateTicket}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-[#2a3b57] bg-[#0e192c] p-5 shadow-2xl sm:p-6"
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

      {deleteTarget && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-[#2a3b57] bg-[#0e192c] p-5 shadow-2xl">
            <h2 className="text-lg font-bold text-white">
              Delete ticket?
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Are you sure you want to delete "{deleteTarget.title}"?
            </p>

            <div className="mt-6 flex justify-end gap-2">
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