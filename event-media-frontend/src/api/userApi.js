import axiosInstance from "./axiosInstance";

export const getProfile = () => axiosInstance.get("/users/me");
export const getFavourites = () => axiosInstance.get("/users/me/favourites");
