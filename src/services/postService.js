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
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    signal,
  });

  return response.data;
};

export const toggleLikePost = async (postId) => {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Bạn cần đăng nhập để thích bài viết.");
  }

  const response = await axios.post(
    `${API_URL}/posts/${postId}/like`,
    {},
    {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return response.data;
};
export const toggleRepostPost = async (postId) => {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Bạn cần đăng nhập để repost bài viết.");
  }

  const response = await axios.post(
    `${API_URL}/posts/${postId}/repost`,
    {},
    {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return response.data;
};
export const muteUser = async (userId) => {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Bạn cần đăng nhập để mute người dùng.");
  }

  const response = await axios.post(
    `${API_URL}/users/${userId}/mute`,
    {},
    {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return response.data;
};
export const replyToPost = async (postId, content) => {
  const token =
    localStorage.getItem("access_token") || localStorage.getItem("token");

  if (!token) {
    throw new Error("Bạn cần đăng nhập lại để bình luận.");
  }

  const response = await axios.post(
    `${API_URL}/posts/${postId}/reply`,
    { content },
    {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return response.data;
};
export const toggleSavePost = async (postId) => {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Bạn cần đăng nhập để lưu bài viết.");
  }

  const response = await axios.post(
    `${API_URL}/posts/${postId}/save`,
    {},
    {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return response.data;
};
export const getPostReplies = async ({ postId, page = 1, per_page = 10 }) => {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Bạn cần đăng nhập để xem bình luận.");
  }

  const response = await axios.get(`${API_URL}/posts/${postId}/replies`, {
    params: {
      page,
      per_page,
    },
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};
export const createPost = async (content) => {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Bạn cần đăng nhập để đăng bài.");
  }

  if (!content.trim()) {
    throw new Error("Nội dung bài viết không được để trống.");
  }

  const response = await axios.post(
    `${API_URL}/posts`,
    {
      content: content.trim(),
    },
    {
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return response.data;
};

export const getPostById = async (postId, { signal } = {}) => {
  const token = localStorage.getItem("token");

  const response = await axios.get(`${API_URL}/posts/${postId}`, {
    signal,
    headers: {
      Accept: "application/json",
      ...(token && {
        Authorization: `Bearer ${token}`,
      }),
    },
  });

  return response.data;
};

export const uploadMedia = async (files) => {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Bạn cần đăng nhập để tải media.");
  }

  const fileList = Array.from(files || []);

  if (fileList.length === 0) {
    throw new Error("Vui lòng chọn ít nhất một file.");
  }

  const formData = new FormData();

  fileList.forEach((file) => {
    formData.append("media[]", file);
  });

  try {
    const response = await axios.post(`${API_URL}/upload/media`, formData, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    console.log("UPLOAD SUCCESS:", response.data);

    return response.data;
  } catch (error) {
    console.error("UPLOAD STATUS:", error.response?.status);
    console.error(
      "UPLOAD RESPONSE:",
      JSON.stringify(error.response?.data, null, 2),
    );
    console.error("UPLOAD MESSAGE:", error.message);

    throw error;
  }
};
