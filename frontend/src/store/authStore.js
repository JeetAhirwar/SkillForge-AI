import { create } from "zustand";
import { api } from "../api/client";

const savedUser = localStorage.getItem("skillforge_user");

export const useAuthStore = create((set) => ({
  user: savedUser ? JSON.parse(savedUser) : null,
  token: localStorage.getItem("skillforge_token"),
  loading: false,
  login: async (email, password) => {
    set({ loading: true });
    try {
      const { data } = await api.post("/auth/login", { email, password });
      localStorage.setItem("skillforge_token", data.token);
      localStorage.setItem("skillforge_user", JSON.stringify(data.user));
      set({ user: data.user, token: data.token, loading: false });
      return data.user;
    } catch (error) {
      set({ loading: false });
      throw error;
    }
  },
  register: async (payload) => {
    set({ loading: true });
    try {
      const { data } = await api.post("/auth/register", payload);
      localStorage.setItem("skillforge_token", data.token);
      localStorage.setItem("skillforge_user", JSON.stringify(data.user));
      set({ user: data.user, token: data.token, loading: false });
      return data.user;
    } catch (error) {
      set({ loading: false });
      throw error;
    }
  },
  logout: () => {
    localStorage.removeItem("skillforge_token");
    localStorage.removeItem("skillforge_user");
    set({ user: null, token: null });
  }
}));
