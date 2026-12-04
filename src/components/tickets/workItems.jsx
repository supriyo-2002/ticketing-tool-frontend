// import { useCallback, useEffect, useState } from "react";

// import {
//     getProjects,
//     getPriorities,
//     getEmployees,
//     getWorkItems,
// } from "../../api/workItem.js";

// import { getStatuses } from "../../api/statuses.js";

// import CreateStoryModal from "./CreateStoryModal.jsx";
// import CreateTaskModal from "./CreateTaskModal.jsx";

// const WorkItems = () => {
//     // Dropdown data
//     const [projects, setProjects] = useState([]);
//     const [ticketStatuses, setTicketStatuses] = useState([]);
//     const [priorities, setPriorities] = useState([]);
//     const [employees, setEmployees] = useState([]);

//     // Stories and Tasks
//     const [stories, setStories] = useState([]);
//     const [tasks, setTasks] = useState([]);

//     // Modal states
//     const [showStoryModal, setShowStoryModal] = useState(false);
//     const [showTaskModal, setShowTaskModal] = useState(false);

//     // Newly created Story ID for automatic Task linking
//     const [initialParentStoryId, setInitialParentStoryId] = useState("");

//     // UI state
//     const [selectedProject, setSelectedProject] = useState("");
//     const [loading, setLoading] = useState(false);
//     const [error, setError] = useState("");

//     // Load Projects, Ticket Statuses, Priorities and Employees
//     useEffect(() => {
//         const loadDropdownData = async () => {
//             try {
//                 const [
//                     projectsResponse,
//                     statusesResponse,
//                     prioritiesResponse,
//                     employeesResponse,
//                 ] = await Promise.all([
//                     getProjects(),
//                     getStatuses(),
//                     getPriorities(),
//                     getEmployees(),
//                 ]);

//                 const projectList = projectsResponse.data || [];

//                 setProjects(projectList);
//                 setTicketStatuses(statusesResponse.data || []);
//                 setPriorities(prioritiesResponse.data || []);
//                 setEmployees(employeesResponse.data || []);

//                 // Select first project by default
//                 if (projectList.length > 0) {
//                     setSelectedProject(projectList[0].project_id);
//                 }
//             } catch (err) {
//                 console.error("Error loading dropdown data:", err);
//                 setError("Unable to load project information.");
//             }
//         };

//         loadDropdownData();
//     }, []);

//     // Load Stories and Tasks for selected project
//     const loadWorkItems = useCallback(async () => {
//         if (!selectedProject) {
//             setStories([]);
//             setTasks([]);
//             return;
//         }

//         try {
//             setLoading(true);
//             setError("");

//             const response = await getWorkItems(selectedProject);
//             const items = response.data || [];

//             setStories(
//                 items.filter((item) => item.ticket_type === "STORY")
//             );

//             setTasks(
//                 items.filter((item) => item.ticket_type === "TASK")
//             );
//         } catch (err) {
//             console.error("Error loading Stories and Tasks:", err);
//             setError("Unable to load Stories and Tasks.");
//         } finally {
//             setLoading(false);
//         }
//     }, [selectedProject]);

//     useEffect(() => {
//         loadWorkItems();
//     }, [loadWorkItems]);

//     // Handle Story creation
//     const handleStoryCreated = async (createdStory) => {
//         const storyId =
//             createdStory?.ticket_id ||
//             createdStory?.data?.ticket_id;

//         // Refresh Story list
//         await loadWorkItems();

//         if (storyId) {
//             // Automatically open Task modal with new Story selected
//             setInitialParentStoryId(storyId);
//             setShowTaskModal(true);
//         } else {
//             // If API did not return Story ID, don't assume a parent
//             console.warn(
//                 "Story created, but its ticket_id was not returned:",
//                 createdStory
//             );
//         }
//     };

//     // Tasks belonging to a Story
//     const getChildTasks = (storyId) => {
//         return tasks.filter(
//             (task) => task.parent_ticket_id === storyId
//         );
//     };

//     // Tasks without a parent Story
//     const independentTasks = tasks.filter(
//         (task) => !task.parent_ticket_id
//     );

