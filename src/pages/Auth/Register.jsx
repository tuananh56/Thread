import { Link } from "react-router-dom";
import { useState } from "react";
import {
  AtSign,
  UserRound,
  LockKeyhole,
  LoaderCircle,
  CheckCircle2,
} from "lucide-react";
import AuthLayout from "../../components/Auth/AuthLayout";
import { registerUser } from "../../services/authService";

const Register = () => {
  const [formData, setFormData] = useState({
    displayName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [success, setSuccess] = useState(false);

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

    if (!formData.displayName.trim()) {
      newErrors.displayName = "Vui lòng nhập tên hiển thị.";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Vui lòng nhập email.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Email không hợp lệ.";
    }

    if (formData.password.length < 8) {
      newErrors.password = "Mật khẩu phải có ít nhất 8 ký tự.";
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Vui lòng xác nhận mật khẩu.";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Mật khẩu xác nhận không khớp.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);
    setApiError("");
    setSuccess(false);

    try {
      const result = await registerUser({
        name: formData.displayName.trim(),
        username: formData.displayName.trim(),
        email: formData.email.trim(),
        password: formData.password,
        password_confirmation: formData.confirmPassword,
      });

      if (result.success) {
        setSuccess(true);
      } else {
        setApiError(result.message || "Đăng ký thất bại.");
      }
    } catch (error) {
      const responseData = error.response?.data;

      console.error("REGISTER ERROR:", responseData || error);

      const serverErrors = responseData?.errors;
      const firstError = serverErrors
        ? Object.values(serverErrors).flat()[0]
        : null;

      setApiError(
        firstError ||
          responseData?.message ||
          "Có lỗi xảy ra khi đăng ký. Vui lòng thử lại.",
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (field) =>
    `w-full bg-transparent px-3 py-3.5 text-sm text-black outline-none placeholder:text-gray-400 ${
      errors[field] ? "border-red-500" : ""
    }`;

  const wrapperClass = (field) =>
    `flex items-center rounded-xl border bg-[#fafafa] px-4 transition focus-within:border-black focus-within:bg-white ${
      errors[field] ? "border-red-500" : "border-gray-200"
    }`;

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

        <h1 className="font-bold text-black text-2xl text-center tracking-tight">
          Tạo tài khoản
        </h1>

        <p className="mt-2 mb-7 text-gray-500 text-sm text-center leading-relaxed">
          Tham gia Threads để kết nối và chia sẻ những điều bạn quan tâm.
        </p>

        {/* Success */}
        {success && (
          <div
            role="status"
            aria-live="polite"
            className="flex gap-3 bg-green-50 mb-5 p-4 border border-green-100 rounded-xl"
          >
            <CheckCircle2
              size={21}
              className="mt-0.5 text-green-600 shrink-0"
            />

            <div>
              <p className="font-semibold text-green-800 text-sm">
                Đăng ký thành công!
              </p>
              <p className="mt-1 text-green-700 text-sm leading-relaxed">
                Chúng tôi đã gửi liên kết xác thực tới email của bạn. Vui lòng
                kiểm tra hộp thư để xác minh tài khoản.
              </p>
            </div>
          </div>
        )}

        {/* API Error */}
        {apiError && (
          <div
            role="alert"
            className="bg-red-50 mb-5 px-4 py-3 border border-red-100 rounded-xl text-red-600 text-sm"
          >
            {apiError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Display name */}
          <div>
            <label
              htmlFor="displayName"
              className="block mb-2 font-medium text-gray-800 text-sm"
            >
              Tên hiển thị
            </label>

            <div className={wrapperClass("displayName")}>
              <UserRound size={18} className="text-gray-400 shrink-0" />
              <input
                id="displayName"
                type="text"
                name="displayName"
                value={formData.displayName}
                onChange={handleChange}
                placeholder="Nhập tên của bạn"
                autoComplete="name"
                className={inputClass("displayName")}
              />
            </div>

            {errors.displayName && (
              <p className="mt-1.5 text-red-500 text-xs">
                {errors.displayName}
              </p>
            )}
          </div>

          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="block mb-2 font-medium text-gray-800 text-sm"
            >
              Email
            </label>

            <div className={wrapperClass("email")}>
              <AtSign size={18} className="text-gray-400 shrink-0" />
              <input
                id="email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="name@example.com"
                autoComplete="email"
                className={inputClass("email")}
              />
            </div>

            {errors.email && (
              <p className="mt-1.5 text-red-500 text-xs">{errors.email}</p>
            )}
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="password"
              className="block mb-2 font-medium text-gray-800 text-sm"
            >
              Mật khẩu
            </label>

            <div className={wrapperClass("password")}>
              <LockKeyhole size={18} className="text-gray-400 shrink-0" />
              <input
                id="password"
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Tối thiểu 8 ký tự"
                autoComplete="new-password"
                className={inputClass("password")}
              />
            </div>

            {errors.password && (
              <p className="mt-1.5 text-red-500 text-xs">{errors.password}</p>
            )}
          </div>

          {/* Confirm password */}
          <div>
            <label
              htmlFor="confirmPassword"
              className="block mb-2 font-medium text-gray-800 text-sm"
            >
              Xác nhận mật khẩu
            </label>

            <div className={wrapperClass("confirmPassword")}>
              <LockKeyhole size={18} className="text-gray-400 shrink-0" />
              <input
                id="confirmPassword"
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Nhập lại mật khẩu"
                autoComplete="new-password"
                className={inputClass("confirmPassword")}
              />
            </div>

            {errors.confirmPassword && (
              <p className="mt-1.5 text-red-500 text-xs">
                {errors.confirmPassword}
              </p>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading || success}
            className="flex justify-center items-center gap-2 bg-black hover:bg-[#262626] disabled:opacity-60 mt-2 py-3.5 rounded-full w-full font-semibold text-white text-sm transition disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <LoaderCircle size={17} className="animate-spin" />
                Đang tạo tài khoản...
              </>
            ) : success ? (
              "Đã gửi email xác thực"
            ) : (
              "Đăng ký"
            )}
          </button>
        </form>

        {/* Login */}
        <div className="mt-7 pt-6 border-gray-100 border-t text-center">
          <p className="text-gray-500 text-sm">
            Đã có tài khoản?{" "}
            <Link
              to="/login"
              className="font-semibold text-black hover:underline"
            >
              Đăng nhập
            </Link>
          </p>
        </div>

        <p className="mt-8 text-gray-400 text-xs text-center leading-relaxed">
          Bằng việc đăng ký, bạn đồng ý với Điều khoản và Chính sách quyền riêng
          tư của chúng tôi.
        </p>
      </div>
    </AuthLayout>
  );
};

export default Register;
