
// import { useState } from "react";
// import { createStoryOrTask } from "../../api/workItem";

// const CreateStoryModal = ({
//     projects,
//     statuses,
//     priorities,
//     onClose,
//     onCreated,
// }) => {
//     const [form, setForm] = useState({
//         project_id: "",
//         title: "",
//         description: "",
//         status_id: "",
//         priority_id: "",
//     });

//     const [saving, setSaving] = useState(false);
//     const [error, setError] = useState("");

//     const handleChange = (e) => {
//         setForm({
//             ...form,
//             [e.target.name]: e.target.value,
//         });
//     };

//     const handleSubmit = async (e) => {
//         e.preventDefault();
//         setSaving(true);
//         setError("");

//         try {
//             await createStoryOrTask({
//                 ...form,
//                 ticket_type: "STORY",
//             });

//             onCreated?.();
//             onClose();
//         } catch (err) {
//             setError(
//                 err.response?.data?.message ||
//                 "Unable to create Story. Please try again."
//             );
//         } finally {
//             setSaving(false);
//         }
//     };

//     return (
//         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
//             <div className="w-full max-w-lg rounded-2xl border border-[#263650] bg-[#111c31] p-6">
//                 <div className="mb-5 flex items-center justify-between">
//                     <h2 className="text-xl font-semibold text-white">
//                         Create Story
//                     </h2>

//                     <button
//                         type="button"
//                         onClick={onClose}
//                         className="text-xl text-slate-400 hover:text-white"
//                     >
//                         ×
//                     </button>
//                 </div>

//                 <form onSubmit={handleSubmit} className="space-y-4">
//                     <div>
//                         <label className="mb-1 block text-sm text-slate-300">
//                             Story Title *
//                         </label>
//                         <input
//                             name="title"
//                             value={form.title}
//                             onChange={handleChange}
//                             required
//                             placeholder="e.g. Develop Employee Management"
//                             className="w-full rounded-lg border border-[#263650] bg-[#0c1628] p-3 text-sm text-white outline-none focus:border-blue-500"
//                         />
//                     </div>

//                     <div>
//                         <label className="mb-1 block text-sm text-slate-300">
//                             Description
//                         </label>
//                         <textarea
//                             name="description"
//                             value={form.description}
//                             onChange={handleChange}
//                             rows={3}
//                             placeholder="Describe this story..."
//                             className="w-full rounded-lg border border-[#263650] bg-[#0c1628] p-3 text-sm text-white outline-none focus:border-blue-500"
//                         />
//                     </div>

//                     <div>
//                         <label className="mb-1 block text-sm text-slate-300">
//                             Project *
//                         </label>
//                         <select
//                             name="project_id"
//                             value={form.project_id}
//                             onChange={handleChange}
//                             required
//                             className="w-full rounded-lg border border-[#263650] bg-[#0c1628] p-3 text-sm text-white"
//                         >
//                             <option value="">Select Project</option>
//                             {projects.map((project) => (
//                                 <option key={project.project_id} value={project.project_id}>
//                                     {project.name}
//                                 </option>
//                             ))}
//                         </select>
//                     </div>

//                     <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
//                         <div>
//                             <label className="mb-1 block text-sm text-slate-300">
//                                 Status *
//                             </label>
//                             <select
//                                 name="status_id"
//                                 value={form.status_id}
//                                 onChange={handleChange}
//                                 required
//                                 className="w-full rounded-lg border border-[#263650] bg-[#0c1628] p-3 text-sm text-white"
//                             >
//                                 <option value="">Select Status</option>
//                                 {statuses.map((status) => (
//                                     <option key={status.status_id} value={status.status_id}>
//                                         {status.name}
//                                     </option>
//                                 ))}
//                             </select>
//                         </div>

//                         <div>
//                             <label className="mb-1 block text-sm text-slate-300">
//                                 Priority *
//                             </label>
//                             <select
//                                 name="priority_id"
//                                 value={form.priority_id}
//                                 onChange={handleChange}
//                                 required
//                                 className="w-full rounded-lg border border-[#263650] bg-[#0c1628] p-3 text-sm text-white"
//                             >
//                                 <option value="">Select Priority</option>
//                                 {priorities.map((priority) => (
//                                     <option key={priority.priority_id} value={priority.priority_id}>
//                                         {priority.name}
//                                     </option>
//                                 ))}
//                             </select>
//                         </div>
//                     </div>

