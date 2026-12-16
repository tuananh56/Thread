import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import AuthLayout from "../../components/Auth/AuthLayout";
import { loginUser } from "../../services/authService";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const isVerified = location.state?.verified || false;
  const message = location.state?.message || "";

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));

    setApiError("");
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = "Vui lòng nhập email.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Email không hợp lệ.";
    }

    if (!formData.password) {
      newErrors.password = "Vui lòng nhập mật khẩu.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);
    setApiError("");

    try {
      const result = await loginUser({
        login: formData.email.trim(),
        password: formData.password,
      });

      if (!result?.success) {
        setApiError(result?.message || "Đăng nhập thất bại.");
        return;
      }

      // Hỗ trợ một số cấu trúc response thường gặp.
      const token =
        result.token ||
        result.access_token ||
        result.data?.token ||
        result.data?.access_token;

      const user = result.user || result.data?.user;

      if (!token) {
        setApiError("Không nhận được token đăng nhập từ máy chủ.");
        return;
      }

      localStorage.setItem("token", token);

      if (user) {
        localStorage.setItem("user", JSON.stringify(user));
      }

      navigate("/home", { replace: true });
    } catch (error) {
      const responseData = error.response?.data;

      console.error("LOGIN ERROR:", responseData || error);

      const serverErrors = responseData?.errors;
      const firstError = serverErrors
        ? Object.values(serverErrors).flat()[0]
        : null;

      setApiError(
        firstError ||
          responseData?.message ||
          "Email hoặc mật khẩu không chính xác.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="bg-white shadow-sm p-7 border border-gray-200 rounded-2xl">
        <h1 className="mb-2 font-bold text-2xl text-center">Đăng nhập</h1>
        {isVerified && (
          <p className="mb-5 text-green-600 text-sm text-center">
            Đã xác minh tài khoản thành công. Vui lòng đăng nhập.
          </p>
        )}

        {message && (
          <p className="mb-5 text-green-600 text-sm text-center">{message}</p>
        )}
        <p className="mb-7 text-gray-500 text-sm text-center">
          Chào mừng bạn quay trở lại Threads.
        </p>

        {apiError && (
          <div className="bg-red-50 mb-4 p-3 rounded-lg text-red-600 text-sm">
            {apiError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block mb-1 font-medium text-sm">Email</label>

            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Nhập email của bạn"
              className={`w-full rounded-lg border px-4 py-3 text-sm outline-none transition focus:border-black ${
                errors.email ? "border-red-500" : "border-gray-300"
              }`}
            />

            {errors.email && (
              <p className="mt-1 text-red-500 text-xs">{errors.email}</p>
            )}
          </div>

          <div>
            <label className="block mb-1 font-medium text-sm">Mật khẩu</label>

            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Nhập mật khẩu"
              className={`w-full rounded-lg border px-4 py-3 text-sm outline-none transition focus:border-black ${
                errors.password ? "border-red-500" : "border-gray-300"
              }`}
            />

            {errors.password && (
              <p className="mt-1 text-red-500 text-xs">{errors.password}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="bg-black hover:bg-gray-800 disabled:opacity-60 py-3 rounded-full w-full font-semibold text-white transition disabled:cursor-not-allowed"
          >
            {loading ? "Đang đăng nhập..." : "Đăng nhập"}
          </button>
        </form>

        <div className="mt-6 text-gray-500 text-sm text-center">
          Chưa có tài khoản?{" "}
          <Link
            to="/register"
            className="font-semibold text-black hover:underline"
          >
            Đăng ký
          </Link>
        </div>
        <div className="text-right">
          <Link
            to="/forgot-password"
            className="font-semibold text-gray-600 hover:text-black text-sm hover:underline underline-offset-4"
          >
            Quên mật khẩu?
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
};

export default Login;
