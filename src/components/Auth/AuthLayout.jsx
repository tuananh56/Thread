
const AuthLayout = ({ children }) => {
  return (
    <main className="flex flex-col bg-[#fafafa] min-h-screen text-black">
      <header className="flex justify-center items-center h-20">
        <a href="/register" className="font-bold text-3xl tracking-[-2px]">
          Threads
        </a>
      </header>

      <section className="flex flex-1 justify-center items-center px-5 py-8">
        <div className="w-full max-w-[420px]">
          {children}
        </div>
      </section>

      <footer className="py-6 text-gray-400 text-xs text-center">
        <p>© 2026 Threads Clone</p>
        <div className="flex justify-center gap-5 mt-2">
          <span>Điều khoản</span>
          <span>Quyền riêng tư</span>
          <span>Trợ giúp</span>
        </div>
      </footer>
    </main>
  );
};

export default AuthLayout;
