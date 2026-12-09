// import { useEffect, useState } from "react";
// import { createStoryOrTask } from "../../api/workItem.js";

// const CreateTaskModal = ({
//     projects = [],
//     stories = [],
//     statuses = [],
//     priorities = [],
//     employees = [],
//     selectedProject = "",
//     initialParentStoryId = "",
//     onClose,
//     onCreated,
// }) => {
//     const [taskPlacement, setTaskPlacement] = useState("STORY");

//     const [form, setForm] = useState({
//         project_id: selectedProject || "",
//         parent_ticket_id: initialParentStoryId || "",
//         title: "",
//         description: "",
//         assigned_to: "",
//         status_id: "",
//         priority_id: "",
//     });

//     const [saving, setSaving] = useState(false);
//     const [error, setError] = useState("");

//     // Update project and parent Story when modal receives new values
//     useEffect(() => {
//         setForm((prev) => ({
//             ...prev,
//             project_id: selectedProject || prev.project_id,
//             parent_ticket_id: initialParentStoryId || "",
//         }));

//         // Automatically select Story placement when a new Story is created
//         if (initialParentStoryId) {
//             setTaskPlacement("STORY");
//         }
//     }, [selectedProject, initialParentStoryId]);

//     // Only show Stories belonging to the selected project
//     const projectStories = stories.filter(
//         (story) => story.project_id === form.project_id
//     );

//     const handleChange = (e) => {
//         const { name, value } = e.target;

//         setForm((prev) => ({
//             ...prev,
//             [name]: value,
//             ...(name === "project_id" ? { parent_ticket_id: "" } : {}),
//         }));
//     };

//     const handlePlacementChange = (placement) => {
//         setTaskPlacement(placement);

//         setForm((prev) => ({
//             ...prev,
//             parent_ticket_id: "",
//         }));
//     };

//     const handleSubmit = async (e) => {
//         e.preventDefault();

//         setSaving(true);
//         setError("");

//         try {
//             const taskData = {
//                 project_id: form.project_id,
//                 ticket_type: "TASK",
//                 title: form.title.trim(),
//                 description: form.description.trim(),
//                 status_id: form.status_id,
//                 priority_id: form.priority_id,
//                 assigned_to: form.assigned_to || null,

//                 parent_ticket_id:
//                     taskPlacement === "STORY"
//                         ? form.parent_ticket_id
//                         : null,
//             };

//             await createStoryOrTask(taskData);

//             onCreated?.();
//             onClose();
//         } catch (err) {
//             console.error("Create Task error:", err);

//             setError(
//                 err.response?.data?.message ||
//                 "Unable to create Task. Please try again."
//             );
//         } finally {
//             setSaving(false);
//         }
//     };

//     return (
//         <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4">
//             <div className="my-auto w-full max-w-2xl rounded-2xl border border-[#263650] bg-[#111c31] p-6">

//                 {/* Header */}
//                 <div className="mb-6 flex items-center justify-between">
//                     <div>
//                         <h2 className="text-xl font-semibold text-white">
//                             Create Task
//                         </h2>

//                         <p className="mt-1 text-sm text-slate-400">
//                             Create a Task under a Story or independently.
//                         </p>
//                     </div>

//                     <button
//                         type="button"
//                         onClick={onClose}
//                         className="text-2xl text-slate-400 hover:text-white"
//                     >
//                         ×
//                     </button>
//                 </div>

//                 <form onSubmit={handleSubmit} className="space-y-5">

//                     {/* Project */}
//                     <div>
//                         <label className="mb-2 block text-sm font-medium text-slate-300">
//                             Project *
//                         </label>

//                         <select
//                             name="project_id"
//                             value={form.project_id}
//                             onChange={handleChange}
//                             required
//                             className="w-full rounded-lg border border-[#263650] bg-[#0c1628] p-3 text-sm text-white outline-none focus:border-blue-500"
//                         >
//                             <option value="">Select Project</option>

//                             {projects.map((project) => (
//                                 <option
//                                     key={project.project_id}
//                                     value={project.project_id}
//                                 >
//                                     {project.name}
//                                 </option>
//                             ))}
//                         </select>
//                     </div>

//                     {/* Task Placement */}
//                     <div>
//                         <label className="mb-3 block text-sm font-medium text-slate-300">
//                             Where do you want to create this Task? *
//                         </label>

//                         <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

