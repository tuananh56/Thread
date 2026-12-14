import { useNavigate } from "react-router-dom";
import { useState } from "react";
import AuthLayout from "../../components/Auth/AuthLayout";
import { registerUser } from "../../services/authService";

const Register = () => {
  const navigate = useNavigate();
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
      newErrors.displayName = "Vui lòng nhập tên hiển thị";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Vui lòng nhập email";
    }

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
        navigate("/home");
      } else {
        setApiError(result.message || "Đăng ký thất bại");
      }
    } catch (error) {
      const responseData = error.response?.data;

      console.error("REGISTER ERROR:", responseData);

      setApiError(
        responseData?.message || "Có lỗi xảy ra khi đăng ký. Vui lòng thử lại.",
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
        {/* Heading */}
        <div className="mb-8 text-center">
          <div className="flex justify-center items-center bg-black mx-auto mb-5 rounded-full w-14 h-14 font-bold text-white text-3xl">
            @
          </div>

          <h1 className="font-bold text-[28px] tracking-tight">
            Tạo tài khoản
          </h1>

          <p className="mt-2 text-gray-500 text-sm leading-relaxed">
            Tạo tài khoản để kết nối và chia sẻ những điều bạn quan tâm.
          </p>
        </div>

        {/* Success Notification */}
        {success && (
          <div
            role="status"
            aria-live="polite"
            className="flex gap-3 bg-green-50 mb-6 p-4 border border-green-200 rounded-2xl"
          >
            <div className="flex justify-center items-center bg-green-100 rounded-full w-9 h-9 shrink-0">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                className="w-5 h-5 text-green-600"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m5 12 4 4L19 6"
                />
              </svg>
            </div>

            <div>
              <h3 className="font-semibold text-green-800 text-sm">
                Đăng ký thành công!
              </h3>

              <p className="mt-1 text-green-700 text-sm leading-relaxed">
                Chúng tôi đã gửi một liên kết xác thực tới email của bạn. Vui
                lòng kiểm tra email để xác thực tài khoản.
              </p>
            </div>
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
          {/* Display name */}
          <div>
            <label className="block mb-2 font-semibold text-sm">
              Tên hiển thị
            </label>

            <input
              type="text"
              name="displayName"
              value={formData.displayName}
              onChange={handleChange}
              placeholder="Nhập tên của bạn"
              className={inputClass("displayName")}
              autoComplete="name"
            />

            {errors.displayName && (
              <p className="mt-2 text-red-500 text-xs">{errors.displayName}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label className="block mb-2 font-semibold text-sm">Email</label>

            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="name@example.com"
              className={inputClass("email")}
              autoComplete="email"
            />

            {errors.email && (
              <p className="mt-2 text-red-500 text-xs">{errors.email}</p>
            )}
          </div>

          {/* Password */}
          <div>
            <label className="block mb-2 font-semibold text-sm">Mật khẩu</label>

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

          {/* Confirm password */}
          <div>
            <label className="block mb-2 font-semibold text-sm">
              Xác nhận mật khẩu
            </label>

            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Nhập lại mật khẩu"
              className={inputClass("confirmPassword")}
              autoComplete="new-password"
            />

            {errors.confirmPassword && (
              <p className="mt-2 text-red-500 text-xs">
                {errors.confirmPassword}
              </p>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading || success}
            className="bg-black hover:bg-[#262626] disabled:opacity-50 mt-2 rounded-full w-full h-[52px] font-semibold text-[15px] text-white active:scale-[0.99] transition-all duration-200 disabled:cursor-not-allowed"
          >
            {loading
              ? "Đang tạo tài khoản..."
              : success
                ? "Đã gửi email xác thực"
                : "Đăng ký"}
          </button>
        </form>

        {/* Login */}
        <div className="mt-7 pt-6 border-gray-100 border-t text-center">
          <p className="text-gray-500 text-sm">
            Đã có tài khoản?{" "}
            <a
              href="/login"
              className="font-semibold text-black hover:underline underline-offset-4"
            >
              Đăng nhập
            </a>
          </p>
        </div>
      </div>

      <p className="mt-6 px-4 text-gray-400 text-xs text-center leading-relaxed">
        Bằng việc đăng ký, bạn đồng ý với các điều khoản và chính sách sử dụng
        của chúng tôi.
      </p>
    </AuthLayout>
  );
};

export default Register;
