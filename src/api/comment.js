
import axiosInstance from "./axiosInstance";

// GET: Fetch comments
export const getTicketComments = async (ticketId) => {
    const response = await axiosInstance.get(
        `/api/tickets/${ticketId}/comments`
    );
    return response.data;
};

// POST: Add comment
export const addTicketComment = async (ticketId, content) => {
    if (!ticketId) {
        throw new Error("Ticket ID is required to add a comment.");
    }

    const trimmedContent = String(content ?? "").trim();
    if (!trimmedContent) {
        throw new Error("Comment text cannot be empty.");
    }



    const response = await axiosInstance.post(
        `/api/tickets/${encodeURIComponent(ticketId)}/comments`,
        { content: trimmedContent }
    );
    return response.data;
};

// PUT: Update comment
export const updateTicketComment = async (
    ticketId,
    commentId,
    content
) => {
    const response = await axiosInstance.put(
        `/api/tickets/${ticketId}/comments/${commentId}`,
        { content }
    );
    return response.data;
};

// DELETE: Delete comment
export const deleteTicketComment = async (ticketId, commentId) => {
    const response = await axiosInstance.delete(
        `/api/tickets/${ticketId}/comments/${commentId}`
    );
    return response.data;
};