//                             {/* Under Story */}
//                             <button
//                                 type="button"
//                                 onClick={() => handlePlacementChange("STORY")}
//                                 className={`rounded-xl border p-4 text-left transition ${
//                                     taskPlacement === "STORY"
//                                         ? "border-blue-500 bg-blue-500/10"
//                                         : "border-[#263650] bg-[#0c1628] hover:border-slate-500"
//                                 }`}
//                             >
//                                 <div className="mb-2 flex items-center gap-2">
//                                     <span className="text-lg">↳</span>

//                                     <span className="font-medium text-white">
//                                         Under a Story
//                                     </span>
//                                 </div>

//                                 <p className="text-xs leading-relaxed text-slate-400">
//                                     Link this Task to an existing parent Story.
//                                 </p>

//                                 {taskPlacement === "STORY" && (
//                                     <span className="mt-3 inline-block text-xs font-medium text-blue-400">
//                                         Selected
//                                     </span>
//                                 )}
//                             </button>

//                             {/* Independent Task */}
//                             <button
//                                 type="button"
//                                 onClick={() => handlePlacementChange("INDEPENDENT")}
//                                 className={`rounded-xl border p-4 text-left transition ${
//                                     taskPlacement === "INDEPENDENT"
//                                         ? "border-blue-500 bg-blue-500/10"
//                                         : "border-[#263650] bg-[#0c1628] hover:border-slate-500"
//                                 }`}
//                             >
//                                 <div className="mb-2 flex items-center gap-2">
//                                     <span className="text-lg">◇</span>

//                                     <span className="font-medium text-white">
//                                         Independent Task
//                                     </span>
//                                 </div>

//                                 <p className="text-xs leading-relaxed text-slate-400">
//                                     Create a Task directly under the project without a parent Story.
//                                 </p>

//                                 {taskPlacement === "INDEPENDENT" && (
//                                     <span className="mt-3 inline-block text-xs font-medium text-blue-400">
//                                         Selected
//                                     </span>
//                                 )}
//                             </button>
//                         </div>
//                     </div>

//                     {/* Parent Story */}
//                     {taskPlacement === "STORY" && (
//                         <div>
//                             <label className="mb-2 block text-sm font-medium text-slate-300">
//                                 Parent Story *
//                             </label>

//                             <select
//                                 name="parent_ticket_id"
//                                 value={form.parent_ticket_id}
//                                 onChange={handleChange}
//                                 required
//                                 disabled={!form.project_id}
//                                 className="w-full rounded-lg border border-[#263650] bg-[#0c1628] p-3 text-sm text-white outline-none focus:border-blue-500 disabled:opacity-50"
//                             >
//                                 <option value="">
//                                     Select Parent Story
//                                 </option>

//                                 {projectStories.map((story) => (
//                                     <option
//                                         key={story.ticket_id}
//                                         value={story.ticket_id}
//                                     >
//                                         {story.title}
//                                     </option>
//                                 ))}
//                             </select>

//                             {form.project_id && projectStories.length === 0 && (
//                                 <p className="mt-2 text-xs text-amber-400">
//                                     No Stories found in this project. Create a Story first or choose Independent Task.
//                                 </p>
//                             )}
//                         </div>
//                     )}

//                     {/* Task Title */}
//                     <div>
//                         <label className="mb-2 block text-sm font-medium text-slate-300">
//                             Task Title *
//                         </label>

//                         <input
//                             name="title"
//                             value={form.title}
//                             onChange={handleChange}
//                             required
//                             placeholder="e.g. Design Employee Listing UI"
//                             className="w-full rounded-lg border border-[#263650] bg-[#0c1628] p-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-blue-500"
//                         />
//                     </div>

//                     {/* Description */}
//                     <div>
//                         <label className="mb-2 block text-sm font-medium text-slate-300">
//                             Description
//                         </label>

//                         <textarea
//                             name="description"
//                             value={form.description}
//                             onChange={handleChange}
//                             rows={3}
//                             placeholder="Describe the Task..."
//                             className="w-full resize-none rounded-lg border border-[#263650] bg-[#0c1628] p-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-blue-500"
//                         />
//                     </div>

//                     {/* Assignee */}
//                     <div>
//                         <label className="mb-2 block text-sm font-medium text-slate-300">
//                             Assign Employee
//                         </label>

//                         <select
//                             name="assigned_to"
//                             value={form.assigned_to}
//                             onChange={handleChange}
//                             className="w-full rounded-lg border border-[#263650] bg-[#0c1628] p-3 text-sm text-white outline-none focus:border-blue-500"
//                         >
//                             <option value="">Unassigned</option>

