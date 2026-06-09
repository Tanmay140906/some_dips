import axiosInstance from "./axiosInstance";

export const getDashboardStats = () => axiosInstance.get("/dashboard/stats");
export const getMyEvents = () => axiosInstance.get("/dashboard/my-events");