//                     {error && (
//                         <p className="text-sm text-red-400">{error}</p>
//                     )}

//                     <div className="flex justify-end gap-3 pt-3">
//                         <button
//                             type="button"
//                             onClick={onClose}
//                             className="rounded-lg border border-[#34445f] px-4 py-2 text-sm text-slate-300"
//                         >
//                             Cancel
//                         </button>

//                         <button
//                             type="submit"
//                             disabled={saving}
//                             className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-500 disabled:opacity-50"
//                         >
//                             {saving ? "Creating..." : "Create Story"}
//                         </button>
//                     </div>
//                 </form>
//             </div>
//         </div>
//     );
// };

// export default CreateStoryModal;


import { useState } from "react";
import { createStoryOrTask } from "../../api/workItem.js";

const CreateStoryModal = ({
    projects,
    statuses,
    priorities,
    selectedProject = "",
    onClose,
    onCreated,
}) => {
    const [form, setForm] = useState({
        project_id: selectedProject || "",
        title: "",
        description: "",
        status_id: "",
        priority_id: "",
    });

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError("");

        try {
            const response = await createStoryOrTask({
                ...form,
                ticket_type: "STORY",
            });

            // Support common API response structures.
            const createdStory =
                response?.data?.data ||
                response?.data ||
                response;

            onCreated?.(createdStory);
            onClose();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to create Story. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
            <div className="w-full max-w-lg rounded-2xl border border-[#263650] bg-[#111c31] p-6">
                <div className="mb-5 flex items-center justify-between">
                    <h2 className="text-xl font-semibold text-white">
                        Create Story
                    </h2>

                    <button
                        type="button"
                        onClick={onClose}
                        className="text-xl text-slate-400 hover:text-white"
                    >
                        ×
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="mb-1 block text-sm text-slate-300">
                            Story Title *
                        </label>
                        <input
                            name="title"
                            value={form.title}
                            onChange={handleChange}
                            required
                            placeholder="e.g. Develop Employee Management"
                            className="w-full rounded-lg border border-[#263650] bg-[#0c1628] p-3 text-sm text-white outline-none focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-sm text-slate-300">
                            Description
                        </label>
                        <textarea
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            rows={3}
                            placeholder="Describe this story..."
                            className="w-full rounded-lg border border-[#263650] bg-[#0c1628] p-3 text-sm text-white outline-none focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-sm text-slate-300">
                            Project *
                        </label>
                        <select
                            name="project_id"
                            value={form.project_id}
                            onChange={handleChange}
                            required
                            className="w-full rounded-lg border border-[#263650] bg-[#0c1628] p-3 text-sm text-white"
                        >
                            <option value="">Select Project</option>
                            {projects.map((project) => (
                                <option
                                    key={project.project_id}
                                    value={project.project_id}
                                >
                                    {project.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label className="mb-1 block text-sm text-slate-300">
                                Status *
                            </label>
                            <select
                                name="status_id"
                                value={form.status_id}
                                onChange={handleChange}
                                required
                                className="w-full rounded-lg border border-[#263650] bg-[#0c1628] p-3 text-sm text-white"
                            >
                                <option value="">Select Status</option>
                                {statuses.map((status) => (
                                    <option
                                        key={status.status_id}
                                        value={status.status_id}
                                    >
                                        {status.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="mb-1 block text-sm text-slate-300">
                                Priority *
                            </label>
                            <select
                                name="priority_id"
                                value={form.priority_id}
                                onChange={handleChange}
                                required
                                className="w-full rounded-lg border border-[#263650] bg-[#0c1628] p-3 text-sm text-white"
                            >
                                <option value="">Select Priority</option>
                                {priorities.map((priority) => (
                                    <option
                                        key={priority.priority_id}
                                        value={priority.priority_id}
                                    >
                                        {priority.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {error && (
                        <p className="text-sm text-red-400">{error}</p>
                    )}

                    <div className="flex justify-end gap-3 pt-3">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={saving}
                            className="rounded-lg border border-[#34445f] px-4 py-2 text-sm text-slate-300"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={saving}
                            className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-500 disabled:opacity-50"
                        >
                            {saving ? "Creating..." : "Create Story"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateStoryModal;