//                             {employees
//                                 .filter(
//                                     (employee) =>
//                                         !employee.account_status ||
//                                         employee.account_status === "ACTIVE"
//                                 )
//                                 .map((employee) => (
//                                     <option
//                                         key={employee.user_id}
//                                         value={employee.user_id}
//                                     >
//                                         {employee.name}
//                                     </option>
//                                 ))}
//                         </select>
//                     </div>

//                     {/* Status and Priority */}
//                     <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

//                         <div>
//                             <label className="mb-2 block text-sm font-medium text-slate-300">
//                                 Status *
//                             </label>

//                             <select
//                                 name="status_id"
//                                 value={form.status_id}
//                                 onChange={handleChange}
//                                 required
//                                 className="w-full rounded-lg border border-[#263650] bg-[#0c1628] p-3 text-sm text-white outline-none focus:border-blue-500"
//                             >
//                                 <option value="">Select Status</option>

//                                 {statuses.map((status) => (
//                                     <option
//                                         key={status.status_id}
//                                         value={status.status_id}
//                                     >
//                                         {status.name}
//                                     </option>
//                                 ))}
//                             </select>
//                         </div>

//                         <div>
//                             <label className="mb-2 block text-sm font-medium text-slate-300">
//                                 Priority *
//                             </label>

//                             <select
//                                 name="priority_id"
//                                 value={form.priority_id}
//                                 onChange={handleChange}
//                                 required
//                                 className="w-full rounded-lg border border-[#263650] bg-[#0c1628] p-3 text-sm text-white outline-none focus:border-blue-500"
//                             >
//                                 <option value="">Select Priority</option>

//                                 {priorities.map((priority) => (
//                                     <option
//                                         key={priority.priority_id}
//                                         value={priority.priority_id}
//                                     >
//                                         {priority.name}
//                                     </option>
//                                 ))}
//                             </select>
//                         </div>
//                     </div>

//                     {/* Error */}
//                     {error && (
//                         <p className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
//                             {error}
//                         </p>
//                     )}

//                     {/* Footer */}
//                     <div className="flex justify-end gap-3 border-t border-[#263650] pt-5">
//                         <button
//                             type="button"
//                             onClick={onClose}
//                             disabled={saving}
//                             className="rounded-lg border border-[#34445f] px-5 py-2.5 text-sm text-slate-300 transition hover:bg-slate-700/30"
//                         >
//                             Cancel
//                         </button>

//                         <button
//                             type="submit"
//                             disabled={
//                                 saving ||
//                                 !form.project_id ||
//                                 (taskPlacement === "STORY" &&
//                                     (!form.parent_ticket_id ||
//                                         projectStories.length === 0))
//                             }
//                             className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
//                         >
//                             {saving ? "Creating..." : "Create Task"}
//                         </button>
//                     </div>
//                 </form>
//             </div>
//         </div>
//     );
// };

// export default CreateTaskModal;


import { useEffect, useMemo, useState } from "react";
import { createStoryOrTask } from "../../api/workItem.js";

