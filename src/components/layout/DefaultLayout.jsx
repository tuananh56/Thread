
import Sidebar from "./Sidebar";
import LoginPanel from "../common/LoginPanel";

const DefaultLayout = ({ children }) => {
  const token = localStorage.getItem("token");

  return (
    <div className="bg-white min-h-screen text-black">
      <Sidebar />

      <main className="ml-20 min-h-screen">
        <div className="gap-8 grid grid-cols-1 lg:grid-cols-[minmax(0,630px)_320px] mx-auto px-6 max-w-6xl">
          {/* Main content */}
          <section className="min-w-0">
            {children}
          </section>

          {/* Right panel */}
          {!token && (
            <aside className="hidden lg:block pt-10">
              <LoginPanel />
            </aside>
          )}
        </div>
      </main>
    </div>
  );
};

export default DefaultLayout;
