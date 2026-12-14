
import axios from "axios";

const API_URL = "https://threads.f8team.dev/api";

export const searchThreads = async ({
  q,
  page = 1,
  per_page_topics = 10,
  per_page_users = 10,
  signal,
}) => {
  const token = localStorage.getItem("token");

  const response = await axios.get(`${API_URL}/search`, {
    params: {
      q,
      page,
      per_page_topics,
      per_page_users,
    },
    headers: {
      Accept: "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    signal,
  });

  return response.data;
};