const CreateTaskModal = ({
    projects = [],
    stories = [],
    statuses = [],
    priorities = [],
    employees = [],
    selectedProject = "",
    initialParentStoryId = "",
    onClose,
    onCreated,
}) => {
    const [taskPlacement, setTaskPlacement] = useState(
        initialParentStoryId ? "STORY" : "STORY"
    );

    const [form, setForm] = useState({
        project_id: selectedProject || "",
        parent_ticket_id: initialParentStoryId || "",
        title: "",
        description: "",
        assigned_to: "",
        status_id: "",
        priority_id: "",
    });

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    // Keep the selected parent Story when opening from a Story card
    useEffect(() => {
        setForm((prev) => ({
            ...prev,
            project_id: selectedProject || prev.project_id,
            parent_ticket_id: initialParentStoryId || "",
        }));

        setTaskPlacement("STORY");
    }, [initialParentStoryId, selectedProject]);

    // Only show Stories belonging to the selected project
    const projectStories = useMemo(
        () =>
            stories.filter(
                (story) =>
                    String(story.project_id ?? story.project?.project_id) ===
                    String(form.project_id)
            ),
        [stories, form.project_id]
    );

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handlePlacementChange = (placement) => {
        setTaskPlacement(placement);

        setForm((prev) => ({
            ...prev,
            parent_ticket_id: "",
        }));
    };

    const handleProjectChange = (e) => {
        setForm((prev) => ({
            ...prev,
            project_id: e.target.value,
            parent_ticket_id: "",
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");

        if (!form.project_id) {
            setError("Please select a project.");
            return;
        }

        if (!form.title.trim()) {
            setError("Please enter a Task title.");
            return;
        }

        if (taskPlacement === "STORY" && !form.parent_ticket_id) {
            setError("Please select a parent Story.");
            return;
        }

        const payload = {
            project_id: form.project_id,
            ticket_type: "TASK",
            title: form.title.trim(),
            description: form.description.trim(),
            status_id: form.status_id,
            priority_id: form.priority_id,
            assigned_to: form.assigned_to || null,

            // Link Task to Story, or keep it independent
            parent_ticket_id:
                taskPlacement === "STORY"
                    ? form.parent_ticket_id
                    : null,
        };

        try {
            setSaving(true);

            const response = await createStoryOrTask(payload);
            const rawCreated =
                response?.data?.data ||
                response?.data?.ticket ||
                response?.ticket ||
                response?.data ||
                response;

            const createdTask = {
                ...(rawCreated && typeof rawCreated === "object" ? rawCreated : {}),
                ticket_id: rawCreated?.ticket_id ?? rawCreated?.id,
                project_id:
                    rawCreated?.project_id ||
                    rawCreated?.project?.project_id ||
                    payload.project_id,
                ticket_type: rawCreated?.ticket_type || "TASK",
                parent_ticket_id:
                    rawCreated?.parent_ticket_id ?? payload.parent_ticket_id,
                title: rawCreated?.title || payload.title,
                description: rawCreated?.description ?? payload.description,
                status_id: rawCreated?.status_id || payload.status_id,
                priority_id: rawCreated?.priority_id || payload.priority_id,
                assigned_to: rawCreated?.assigned_to ?? payload.assigned_to,
            };

            await onCreated?.(createdTask);
            onClose?.();
        } catch (err) {
            console.error("Create Task error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to create Task. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <div
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-5"
            onClick={() => !saving && onClose?.()}
        >
            <form
                onSubmit={handleSubmit}
                onClick={(e) => e.stopPropagation()}
                className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#2a3b57] bg-[#0e192c] p-4 shadow-2xl sm:max-h-none sm:overflow-visible sm:p-6"
            >
                {/* Header */}
                <div className="mb-4 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                        <h2 className="text-xl font-bold text-white">
                            Create Task
                        </h2>

                        <p className="mt-0.5 text-sm text-slate-500">
                            Add a new Task to your project.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={saving}
                        aria-label="Close modal"
                        className="shrink-0 rounded-lg p-2 text-slate-400 transition hover:bg-white/5 hover:text-white"
                    >
                        ✕
                    </button>
                </div>

                {/* Parent Story notice */}
                {initialParentStoryId && (
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-500/25 bg-blue-500/10 px-3.5 py-2.5">
                        <span className="text-xs font-semibold text-blue-300">
                            Creating a child Task
                        </span>

                        <span className="text-xs text-slate-300">
                            Linked to the selected parent Story.
                        </span>
                    </div>
                )}

                <div className="space-y-3.5">
                    {/* Project & Task Type */}
                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                        <div>
                            <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                                Project *
                            </label>

                            <select
                                name="project_id"
                                value={form.project_id}
                                onChange={handleProjectChange}
                                required
                                className="h-11 w-full rounded-xl border border-[#2a3b57] bg-[#111c31] px-3 text-sm text-slate-200 outline-none focus:border-blue-500"
                            >
                                <option value="">Select project</option>

                                {projects.map((project) => (
                                    <option
                                        key={project.project_id}
                                        value={project.project_id}
                                    >
                                        {project.project_name || project.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                                Task Type *
                            </label>

                            <div className="grid grid-cols-2 gap-2">
                                <button
                                    type="button"
                                    disabled={Boolean(initialParentStoryId)}
                                    onClick={() => handlePlacementChange("STORY")}
                                    className={`h-11 rounded-xl border px-3 text-xs font-semibold transition sm:text-sm ${taskPlacement === "STORY"
                                            ? "border-blue-500 bg-blue-500/15 text-blue-300"
                                            : "border-[#2a3b57] bg-[#111c31] text-slate-400 hover:text-white"
                                        } disabled:cursor-not-allowed disabled:opacity-100`}
                                >
                                    Child Task
                                </button>

                                <button
                                    type="button"
                                    disabled={Boolean(initialParentStoryId)}
                                    onClick={() => handlePlacementChange("INDEPENDENT")}
                                    className={`h-11 rounded-xl border px-2.5 text-xs font-semibold transition sm:text-sm ${taskPlacement === "INDEPENDENT"
                                            ? "border-blue-500 bg-blue-500/15 text-blue-300"
                                            : "border-[#2a3b57] bg-[#111c31] text-slate-400 hover:text-white"
                                        } disabled:cursor-not-allowed`}
                                >
                                    Independent
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Parent Story & Task Title */}
                    <div
                        className={`grid grid-cols-1 gap-3.5 ${
                            taskPlacement === "STORY" ? "sm:grid-cols-2" : ""
                        }`}
                    >
                        {taskPlacement === "STORY" && (
                            <div>
                                <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                                    Parent Story *
                                </label>

                                <select
                                    name="parent_ticket_id"
                                    value={form.parent_ticket_id}
                                    onChange={handleChange}
                                    required
                                    disabled={Boolean(initialParentStoryId)}
                                    className="h-11 w-full rounded-xl border border-[#2a3b57] bg-[#111c31] px-3 text-sm text-slate-200 outline-none focus:border-blue-500 disabled:cursor-not-allowed disabled:opacity-80"
                                >
                                    <option value="">Select parent Story</option>

                                    {projectStories.map((story) => (
                                        <option
                                            key={story.ticket_id}
                                            value={story.ticket_id}
                                        >
                                            {story.title}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

                        <div>
                            <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                                Task Title *
                            </label>

                            <input
                                name="title"
                                value={form.title}
                                onChange={handleChange}
                                placeholder="Enter Task title"
                                required
                                className="h-11 w-full rounded-xl border border-[#2a3b57] bg-[#111c31] px-3 text-sm text-white outline-none focus:border-blue-500"
                            />
                        </div>
                    </div>

                    {/* Description */}
                    <div>
                        <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                            Description
                        </label>

                        <textarea
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            rows={2}
                            placeholder="Describe the Task..."
                            className="w-full resize-none rounded-xl border border-[#2a3b57] bg-[#111c31] px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                        />
                    </div>

                    {/* Assign Employee, Status, Priority */}
                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                        <div>
                            <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                                Assign Employee
                            </label>

                            <select
                                name="assigned_to"
                                value={form.assigned_to}
                                onChange={handleChange}
                                className="h-11 w-full rounded-xl border border-[#2a3b57] bg-[#111c31] px-3 text-sm text-slate-200 outline-none focus:border-blue-500"
                            >
                                <option value="">Unassigned</option>

                                {employees.map((employee) => (
                                    <option
                                        key={employee.employee_id || employee.user_id || employee.id}
                                        value={employee.employee_id || employee.user_id || employee.id}
                                    >
                                        {employee.name ||
                                            employee.full_name ||
                                            employee.username}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                                Status
                            </label>

                            <select
                                name="status_id"
                                value={form.status_id}
                                onChange={handleChange}
                                className="h-11 w-full rounded-xl border border-[#2a3b57] bg-[#111c31] px-3 text-sm text-slate-200 outline-none focus:border-blue-500"
                            >
                                <option value="">Select status</option>

                                {statuses.map((status) => (
                                    <option
                                        key={status.status_id || status.id}
                                        value={status.status_id || status.id}
                                    >
                                        {status.status_name || status.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                                Priority
                            </label>

                            <select
                                name="priority_id"
                                value={form.priority_id}
                                onChange={handleChange}
                                className="h-11 w-full rounded-xl border border-[#2a3b57] bg-[#111c31] px-3 text-sm text-slate-200 outline-none focus:border-blue-500"
                            >
                                <option value="">Select priority</option>

                                {priorities.map((priority) => (
                                    <option
                                        key={priority.priority_id || priority.id}
                                        value={priority.priority_id || priority.id}
                                    >
                                        {priority.priority_name || priority.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                {/* Error */}
                {error && (
                    <div className="mt-4 rounded-lg border border-rose-500/20 bg-rose-500/10 px-3 py-2.5 text-xs text-rose-300">
                        {error}
                    </div>
                )}

                {/* Footer */}
                <div className="mt-5 flex flex-col-reverse gap-2 border-t border-[#263650] pt-4 sm:flex-row sm:justify-end">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={saving}
                        className="rounded-xl border border-[#34445f] px-5 py-2.5 text-sm font-semibold text-slate-300 transition hover:bg-white/5"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={saving}
                        className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {saving ? "Creating..." : "Create Task"}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CreateTaskModal;
