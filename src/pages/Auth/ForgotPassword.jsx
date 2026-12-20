import { useState } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "../../components/Auth/AuthLayout";
import { forgotPassword } from "../../services/authService";
import { AtSign, ArrowLeft, LoaderCircle, CheckCircle2 } from "lucide-react";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const validateEmail = () => {
    if (!email.trim()) {
      setError("Vui lòng nhập email.");
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email.trim())) {
      setError("Email không đúng định dạng.");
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
        responseData?.message || "Có lỗi xảy ra. Vui lòng thử lại sau.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="mx-auto px-1 w-full max-w-[400px]">
        {/* LOGO */}
        <Link
          to="/login"
          className="flex justify-center mb-10"
          aria-label="Threads"
        >
          <svg
            viewBox="0 0 24 24"
            className="fill-black w-[58px] h-[58px]"
            aria-hidden="true"
          >
            <path d="M12.01 0C5.37 0 1.03 4.85 1.03 12.02c0 7.22 4.18 11.98 11.05 11.98 5.7 0 9.45-3.19 9.45-8.12 0-3.44-1.82-5.89-5.01-6.75-.53-2.54-2.14-3.88-4.66-3.88-2.77 0-4.48 1.65-4.48 4.13 0 2.4 1.61 3.89 4.4 3.89.71 0 1.41-.08 2.09-.23-.16 2.5-1.47 3.91-3.7 3.91-1.9 0-3.13-1.03-3.55-2.87l-2.7.59c.66 3.35 2.86 5.12 6.32 5.12 4.16 0 6.6-2.77 6.6-7.46 0-.45-.02-.88-.07-1.29 1.44.72 2.19 2.15 2.19 4.31 0 3.42-2.54 5.52-6.88 5.52-5.3 0-8.35-3.84-8.35-10.56 0-6.61 3.23-10.42 8.28-10.42 4.01 0 6.42 2.14 7.2 6.36l2.72-.49C22.88 3.01 19.09 0 12.01 0Z" />
          </svg>
        </Link>

        {/* HEADING */}
        <div className="mb-8 text-center">
          <h1 className="font-bold text-[26px] tracking-tight">
            Đặt lại mật khẩu
          </h1>

          <p className="mt-3 text-[15px] text-gray-500 leading-6">
            Nhập email liên kết với tài khoản Threads của bạn. Chúng tôi sẽ gửi
            cho bạn hướng dẫn đặt lại mật khẩu.
          </p>
        </div>

        {/* SUCCESS */}
        {success && (
          <div
            role="status"
            aria-live="polite"
            className="flex gap-3 bg-green-50 mb-5 p-4 border border-green-200 rounded-xl"
          >
            <CheckCircle2
              size={21}
              className="mt-0.5 text-green-600 shrink-0"
            />
            <div>
              <p className="font-semibold text-green-800 text-sm">
                Yêu cầu đã được gửi
              </p>
              <p className="mt-1 text-green-700 text-sm break-all leading-5">
                Liên kết đặt lại mật khẩu đã được gửi tới email của bạn. Hãy
                kiểm tra hộp thư đến và thư rác.
              </p>
            </div>
          </div>
        )}

        {/* API ERROR */}
        {apiError && (
          <div
            role="alert"
            className="bg-red-50 mb-5 p-4 border border-red-200 rounded-xl"
          >
            <p className="text-red-600 text-sm">{apiError}</p>
          </div>
        )}

        {/* FORM */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="forgot-email"
              className="block mb-2 font-semibold text-sm"
            >
              Email
            </label>

            <div
              className={`flex h-[52px] items-center gap-3 rounded-xl border px-4 transition ${
                error
                  ? "border-red-400"
                  : "border-gray-300 focus-within:border-black"
              }`}
            >
              <AtSign size={19} className="text-gray-400 shrink-0" />

              <input
                id="forgot-email"
                type="email"
                name="email"
                value={email}
                onChange={handleChange}
                placeholder="name@example.com"
                autoComplete="email"
                className="bg-transparent outline-none w-full h-full text-[15px] placeholder:text-gray-400"
                required
              />
            </div>

            {error && <p className="mt-2 text-red-500 text-xs">{error}</p>}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex justify-center items-center gap-2 bg-black hover:bg-gray-800 disabled:opacity-50 rounded-full w-full h-[50px] font-semibold text-[15px] text-white active:scale-[0.99] transition disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <LoaderCircle size={19} className="animate-spin" />
                Đang gửi...
              </>
            ) : (
              "Gửi liên kết"
            )}
          </button>
        </form>

        {/* BACK TO LOGIN */}
        <div className="flex justify-center mt-8">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 font-semibold text-black hover:text-gray-500 text-sm transition"
          >
            <ArrowLeft size={17} />
            Quay lại đăng nhập
          </Link>
        </div>

        {/* FOOTER */}
        <div className="mt-14 text-center">
          <p className="text-gray-400 text-xs">© 2026 Threads Clone</p>
        </div>
      </div>
    </AuthLayout>
  );
};

export default ForgotPassword;
