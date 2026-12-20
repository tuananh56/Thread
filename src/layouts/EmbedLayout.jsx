
import { Outlet } from "react-router-dom";

const EmbedLayout = () => {
  return (
    <div className="bg-white w-full min-h-screen text-gray-900">
      <main className="mx-auto px-3 sm:px-5 py-4 sm:py-6 w-full max-w-[550px]">
        <div className="bg-white shadow-sm border border-gray-200 rounded-2xl overflow-hidden">
          <Outlet />
        </div>

        {/* <div className="flex justify-center mt-4">
          <a
            href="/Thread/home"
            className="font-semibold text-gray-500 hover:text-black text-xs transition"
          >
            View on Threads
          </a>
        </div> */}
      </main>
    </div>
  );
};

export default EmbedLayout;
