import axiosInstance from "./axiosInstance";

export const getEventMedia = (eventId) => axiosInstance.get(`/events/${eventId}/media`);
export const uploadMedia = (formData) => axiosInstance.post("/media/upload", formData, { headers: { "Content-Type": "multipart/form-data" } });
export const getMediaById = (mediaId) => axiosInstance.get(`/media/${mediaId}`);
export const deleteMedia = (mediaId) => axiosInstance.delete(`/media/${mediaId}`);
export const downloadMedia = (mediaId) => axiosInstance.get(`/media/${mediaId}/download`);
export const toggleLike = (mediaId) => axiosInstance.post(`/media/${mediaId}/like`);
export const addComment = (mediaId, data) => axiosInstance.post(`/media/${mediaId}/comment`, data);
export const getComments = (mediaId) => axiosInstance.get(`/media/${mediaId}/comments`);
export const deleteComment = (commentId) => axiosInstance.delete(`/comments/${commentId}`);
export const toggleFavourite = (mediaId) => axiosInstance.post(`/media/${mediaId}/favourite`);
