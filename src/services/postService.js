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
export const replyToPost = async (postId, content, media = []) => {
  const token =
    localStorage.getItem("access_token") || localStorage.getItem("token");

  if (!token) {
    throw new Error("Bạn cần đăng nhập để trả lời.");
  }

  const text = content.trim();
  const files = Array.from(media || []);

  if (!text) {
    throw new Error("Vui lòng nhập nội dung trả lời.");
  }

  const formData = new FormData();

  formData.append("content", text);

  files.forEach((file) => {
    formData.append("media[]", file);
  });

  const response = await axios.post(
    `${API_URL}/posts/${postId}/reply`,
    formData,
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
export const createPost = async (content, media = []) => {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Bạn cần đăng nhập để đăng bài.");
  }

  const text = content.trim();
  const files = Array.from(media || []);

  if (!text) {
    throw new Error("Vui lòng nhập nội dung bài viết.");
  }

  const formData = new FormData();

  formData.append("content", text);

  files.forEach((file) => {
    formData.append("media[]", file);
  });

  const response = await axios.post(`${API_URL}/posts`, formData, {
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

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
export const updatePost = async (postId, content, mediaFile = null) => {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Bạn cần đăng nhập.");
  }

  const text = content.trim();

  if (!text) {
    throw new Error("Vui lòng nhập nội dung bài viết.");
  }

  // Giữ cách cập nhật văn bản cũ khi không chọn media
  if (!mediaFile) {
    const response = await axios.put(
      `${API_URL}/posts/${postId}`,
      { content: text },
      {
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      },
    );

    return response.data;
  }

  // Thử nghiệm cập nhật bài viết kèm file media
  const formData = new FormData();

  formData.append("_method", "PUT");
  formData.append("content", text);
  formData.append("media[]", mediaFile);

  const response = await axios.post(`${API_URL}/posts/${postId}`, formData, {
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};