//     // Close Task modal and reset parent selection
//     const handleTaskModalClose = () => {
//         setShowTaskModal(false);
//         setInitialParentStoryId("");
//     };

//     // After Task creation, refresh the hierarchy
//     const handleTaskCreated = async () => {
//         await loadWorkItems();
//     };

//     return (
//         <div className="space-y-6 text-white">

//             {/* Header */}
//             <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
//                 <div>
//                     <h1 className="text-2xl font-bold">
//                         Stories & Requirements
//                     </h1>

//                     <p className="mt-1 text-sm text-slate-400">
//                         Capture a feature or requirement, then break it into parent and child work items.
//                     </p>
//                 </div>

//                 <button
//                     type="button"
//                     onClick={() => setShowStoryModal(true)}
//                     disabled={projects.length === 0}
//                     className="rounded-lg border border-purple-500/30 bg-purple-500/10 px-5 py-2.5 text-sm font-medium text-purple-300 transition hover:bg-purple-500/20 disabled:cursor-not-allowed disabled:opacity-50"
//                 >
//                     + Create Story
//                 </button>
//             </div>

//             {/* Project Selection */}
//             <div className="rounded-xl border border-[#263650] bg-[#111c31] p-4">
//                 <label className="mb-2 block text-sm font-medium text-slate-300">
//                     Select Project
//                 </label>

//                 <select
//                     value={selectedProject}
//                     onChange={(e) => setSelectedProject(e.target.value)}
//                     className="w-full max-w-md rounded-lg border border-[#263650] bg-[#0c1628] p-3 text-sm text-white outline-none focus:border-blue-500"
//                 >
//                     <option value="">Select a project</option>

//                     {projects.map((project) => (
//                         <option
//                             key={project.project_id}
//                             value={project.project_id}
//                         >
//                             {project.name}
//                         </option>
//                     ))}
//                 </select>
//             </div>

//             {/* Summary Cards */}
//             <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

//                 <div className="rounded-xl border border-[#263650] bg-[#111c31] p-5">
//                     <p className="text-sm text-slate-400">
//                         Total Stories
//                     </p>

//                     <h2 className="mt-2 text-2xl font-bold">
//                         {stories.length}
//                     </h2>
//                 </div>

//                 <div className="rounded-xl border border-[#263650] bg-[#111c31] p-5">
//                     <p className="text-sm text-slate-400">
//                         Total Tasks
//                     </p>

//                     <h2 className="mt-2 text-2xl font-bold">
//                         {tasks.length}
//                     </h2>
//                 </div>

//                 <div className="rounded-xl border border-[#263650] bg-[#111c31] p-5">
//                     <p className="text-sm text-slate-400">
//                         Employees
//                     </p>

//                     <h2 className="mt-2 text-2xl font-bold">
//                         {employees.length}
//                     </h2>
//                 </div>

//             </div>

//             {/* Error Message */}
//             {error && (
//                 <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
//                     {error}
//                 </div>
//             )}

//             {/* Stories Section */}
//             <section className="space-y-4">

//                 <div className="flex items-center justify-between">
//                     <h2 className="text-lg font-semibold">
//                         Stories
//                     </h2>

//                     <span className="text-sm text-slate-400">
//                         {stories.length} Stories
//                     </span>
//                 </div>

//                 {loading ? (
//                     <div className="rounded-xl border border-[#263650] bg-[#111c31] p-8 text-center text-slate-400">
//                         Loading Stories and Tasks...
//                     </div>
//                 ) : stories.length === 0 ? (
//                     <div className="rounded-xl border border-dashed border-[#34445f] bg-[#111c31] p-8 text-center">
//                         <p className="font-medium text-slate-300">
//                             No Stories found
//                         </p>

//                         <p className="mt-1 text-sm text-slate-500">
//                             Create a Story to organize related Tasks.
//                         </p>
//                     </div>
//                 ) : (
//                     <div className="space-y-4">

//                         {stories.map((story) => {
//                             const childTasks = getChildTasks(story.ticket_id);

//                             return (
//                                 <div
//                                     key={story.ticket_id}
//                                     className="rounded-xl border border-[#263650] bg-[#111c31] p-5"
//                                 >

