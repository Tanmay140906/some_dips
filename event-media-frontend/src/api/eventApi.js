import axiosInstance from "./axiosInstance";

export const getEvents = (params) => axiosInstance.get("/events", { params });
export const getEventById = (eventId) => axiosInstance.get(`/events/${eventId}`);
export const createEvent = (formData) => axiosInstance.post("/events", formData, { headers: { "Content-Type": "multipart/form-data" } });
export const updateEvent = (eventId, formData) => axiosInstance.put(`/events/${eventId}`, formData, { headers: { "Content-Type": "multipart/form-data" } });
export const deleteEvent = (eventId) => axiosInstance.delete(`/events/${eventId}`);
