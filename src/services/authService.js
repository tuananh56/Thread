import axios from "axios";

const API_URL = "https://threads.f8team.dev/api";

export const registerUser = async (data) => {
  const response = await axios.post(`${API_URL}/auth/register`, data, {
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
  });

  return response.data;
};
export const loginUser = async (data) => {
  const response = await axios.post(`${API_URL}/auth/login`, data, {
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
  });

  return response.data;
};

