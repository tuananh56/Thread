
import { useState } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "../../components/Auth/AuthLayout";
import { forgotPassword } from "../../services/authService";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const validateEmail = () => {
    if (!email.trim()) {
      setError("Vui lòng nhập email");
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email.trim())) {
      setError("Email không đúng định dạng");
      return false;
    }

    setError("");
    return true;
  };

  const handleChange = (e) => {
    setEmail(e.target.value);
    setError("");
    setApiError("");
    setSuccess(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateEmail()) return;

    setLoading(true);
    setApiError("");
    setSuccess(false);

    try {
      const result = await forgotPassword(email.trim());

      if (result?.success) {
        setSuccess(true);
      } else {
        setApiError(
          result?.message || "Không thể gửi yêu cầu. Vui lòng thử lại.",
        );
      }
    } catch (error) {
      const responseData = error.response?.data;

      console.error("FORGOT PASSWORD ERROR:", responseData || error);

      setApiError(
        responseData?.message ||
          "Có lỗi xảy ra. Vui lòng thử lại sau.",
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass = `w-full h-[52px] px-4 rounded-xl border bg-[#fafafa] text-[15px] outline-none transition-all duration-200 placeholder:text-gray-400 focus:bg-white focus:border-black focus:ring-2 focus:ring-black/5 ${
    error ? "border-red-400" : "border-gray-200 hover:border-gray-400"
  }`;

  return (
    <AuthLayout>
      <div className="bg-white shadow-[0_4px_30px_rgba(0,0,0,0.03)] p-7 sm:p-9 border border-gray-200 rounded-[28px]">
        {/* Heading */}
        <div className="mb-8 text-center">
          <div className="flex justify-center items-center bg-black mx-auto mb-5 rounded-full w-14 h-14 text-white">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="w-7 h-7"
            >
              <rect x="3" y="11" width="18" height="10" rx="2" />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M7 11V7a5 5 0 0 1 10 0v4"
              />
            </svg>
          </div>

          <h1 className="font-bold text-[28px] tracking-tight">
            Quên mật khẩu?
          </h1>

          <p className="mt-2 text-gray-500 text-sm leading-relaxed">
            Nhập email của bạn để nhận liên kết đặt lại mật khẩu
          </p>
        </div>

        {/* Success Message */}
        {success && (
          <div
            role="status"
            aria-live="polite"
            className="bg-blue-50 mb-6 p-4 border border-blue-200 rounded-2xl"
          >
            <p className="text-blue-700 text-sm leading-relaxed">
              Liên kết đặt lại mật khẩu đã được gửi tới email của bạn
            </p>
          </div>
        )}

        {/* API Error */}
        {apiError && (
          <div className="bg-red-50 mb-6 p-4 border border-red-200 rounded-xl">
            <p className="text-red-600 text-sm">{apiError}</p>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block mb-2 font-semibold text-sm">
              Email
            </label>

            <input
              type="email"
              name="email"
              value={email}
              onChange={handleChange}
              placeholder="name@example.com"
              className={inputClass}
              autoComplete="email"
              required
            />

            {error && (
              <p className="mt-2 text-red-500 text-xs">{error}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="bg-black hover:bg-[#262626] disabled:opacity-50 mt-2 rounded-full w-full h-[52px] font-semibold text-[15px] text-white active:scale-[0.99] transition-all duration-200 disabled:cursor-not-allowed"
          >
            {loading ? "Đang gửi yêu cầu..." : "Gửi liên kết đặt lại mật khẩu"}
          </button>
        </form>

        {/* Back to Login */}
        <div className="mt-7 pt-6 border-gray-100 border-t text-center">
          <Link
            to="/login"
            className="font-semibold text-black text-sm hover:underline underline-offset-4"
          >
            Quay lại đăng nhập
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
};

export default ForgotPassword;
