
import axios from "axios";

const API_URL = "https://threads.f8team.dev/api";

export const getPostsFeed = async ({
  type = "for_you",
  page = 1,
  per_page = 10,
  signal,
}) => {
  const token = localStorage.getItem("token");

  const response = await axios.get(`${API_URL}/posts/feed`, {
    params: {
      type,
      page,
      per_page,
    },
    headers: {
      Accept: "application/json",
      ...(token
        ? { Authorization: `Bearer ${token}` }
        : {}),
    },
    signal,
  });

  return response.data;
};
