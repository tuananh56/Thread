import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import AuthLayout from "../../components/Auth/AuthLayout";
import { checkResetToken, resetPassword } from "../../services/authService";

const ResetPassword = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const token = searchParams.get("token");
  console.log("RESET URL:", window.location.href);
  console.log("RESET TOKEN:", token);
  const checkedToken = useRef(false);

  const [status, setStatus] = useState("loading");
  const [formData, setFormData] = useState({
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);

  // Kiểm tra token khi component mount
  useEffect(() => {
    let isMounted = true;

    const validateToken = async () => {
      if (!token) {
        setStatus("error");
        return;
      }

      try {
        const result = await checkResetToken(token);

        if (isMounted) {
          setStatus(result?.success ? "valid" : "error");
        }
      } catch (error) {
        console.error(
          "CHECK RESET TOKEN ERROR:",
          error.response?.status,
          error.response?.data || error.message,
        );

        if (isMounted) {
          setStatus("error");
        }
      }
    };

    validateToken();

    return () => {
      isMounted = false;
    };
  }, [token]);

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

    if (formData.password.length < 8) {
      newErrors.password = "Mật khẩu phải có ít nhất 8 ký tự";
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Mật khẩu xác nhận không khớp";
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
      const result = await resetPassword({
        token,
        password: formData.password,
        password_confirmation: formData.confirmPassword,
      });

      if (result?.success) {
        navigate("/login", {
          replace: true,
          state: {
            message: "Tạo mật khẩu mới thành công, vui lòng đăng nhập",
          },
        });
      } else {
        setApiError(
          result?.message || "Không thể đặt lại mật khẩu. Vui lòng thử lại.",
        );
      }
    } catch (error) {
      const responseData = error.response?.data;

      console.error("RESET PASSWORD ERROR:", responseData || error);

      setApiError(
        responseData?.message ||
          "Có lỗi xảy ra khi đặt lại mật khẩu. Vui lòng thử lại.",
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (field) =>
    `w-full h-[52px] px-4 rounded-xl border bg-[#fafafa] text-[15px] outline-none transition-all duration-200 placeholder:text-gray-400 focus:bg-white focus:border-black focus:ring-2 focus:ring-black/5 ${
      errors[field] ? "border-red-400" : "border-gray-200 hover:border-gray-400"
    }`;

  return (
    <AuthLayout>
      <div className="bg-white shadow-[0_4px_30px_rgba(0,0,0,0.03)] p-7 sm:p-9 border border-gray-200 rounded-[28px]">
        <div className="mb-8 text-center">
          <div className="flex justify-center items-center bg-black mx-auto mb-5 rounded-full w-14 h-14 font-bold text-white text-2xl">
            @
          </div>

          <h1 className="font-bold text-[28px] tracking-tight">
            Tạo mật khẩu mới
          </h1>

          <p className="mt-2 text-gray-500 text-sm leading-relaxed">
            Vui lòng nhập mật khẩu mới cho tài khoản của bạn.
          </p>
        </div>

        {/* Đang kiểm tra token */}
        {status === "loading" && (
          <div className="flex flex-col items-center gap-4 py-8">
            <div className="border-4 border-gray-200 border-t-black rounded-full w-10 h-10 animate-spin" />
            <p className="text-gray-600 text-sm">Đang kiểm tra liên kết...</p>
          </div>
        )}

        {/* Token không hợp lệ */}
        {status === "error" && (
          <div className="space-y-5 text-center">
            <p className="text-red-500 text-sm">
              Liên kết đã hết hạn hoặc không hợp lệ
            </p>

            <Link
              to="/login"
              className="flex justify-center items-center bg-black hover:bg-gray-800 rounded-full w-full h-[52px] font-semibold text-white transition"
            >
              Đi tới trang đăng nhập
            </Link>
          </div>
        )}

        {/* Token hợp lệ */}
        {status === "valid" && (
          <>
            {apiError && (
              <div className="bg-red-50 mb-6 p-4 border border-red-200 rounded-xl">
                <p className="text-red-600 text-sm">{apiError}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block mb-2 font-semibold text-sm">
                  Mật khẩu mới
                </label>

                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Tối thiểu 8 ký tự"
                  className={inputClass("password")}
                  autoComplete="new-password"
                />

                {errors.password && (
                  <p className="mt-2 text-red-500 text-xs">{errors.password}</p>
                )}
              </div>

              <div>
                <label className="block mb-2 font-semibold text-sm">
                  Xác nhận mật khẩu
                </label>

                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Nhập lại mật khẩu mới"
                  className={inputClass("confirmPassword")}
                  autoComplete="new-password"
                />

                {errors.confirmPassword && (
                  <p className="mt-2 text-red-500 text-xs">
                    {errors.confirmPassword}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="bg-black hover:bg-[#262626] disabled:opacity-50 mt-2 rounded-full w-full h-[52px] font-semibold text-[15px] text-white active:scale-[0.99] transition-all duration-200 disabled:cursor-not-allowed"
              >
                {loading ? "Đang cập nhật..." : "Đặt lại mật khẩu"}
              </button>
            </form>
          </>
        )}
      </div>
    </AuthLayout>
  );
};

export default ResetPassword;
