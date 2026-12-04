
// import axiosInstance from "./axiosInstance";

// // Create a Story or Task
// export const createStoryOrTask = async (workItemData) => {
//   try {
//     const response = await axiosInstance.post(
//       "/api/tickets",
//       workItemData
//     );

//     return response.data;
//   } catch (error) {
//     console.error(
//       "Create Story/Task API error:",
//       error.response?.data || error.message
//     );

//     throw error;
//   }
// };


import axiosInstance from "./axiosInstance";

// Create a Story or Task
export const createStoryOrTask = async (workItemData) => {
    try {
        const response = await axiosInstance.post(
            "/api/tickets",
            workItemData
        );

        return response.data;
    } catch (error) {
        console.error(
            "Create Story/Task API error:",
            error.response?.data || error.message
        );

        throw error;
    }
};

// Get all Projects
export const getProjects = async () => {
    try {
        const response = await axiosInstance.get("/api/projects");

        return response.data;
    } catch (error) {
        console.error(
            "Get Projects API error:",
            error.response?.data || error.message
        );

        throw error;
    }
};
// Get all Project Statuses
export const getProjectStatuses = async () => {
    try {
        const response = await axiosInstance.get(
            "/api/projects/statuses"
        );

        return response.data;
    } catch (error) {
        console.error(
            "Get Project Statuses API error:",
            error.response?.data || error.message
        );

        throw error;
    }
};
export const getPriorities = async () => {
    try {
        const response = await axiosInstance.get("/api/priorities");

        return response.data;
    } catch (error) {
        console.error(
            "Get Priorities API error:",
            error.response?.data || error.message
        );

        throw error;
    }
};

// Get Stories and Tasks by Project
export const getWorkItems = async (projectId) => {
    try {
        const response = await axiosInstance.get("/api/tickets", {
            params: {
                project_id: projectId,
            },
        });

        return response.data;
    } catch (error) {
        console.error(
            "Get Stories and Tasks API error:",
            error.response?.data || error.message
        );

        throw error;
    }
};

// Get all Employees
export const getEmployees = async () => {
    try {
        const response = await axiosInstance.get("/api/employees");

        return response.data;
    } catch (error) {
        console.error(
            "Get Employees API error:",
            error.response?.data || error.message
        );

        throw error;
    }
};

// Update a Story or Task
export const updateWorkItem = async (ticketId, workItemData) => {
    try {
        const response = await axiosInstance.put(
            `/api/tickets/${ticketId}`,
            workItemData
        );

        return response.data;
    } catch (error) {
        console.error(
            "Update Story/Task API error:",
            error.response?.data || error.message
        );

        throw error;
    }
};
