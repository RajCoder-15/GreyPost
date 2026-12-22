
export const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/+$/, "");

export const apiFetch = (endpoint, options = {}) => {
    return fetch(`${API_URL}${endpoint}`, {
        ...options,
        credentials: "include"
    });
};