//                                     {/* Story Details */}
//                                     <div className="flex flex-col justify-between gap-3 sm:flex-row">

//                                         <div>
//                                             <div className="mb-2 flex flex-wrap items-center gap-2">

//                                                 <span className="rounded-md bg-blue-500/15 px-2 py-1 text-xs font-medium text-blue-400">
//                                                     STORY
//                                                 </span>

//                                                 <span className="text-xs text-slate-400">
//                                                     {childTasks.length} Tasks
//                                                 </span>

//                                             </div>

//                                             <h3 className="text-base font-semibold text-white">
//                                                 {story.title}
//                                             </h3>

//                                             <p className="mt-2 text-sm text-slate-400">
//                                                 {story.description || "No description provided."}
//                                             </p>
//                                         </div>

//                                         <div className="flex flex-wrap items-start gap-2">

//                                             {story.status?.name && (
//                                                 <span className="rounded-full bg-slate-700/60 px-3 py-1 text-xs text-slate-300">
//                                                     {story.status.name}
//                                                 </span>
//                                             )}

//                                             {story.priority?.name && (
//                                                 <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs text-blue-300">
//                                                     {story.priority.name}
//                                                 </span>
//                                             )}

//                                         </div>
//                                     </div>

//                                     {/* Child Tasks */}
//                                     <div className="mt-5 border-t border-[#263650] pt-4">

//                                         <h4 className="mb-3 text-sm font-medium text-slate-300">
//                                             Child Tasks
//                                         </h4>

//                                         {childTasks.length === 0 ? (
//                                             <p className="text-sm text-slate-500">
//                                                 No Tasks added to this Story yet.
//                                             </p>
//                                         ) : (
//                                             <div className="space-y-2">

//                                                 {childTasks.map((task) => (
//                                                     <div
//                                                         key={task.ticket_id}
//                                                         className="flex flex-col justify-between gap-2 rounded-lg border border-[#263650] bg-[#0c1628] p-3 sm:flex-row sm:items-center"
//                                                     >

//                                                         <div>
//                                                             <p className="text-sm font-medium text-slate-200">
//                                                                 {task.title}
//                                                             </p>

//                                                             <p className="mt-1 text-xs text-slate-500">
//                                                                 {task.assignee?.name || "Unassigned"}
//                                                             </p>
//                                                         </div>

//                                                         <div className="flex flex-wrap items-center gap-2">

//                                                             {task.status?.name && (
//                                                                 <span className="rounded-full bg-slate-700/60 px-3 py-1 text-xs text-slate-300">
//                                                                     {task.status.name}
//                                                                 </span>
//                                                             )}

//                                                             {task.priority?.name && (
//                                                                 <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs text-blue-300">
//                                                                     {task.priority.name}
//                                                                 </span>
//                                                             )}

//                                                         </div>
//                                                     </div>
//                                                 ))}

//                                             </div>
//                                         )}

//                                     </div>
//                                 </div>
//                             );
//                         })}

//                     </div>
//                 )}

//             </section>

//             {/* Independent Tasks Section */}
//             <section className="space-y-4">

//                 <div className="flex items-center justify-between">

//                     <h2 className="text-lg font-semibold">
//                         Independent Tasks
//                     </h2>

//                     <div className="flex items-center gap-3">

//                         <span className="text-sm text-slate-400">
//                             {independentTasks.length} Tasks
//                         </span>

//                         <button
//                             type="button"
//                             onClick={() => setShowTaskModal(true)}
//                             disabled={!selectedProject}
//                             className="rounded-lg border border-[#34445f] px-3 py-2 text-xs font-medium text-slate-200 transition hover:bg-slate-700/30 disabled:cursor-not-allowed disabled:opacity-50"
//                         >
//                             + Create Task
//                         </button>

//                     </div>

//                 </div>

//                 {loading ? (
//                     <div className="rounded-xl border border-[#263650] bg-[#111c31] p-6 text-center text-slate-400">
//                         Loading Tasks...
//                     </div>
//                 ) : independentTasks.length === 0 ? (
//                     <div className="rounded-xl border border-dashed border-[#34445f] bg-[#111c31] p-6 text-center text-sm text-slate-500">
//                         No independent Tasks found.
//                     </div>
//                 ) : (
//                     <div className="grid grid-cols-1 gap-3 md:grid-cols-2">

