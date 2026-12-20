
import api from "./api";

export const saveSession = (data) => {
  if (!data?.token) {
    throw new Error("Login response does not contain an authentication token");
  }

  localStorage.setItem("token", data.token);
};

export const logoutUser = () => {
  localStorage.removeItem("token");
};

export const loginUser = async (credentials) => {
  const response = await api.post("/user/login", credentials);
  return response.data;
};

export const registerUser = async (userData) => {
  const response = await api.post("/user/signup", userData);
  return response.data;
};

export const getCurrentUser = async () => {
  const response = await api.get("/users/me");
  return response.data;
};

