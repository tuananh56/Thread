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

export const verifyEmail = async (token) => {
  const response = await axios.post(
    `${API_URL}/auth/verify-email`,
    { token },
    {
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    },
  );

  return response.data;
};
export const forgotPassword = async (email) => {
  const response = await axios.post(
    `${API_URL}/auth/forgot-password`,
    { email },
    {
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    },
  );

  return response.data;
};
// Kiểm tra token đặt lại mật khẩu
export const checkResetToken = async (token) => {
  const response = await axios.get(`${API_URL}/auth/reset-password/validate`, {
    params: { token },
    headers: {
      Accept: "application/json",
    },
  });

  return response.data;
};

// Đặt lại mật khẩu
export const resetPassword = async (data) => {
  const response = await axios.post(`${API_URL}/auth/reset-password`, data, {
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
  });

  return response.data;
};
export const getProfile = async () => {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Bạn cần đăng nhập.");
  }

  const response = await axios.get(`${API_URL}/auth/user`, {
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
}; // Upload ảnh đại diện
export const uploadAvatar = async (file) => {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Bạn cần đăng nhập.");
  }

  const formData = new FormData();
  formData.append("avatar", file);

  const response = await axios.post(`${API_URL}/upload/avatar`, formData, {
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};
// Cập nhật thông tin hồ sơ
export const updateProfile = async (data) => {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Bạn cần đăng nhập.");
  }

  const formData = new FormData();

  formData.append("_method", "PUT");

  Object.entries(data).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      formData.append(key, value);
    }
  });

  const response = await axios.post(
    `${API_URL}/auth/profile`,
    formData,
    {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};