//                         {independentTasks.map((task) => (
//                             <div
//                                 key={task.ticket_id}
//                                 className="rounded-xl border border-[#263650] bg-[#111c31] p-4"
//                             >

//                                 <div className="mb-2 flex items-center justify-between gap-2">

//                                     <span className="rounded-md bg-purple-500/15 px-2 py-1 text-xs font-medium text-purple-300">
//                                         TASK
//                                     </span>

//                                     {task.status?.name && (
//                                         <span className="text-xs text-slate-400">
//                                             {task.status.name}
//                                         </span>
//                                     )}

//                                 </div>

//                                 <h3 className="font-medium text-white">
//                                     {task.title}
//                                 </h3>

//                                 <p className="mt-2 text-sm text-slate-400">
//                                     {task.description || "No description provided."}
//                                 </p>

//                                 <div className="mt-4 flex items-center justify-between border-t border-[#263650] pt-3">

//                                     <span className="text-xs text-slate-500">
//                                         {task.assignee?.name || "Unassigned"}
//                                     </span>

//                                     <span className="text-xs text-blue-300">
//                                         {task.priority?.name || "No priority"}
//                                     </span>

//                                 </div>
//                             </div>
//                         ))}

//                     </div>
//                 )}

//             </section>

//             {/* Create Story Modal */}
//             {showStoryModal && (
//                 <CreateStoryModal
//                     projects={projects}
//                     statuses={ticketStatuses}
//                     priorities={priorities}
//                     selectedProject={selectedProject}
//                     onClose={() => setShowStoryModal(false)}
//                     onCreated={handleStoryCreated}
//                 />
//             )}

//             {/* Create Task Modal */}
//             {showTaskModal && (
//                 <CreateTaskModal
//                     projects={projects}
//                     stories={stories}
//                     statuses={ticketStatuses}
//                     priorities={priorities}
//                     employees={employees}
//                     selectedProject={selectedProject}
//                     initialParentStoryId={initialParentStoryId}
//                     onClose={handleTaskModalClose}
//                     onCreated={handleTaskCreated}
//                 />
//             )}

//         </div>
//     );
// };

// export default WorkItems;



import { useCallback, useEffect, useState } from "react";

import {
    getProjects,
    getPriorities,
    getEmployees,
    getWorkItems,
} from "../../api/workItem.js";

import { getStatuses } from "../../api/statuses.js";

import CreateStoryModal from "./CreateStoryModal.jsx";
import CreateTaskModal from "./CreateTaskModal.jsx";

