
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import AuthLayout from "../../components/Auth/AuthLayout";
import { verifyEmail } from "../../services/authService";

const VerifyEmail = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const token = searchParams.get("token");

    const handleVerify = async () => {
      if (!token) {
        setStatus("error");
        return;
      }

      try {
        const result = await verifyEmail(token);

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
        setStatus("error");
      }
    };

    handleVerify();
  }, [navigate, searchParams]);

  return (
    <AuthLayout>
      <div className="bg-white shadow-sm p-7 border border-gray-200 rounded-2xl text-center">

        {status === "loading" && (
          <div className="flex flex-col items-center gap-4">
            <div className="border-4 border-gray-200 border-t-black rounded-full w-10 h-10 animate-spin" />

            <p className="text-gray-600 text-sm">
              Đang xác minh...
            </p>
          </div>
        )}

        {status === "error" && (
          <div className="space-y-5">
            <p className="text-red-500 text-sm">
              Liên kết đã hết hạn hoặc không hợp lệ.
            </p>

            <button
              onClick={() => navigate("/login", { replace: true })}
              className="bg-black hover:bg-gray-800 py-3 rounded-full w-full font-semibold text-white transition"
            >
              Đi tới trang đăng nhập
            </button>
          </div>
        )}

      </div>
    </AuthLayout>
  );
};

export default VerifyEmail;
