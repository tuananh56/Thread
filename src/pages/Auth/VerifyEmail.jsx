import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { CheckCircle2, XCircle, LoaderCircle, ArrowRight } from "lucide-react";
import AuthLayout from "../../components/Auth/AuthLayout";
import { verifyEmail } from "../../services/authService";

const VerifyEmail = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const token = searchParams.get("token");
    let isMounted = true;

    const handleVerify = async () => {
      if (!token) {
        setStatus("error");
        return;
      }

      try {
        const result = await verifyEmail(token);

        if (!isMounted) return;

        if (!result?.success) {
          setStatus("error");
          return;
        }

        navigate("/login", {
          replace: true,
          state: { verified: true },
        });
      } catch (error) {
        console.error("VERIFY EMAIL ERROR:", error.response?.data || error);

        if (isMounted) {
          setStatus("error");
        }
      }
    };

    handleVerify();

    return () => {
      isMounted = false;
    };
  }, [navigate, searchParams]);

  return (
    <AuthLayout>
      <div className="bg-white mx-auto px-6 sm:px-9 py-10 w-full max-w-[400px] text-center">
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

        {/* Loading */}
        {status === "loading" && (
          <div className="flex flex-col items-center">
            <div className="flex justify-center items-center bg-gray-100 mb-5 rounded-full w-16 h-16">
              <LoaderCircle size={30} className="text-black animate-spin" />
            </div>

            <h1 className="font-bold text-black text-xl tracking-tight">
              Đang xác minh email
            </h1>

            <p className="mt-2 text-gray-500 text-sm leading-relaxed">
              Vui lòng chờ trong giây lát. Chúng tôi đang xác minh tài khoản của
              bạn.
            </p>
          </div>
        )}

        {/* Error */}
        {status === "error" && (
          <div className="flex flex-col items-center">
            <div className="flex justify-center items-center bg-red-50 mb-5 rounded-full w-16 h-16">
              <XCircle size={34} className="text-red-500" />
            </div>

            <h1 className="font-bold text-black text-xl tracking-tight">
              Xác minh thất bại
            </h1>

            <p className="mt-2 text-gray-500 text-sm leading-relaxed">
              Liên kết xác minh đã hết hạn hoặc không hợp lệ. Vui lòng kiểm tra
              lại email hoặc đăng nhập nếu bạn đã xác minh tài khoản.
            </p>

            <button
              type="button"
              onClick={() => navigate("/login", { replace: true })}
              className="flex justify-center items-center gap-2 bg-black hover:bg-[#262626] mt-7 py-3.5 rounded-full w-full font-semibold text-white text-sm transition"
            >
              Đi tới trang đăng nhập
              <ArrowRight size={17} />
            </button>
          </div>
        )}
      </div>
    </AuthLayout>
  );
};

export default VerifyEmail;