function WorkItems({ onCountsChange }) {
    const [projects, setProjects] = useState([]);
    const [ticketStatuses, setTicketStatuses] = useState([]);
    const [priorities, setPriorities] = useState([]);
    const [employees, setEmployees] = useState([]);

    const [stories, setStories] = useState([]);
    const [tasks, setTasks] = useState([]);

    const [selectedProject, setSelectedProject] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [showStoryModal, setShowStoryModal] = useState(false);
    const [showTaskModal, setShowTaskModal] = useState(false);
    const [selectedParentStoryId, setSelectedParentStoryId] = useState("");

    // Load dropdown information
    useEffect(() => {
        const loadDropdownData = async () => {
            try {
                const [
                    projectsResponse,
                    statusesResponse,
                    prioritiesResponse,
                    employeesResponse,
                ] = await Promise.all([
                    getProjects(),
                    getStatuses(),
                    getPriorities(),
                    getEmployees(),
                ]);

                const projectList = projectsResponse?.data || [];

                setProjects(projectList);
                setTicketStatuses(statusesResponse?.data || []);
                setPriorities(prioritiesResponse?.data || []);
                setEmployees(employeesResponse?.data || []);

                if (projectList.length > 0) {
                    setSelectedProject(projectList[0].project_id);
                }
            } catch (err) {
                console.error("Error loading dropdown data:", err);
                setError("Unable to load project information.");
            }
        };

        loadDropdownData();
    }, []);

    // Load Stories and Tasks
    const loadWorkItems = useCallback(async () => {
        if (!selectedProject) {
            setStories([]);
            setTasks([]);
            return;
        }

        try {
            setLoading(true);
            setError("");

            const response = await getWorkItems(selectedProject);
            const items = response?.data || [];

            setStories(
                items.filter(
                    (item) => item.ticket_type?.toUpperCase() === "STORY"
                )
            );

            setTasks(
                items.filter(
                    (item) => item.ticket_type?.toUpperCase() === "TASK"
                )
            );
        } catch (err) {
            console.error("Error loading Stories and Tasks:", err);
            setError("Unable to load Stories and Tasks.");
        } finally {
            setLoading(false);
        }
    }, [selectedProject]);

    useEffect(() => {
        loadWorkItems();
    }, [loadWorkItems]);

    // Send counts to TicketsPage summary cards
    useEffect(() => {
        onCountsChange?.({
            stories: stories.length,
            tasks: tasks.length,
            employees: employees.length,
        });
    }, [stories.length, tasks.length, employees.length, onCountsChange]);

    // Get Tasks belonging to a Story
    const getChildTasks = (storyId) =>
        tasks.filter(
            (task) =>
                String(task.parent_ticket_id) === String(storyId)
        );

    // Get Tasks without a parent Story
    const independentTasks = tasks.filter(
        (task) => !task.parent_ticket_id
    );

    const handleAddChildTask = (storyId) => {
        setSelectedParentStoryId(storyId);
        setShowTaskModal(true);
    };

    const handleCreateTask = () => {
        setSelectedParentStoryId("");
        setShowTaskModal(true);
    };

    const handleCloseTaskModal = () => {
        setShowTaskModal(false);
        setSelectedParentStoryId("");
    };

    return (
        <div className="space-y-6">

            {/* Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h2 className="text-xl font-bold text-white">
                        Stories & Tasks
                    </h2>

                    <p className="mt-1 text-sm text-slate-400">
                        Manage your project stories and their child tasks.
                    </p>
                </div>

                <div className="flex flex-wrap gap-2">
                    <button
                        onClick={() => setShowStoryModal(true)}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500"
                    >
                        <span className="text-lg">+</span>
                        Create Story
                    </button>

                    <button
                        onClick={handleCreateTask}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#34445f] bg-[#111c31] px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-blue-500 hover:text-blue-300"
                    >
                        <span className="text-lg">+</span>
                        Create Task
                    </button>
                </div>
            </div>

            {/* Combined Summary + Project Filter */}
            <section className="flex flex-col justify-between gap-4 rounded-xl border border-[#263650] bg-[#101a2d] px-4 py-4 sm:flex-row sm:items-center sm:px-5">

                {/* Counts on the left */}
                <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                    <div className="flex items-center gap-2">
                        <span className="text-sm text-slate-400">
                            Stories
                        </span>
                        <span className="text-sm font-bold text-purple-300">
                            {stories.length}
                        </span>
                    </div>

                    <div className="hidden h-5 w-px bg-[#34445f] sm:block" />

                    <div className="flex items-center gap-2">
                        <span className="text-sm text-slate-400">
                            Tasks
                        </span>
                        <span className="text-sm font-bold text-blue-300">
                            {tasks.length}
                        </span>
                    </div>

                    <div className="hidden h-5 w-px bg-[#34445f] sm:block" />

                    <div className="flex items-center gap-2">
                        <span className="text-sm text-slate-400">
                            Employees
                        </span>
                        <span className="text-sm font-bold text-emerald-300">
                            {employees.length}
                        </span>
                    </div>
                </div>

                {/* Project filter on the right */}
                <div className="flex w-full flex-col gap-1.5 sm:w-auto sm:min-w-[230px]">
                    <label className="text-xs font-semibold text-slate-400">
                        Select Project
                    </label>

                    <select
                        value={selectedProject}
                        onChange={(e) => setSelectedProject(e.target.value)}
                        className="h-10 w-full rounded-xl border border-[#2a3b57] bg-[#111c31] px-3 text-sm text-slate-200 outline-none transition focus:border-blue-500"
                    >
                        <option value="">Select a project</option>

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
            </section>

            {/* Error */}
            {error && (
                <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 text-sm text-rose-300">
                    {error}
                </div>
            )}

            {/* Stories Section */}
            <section className="rounded-2xl border border-[#263650] bg-[#101a2d] p-4 sm:p-5">

                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h3 className="text-lg font-bold text-white">
                            Stories
                        </h3>

                        <p className="mt-1 text-xs text-slate-500">
                            Parent items containing related Tasks.
                        </p>
                    </div>

                    <span className="rounded-lg bg-purple-500/10 px-3 py-1.5 text-xs font-semibold text-purple-300">
                        {stories.length} Stories
                    </span>
                </div>

                {loading ? (
                    <div className="space-y-3">
                        {[1, 2].map((item) => (
                            <div
                                key={item}
                                className="h-32 animate-pulse rounded-xl bg-slate-700/20"
                            />
                        ))}
                    </div>
                ) : stories.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[#34445f] py-12 text-center">
                        <p className="text-sm font-semibold text-slate-300">
                            No Stories found
                        </p>

                        <p className="mt-2 text-xs text-slate-500">
                            Create a Story to start organizing your Tasks.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {stories.map((story) => {
                            const childTasks = getChildTasks(story.ticket_id);

                            return (
                                <article
                                    key={story.ticket_id}
                                    className="rounded-xl border border-[#34445f] bg-[#111c31] p-4 transition hover:border-blue-500/40 sm:p-5"
                                >
                                    {/* Story Header */}
                                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                                        <div className="min-w-0 flex-1">
                                            <div className="mb-2 flex flex-wrap items-center gap-2">
                                                <span className="rounded-md border border-purple-500/30 bg-purple-500/10 px-2.5 py-1 text-[10px] font-bold text-purple-300">
                                                    STORY
                                                </span>

                                                <span className="text-[11px] text-slate-500">
                                                    #{story.ticket_id}
                                                </span>
                                            </div>

                                            <h4 className="break-words text-base font-semibold text-white">
                                                {story.title}
                                            </h4>

                                            <p className="mt-2 text-sm leading-6 text-slate-400">
                                                {story.description || "No description added."}
                                            </p>
                                        </div>

                                        <div className="flex shrink-0 flex-wrap items-center gap-2">
                                            <span className="rounded-lg bg-[#0c1628] px-2.5 py-1.5 text-xs text-slate-300">
                                                {story.status?.name || story.status || "Open"}
                                            </span>

                                            <span className="rounded-lg bg-[#0c1628] px-2.5 py-1.5 text-xs text-slate-300">
                                                {story.priority?.name || story.priority || "Medium"}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Child Tasks */}
                                    <div className="mt-5 border-t border-[#263650] pt-4">
                                        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                                            <div className="flex items-center gap-2">
                                                <h5 className="text-sm font-semibold text-slate-200">
                                                    Child Tasks
                                                </h5>

                                                <span className="rounded-md bg-blue-500/10 px-2 py-0.5 text-[10px] font-semibold text-blue-300">
                                                    {childTasks.length}
                                                </span>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleAddChildTask(story.ticket_id)
                                                }
                                                className="inline-flex items-center gap-1.5 rounded-lg border border-blue-500/30 bg-blue-500/10 px-3 py-2 text-xs font-semibold text-blue-300 transition hover:border-blue-400 hover:bg-blue-500/20"
                                            >
                                                <span className="text-base leading-none">+</span>
                                                Add Child Task
                                            </button>
                                        </div>

                                        {childTasks.length === 0 ? (
                                            <div className="rounded-lg border border-dashed border-[#34445f] px-4 py-5 text-center">
                                                <p className="text-xs text-slate-500">
                                                    No child Tasks added yet.
                                                </p>

                                                <p className="mt-1 text-xs text-slate-600">
                                                    Use Add Child Task to create the first Task.
                                                </p>
                                            </div>
                                        ) : (
                                            <div className="space-y-2">
                                                {childTasks.map((task) => (
                                                    <div
                                                        key={task.ticket_id}
                                                        className="flex flex-col justify-between gap-3 rounded-lg border border-[#263650] bg-[#0c1628] p-3 sm:flex-row sm:items-center"
                                                    >
                                                        <div className="flex min-w-0 items-start gap-3">
                                                            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-blue-400" />

                                                            <div className="min-w-0">
                                                                <div className="mb-1 flex flex-wrap items-center gap-2">
                                                                    <span className="text-[10px] text-slate-500">
                                                                        #{task.ticket_id}
                                                                    </span>

                                                                    <span className="rounded bg-blue-500/10 px-2 py-0.5 text-[9px] font-bold text-blue-300">
                                                                        TASK
                                                                    </span>
                                                                </div>

                                                                <p className="break-words text-sm font-medium text-slate-200">
                                                                    {task.title}
                                                                </p>

                                                                <p className="mt-1 text-xs text-slate-500">
                                                                    {task.assigned_to_name ||
                                                                        task.assignee?.name ||
                                                                        task.assignee_name ||
                                                                        "Unassigned"}
                                                                </p>
                                                            </div>
                                                        </div>

                                                        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                                                            <span className="rounded-md bg-[#182740] px-2.5 py-1 text-[10px] text-slate-400">
                                                                {task.status?.name || task.status || "Open"}
                                                            </span>

                                                            <span className="rounded-md bg-[#182740] px-2.5 py-1 text-[10px] text-slate-400">
                                                                {task.priority?.name || task.priority || "Medium"}
                                                            </span>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </section>

            {/* Independent Tasks */}
            <section className="rounded-2xl border border-[#263650] bg-[#101a2d] p-4 sm:p-5">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h3 className="text-lg font-bold text-white">
                            Independent Tasks
                        </h3>

                        <p className="mt-1 text-xs text-slate-500">
                            Tasks that are not linked to any Story.
                        </p>
                    </div>

                    <span className="rounded-lg bg-blue-500/10 px-3 py-1.5 text-xs font-semibold text-blue-300">
                        {independentTasks.length} Tasks
                    </span>
                </div>

                {loading ? (
                    <div className="h-24 animate-pulse rounded-xl bg-slate-700/20" />
                ) : independentTasks.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[#34445f] py-10 text-center">
                        <p className="text-sm text-slate-400">
                            No independent Tasks found.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                        {independentTasks.map((task) => (
                            <div
                                key={task.ticket_id}
                                className="rounded-xl border border-[#263650] bg-[#111c31] p-4"
                            >
                                <div className="mb-2 flex items-center gap-2">
                                    <span className="rounded-md bg-blue-500/10 px-2 py-1 text-[10px] font-bold text-blue-300">
                                        TASK
                                    </span>

                                    <span className="text-[10px] text-slate-500">
                                        #{task.ticket_id}
                                    </span>
                                </div>

                                <h4 className="break-words text-sm font-semibold text-white">
                                    {task.title}
                                </h4>

                                <p className="mt-2 text-xs text-slate-400">
                                    {task.description || "No description added."}
                                </p>

                                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#263650] pt-3">
                                    <span className="text-xs text-slate-500">
                                        {task.assigned_to_name ||
                                            task.assignee?.name ||
                                            task.assignee_name ||
                                            "Unassigned"}
                                    </span>

                                    <span className="rounded-md bg-[#0c1628] px-2.5 py-1 text-[10px] text-slate-400">
                                        {task.status?.name || task.status || "Open"}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* Create Story Modal */}
            {showStoryModal && (
                <CreateStoryModal
                    projects={projects}
                    statuses={ticketStatuses}
                    priorities={priorities}
                    onClose={() => setShowStoryModal(false)}
                    onCreated={loadWorkItems}
                />
            )}

            {/* Create Task Modal */}
            {showTaskModal && (
                <CreateTaskModal
                    projects={projects}
                    stories={stories}
                    statuses={ticketStatuses}
                    priorities={priorities}
                    employees={employees}
                    selectedProject={selectedProject}
                    initialParentStoryId={selectedParentStoryId}
                    onClose={handleCloseTaskModal}
                    onCreated={loadWorkItems}
                />
            )}
        </div>
    );
}

export default WorkItems;
