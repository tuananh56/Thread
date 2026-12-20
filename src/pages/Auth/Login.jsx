import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { AtSign, LockKeyhole, LoaderCircle, ArrowRight } from "lucide-react";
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
      <div className="bg-white mx-auto px-6 sm:px-9 py-8 w-full max-w-[400px]">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <svg
            viewBox="0 0 24 24"
            className="w-12 h-12 text-black"
            fill="currentColor"
            aria-label="Threads"
          >
            <path d="M12.186 0C5.8 0 1.1 4.7 1.1 11.2c0 6.6 4.4 11.7 10.8 11.7 5.7 0 9.5-3.6 9.5-8.7 0-4.7-3-7.5-7.6-7.5-2.8 0-4.9 1.4-5.8 3.8l2.5 1.1c.6-1.5 1.7-2.3 3.3-2.3 2.7 0 4.2 1.8 4.2 4.9 0 3.6-2.2 5.9-6.1 5.9-4.7 0-7.8-3.6-7.8-8.9 0-5.2 3.3-8.7 8.2-8.7 3.3 0 5.6 1.4 6.8 4.2l2.5-1.2C19.9 1.9 16.7 0 12.186 0Z" />
          </svg>
        </div>

        <h1 className="mb-2 font-bold text-black text-2xl text-center tracking-tight">
          Đăng nhập
        </h1>

        <p className="mb-7 text-gray-500 text-sm text-center">
          Đăng nhập để kết nối với mọi người trên Threads.
        </p>

        {/* Thông báo xác minh */}
        {isVerified && (
          <div className="bg-green-50 mb-5 px-4 py-3 rounded-xl text-green-700 text-sm text-center">
            Đã xác minh tài khoản thành công. Vui lòng đăng nhập.
          </div>
        )}

        {message && (
          <div className="bg-green-50 mb-5 px-4 py-3 rounded-xl text-green-700 text-sm text-center">
            {message}
          </div>
        )}

        {/* Lỗi API */}
        {apiError && (
          <div className="bg-red-50 mb-5 px-4 py-3 border border-red-100 rounded-xl text-red-600 text-sm">
            {apiError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="block mb-2 font-medium text-gray-800 text-sm"
            >
              Email
            </label>

            <div
              className={`flex items-center rounded-xl border bg-[#fafafa] px-4 transition focus-within:border-black focus-within:bg-white ${
                errors.email ? "border-red-500" : "border-gray-200"
              }`}
            >
              <AtSign size={18} className="text-gray-400 shrink-0" />

              <input
                id="email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Nhập email của bạn"
                autoComplete="email"
                className="bg-transparent px-3 py-3.5 outline-none w-full text-black placeholder:text-gray-400 text-sm"
              />
            </div>

            {errors.email && (
              <p className="mt-1.5 text-red-500 text-xs">{errors.email}</p>
            )}
          </div>

          {/* Password */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label
                htmlFor="password"
                className="block font-medium text-gray-800 text-sm"
              >
                Mật khẩu
              </label>

              <Link
                to="/forgot-password"
                className="font-medium text-gray-500 hover:text-black text-xs hover:underline transition"
              >
                Quên mật khẩu?
              </Link>
            </div>

            <div
              className={`flex items-center rounded-xl border bg-[#fafafa] px-4 transition focus-within:border-black focus-within:bg-white ${
                errors.password ? "border-red-500" : "border-gray-200"
              }`}
            >
              <LockKeyhole size={18} className="text-gray-400 shrink-0" />

              <input
                id="password"
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Nhập mật khẩu"
                autoComplete="current-password"
                className="bg-transparent px-3 py-3.5 outline-none w-full text-black placeholder:text-gray-400 text-sm"
              />
            </div>

            {errors.password && (
              <p className="mt-1.5 text-red-500 text-xs">{errors.password}</p>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="flex justify-center items-center gap-2 bg-black hover:bg-[#262626] disabled:opacity-60 mt-2 py-3.5 rounded-full w-full font-semibold text-white text-sm transition disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <LoaderCircle size={17} className="animate-spin" />
                Đang đăng nhập...
              </>
            ) : (
              <>
                Đăng nhập
                <ArrowRight size={17} />
              </>
            )}
          </button>
        </form>

        {/* Register */}
        <div className="mt-7 pt-6 border-gray-100 border-t text-center">
          <p className="text-gray-500 text-sm">
            Chưa có tài khoản?{" "}
            <Link
              to="/register"
              className="font-semibold text-black hover:underline"
            >
              Đăng ký
            </Link>
          </p>
        </div>

        <p className="mt-8 text-gray-400 text-xs text-center leading-relaxed">
          Bằng việc đăng nhập, bạn đồng ý với Điều khoản và Chính sách quyền
          riêng tư của chúng tôi.
        </p>
      </div>
    </AuthLayout>
  );
};

export default Login;
