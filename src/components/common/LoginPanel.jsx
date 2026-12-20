
import { Link } from "react-router-dom";

const LoginPanel = () => {
  return (
    <div className="p-6 border border-gray-200 rounded-2xl">
      <h3 className="font-semibold text-lg">
        Đăng nhập để xem thêm
      </h3>

      <p className="mt-2 text-gray-500 text-sm">
        Đăng nhập để khám phá bài viết và tương tác với cộng đồng.
      </p>

      <Link
        to="/login"
        className="block bg-black hover:bg-gray-800 mt-5 px-5 py-3 rounded-full font-semibold text-white text-center transition"
      >
        Đăng nhập
      </Link>

      <Link
        to="/register"
        className="block hover:bg-gray-100 mt-3 px-5 py-3 border border-gray-300 rounded-full font-semibold text-black text-center transition"
      >
        Đăng ký
      </Link>
    </div>
  );
};

export default LoginPanel;
