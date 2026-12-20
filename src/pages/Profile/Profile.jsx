import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getProfile } from "../../services/authService";
import {
  CalendarDays,
  Link as LinkIcon,
  MapPin,
  MoreHorizontal,
  Pencil,
  UserRound,
} from "lucide-react";

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [activeTab, setActiveTab] = useState("threads");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Lấy thông tin người dùng
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await getProfile();

        console.log("PROFILE API:", result);

        const user =
          result?.data?.user ?? result?.data ?? result?.user ?? result;

        setProfile(user);
      } catch (err) {
        console.error("PROFILE ERROR:", err.response?.data || err);

        setError(
          err.response?.data?.message ||
            err.message ||
            "Không thể tải thông tin hồ sơ.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // Lấy thông tin hiển thị
  const name =
    profile?.name || profile?.display_name || profile?.username || "Người dùng";

  const username = profile?.username || "username";

  const avatar =
    profile?.avatar_url ||
    profile?.avatar ||
    profile?.profile_picture ||
    profile?.photo_url ||
    "";

  const bio = profile?.bio || profile?.description || "";

  const followersCount = Number(
    profile?.followers_count ??
      profile?.followers_count_total ??
      profile?.followers?.length ??
      0,
  );

  const followingCount = Number(
    profile?.following_count ?? profile?.following?.length ?? 0,
  );

  const location = profile?.location || "";
  const website = profile?.website || profile?.url || "";

  const createdAt = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString("vi-VN", {
        month: "long",
        year: "numeric",
      })
    : "";

  const tabs = [
    { id: "threads", label: "Threads" },
    { id: "replies", label: "Replies" },
    { id: "reposts", label: "Reposts" },
  ];

  return (
    <div className="bg-white min-h-screen text-black">
      <div className="flex mx-auto max-w-[1250px] min-h-screen">
        {/* LEFT SIDEBAR */}
        <aside className="hidden md:flex flex-col justify-between px-5 py-7 border-gray-100 border-r w-[245px] shrink-0">
          <div>
            <Link
              to="/home"
              className="block mb-10 font-bold text-3xl tracking-tight"
            >
              Threads
            </Link>

            <nav className="space-y-2">
              <Link
                to="/home"
                className="flex items-center gap-4 hover:bg-gray-100 px-4 py-3 rounded-xl text-gray-600 transition"
              >
                <span className="text-xl">⌂</span>
                Trang chủ
              </Link>

              <Link
                to="/home"
                className="flex items-center gap-4 hover:bg-gray-100 px-4 py-3 rounded-xl text-gray-600 transition"
              >
                <span className="text-xl">⌕</span>
                Tìm kiếm
              </Link>

              <Link
                to="/activity"
                className="flex items-center gap-4 hover:bg-gray-100 px-4 py-3 rounded-xl text-gray-600 transition"
              >
                <span className="text-xl">♡</span>
                Hoạt động
              </Link>

              <Link
                to="/profile"
                className="flex items-center gap-4 bg-gray-100 px-4 py-3 rounded-xl font-semibold"
              >
                <span className="text-xl">♙</span>
                Trang cá nhân
              </Link>
            </nav>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              className="hover:bg-gray-100 px-4 py-3 rounded-xl w-full text-gray-600 text-left transition"
            >
              ⚙ Cài đặt
            </button>

            <div className="flex items-center gap-3 pt-4 border-gray-100 border-t">
              <div className="flex justify-center items-center bg-gray-200 rounded-full w-10 h-10 overflow-hidden shrink-0">
                {avatar ? (
                  <img
                    src={avatar}
                    alt="Avatar"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <UserRound size={20} />
                )}
              </div>

              <div className="min-w-0">
                <p className="font-semibold text-sm truncate">{name}</p>
                <p className="text-gray-500 text-xs truncate">
                  {profile?.email || ""}
                </p>
              </div>
            </div>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="flex-1 pb-20 md:pb-8 border-gray-100 border-r min-w-0">
          <header className="top-0 z-10 sticky bg-white/90 backdrop-blur px-5 py-4 border-gray-100 border-b">
            <div className="mx-auto max-w-[650px]">
              <h1 className="font-bold text-xl">Trang cá nhân</h1>
            </div>
          </header>

          <div className="mx-auto max-w-[650px]">
            {/* LOADING */}
            {loading && (
              <div className="space-y-5 px-5 py-8">
                <div className="flex gap-4 animate-pulse">
                  <div className="bg-gray-200 rounded-full w-20 h-20" />
                  <div className="flex-1 space-y-3 pt-2">
                    <div className="bg-gray-200 rounded w-1/3 h-4" />
                    <div className="bg-gray-100 rounded w-1/4 h-3" />
                    <div className="bg-gray-100 rounded w-2/3 h-3" />
                  </div>
                </div>
              </div>
            )}

            {/* ERROR */}
            {!loading && error && (
              <div className="px-5 py-20 text-center">
                <p className="mb-4 text-red-500 text-sm">{error}</p>

                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="hover:bg-gray-50 px-5 py-2 border border-gray-300 rounded-full font-semibold text-sm"
                >
                  Thử lại
                </button>
              </div>
            )}

            {/* PROFILE */}
            {!loading && !error && profile && (
              <>
                <section className="px-5 py-6 border-gray-100 border-b">
                  {/* NAME AND AVATAR */}
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex-1 min-w-0">
                      <h2 className="font-bold text-2xl truncate">{name}</h2>

                      <p className="mt-1 text-gray-500 text-sm">
                        @{username.replace(/^@/, "")}
                      </p>

                      {bio && (
                        <p className="mt-4 text-sm leading-6 whitespace-pre-wrap">
                          {bio}
                        </p>
                      )}

                      {/* LOCATION / WEBSITE / JOIN DATE */}
                      <div className="flex flex-wrap gap-x-4 gap-y-2 mt-3 text-gray-500 text-sm">
                        {location && (
                          <span className="flex items-center gap-1">
                            <MapPin size={14} />
                            {location}
                          </span>
                        )}

                        {website && (
                          <a
                            href={
                              website.startsWith("http")
                                ? website
                                : `https://${website}`
                            }
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-1 text-blue-500 hover:underline"
                          >
                            <LinkIcon size={14} />
                            {website}
                          </a>
                        )}

                        {createdAt && (
                          <span className="flex items-center gap-1">
                            <CalendarDays size={14} />
                            Tham gia {createdAt}
                          </span>
                        )}
                      </div>

                      {/* FOLLOWERS */}
                      <div className="flex gap-5 mt-4 text-sm">
                        <div>
                          <strong>{followersCount}</strong>
                          <span className="ml-1 text-gray-500">followers</span>
                        </div>

                        <div>
                          <strong>{followingCount}</strong>
                          <span className="ml-1 text-gray-500">following</span>
                        </div>
                      </div>
                    </div>

                    {/* AVATAR */}
                    <div className="bg-gray-100 rounded-full w-20 h-20 overflow-hidden shrink-0">
                      {avatar ? (
                        <img
                          src={avatar}
                          alt={name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="flex justify-center items-center w-full h-full">
                          <UserRound size={35} className="text-gray-400" />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* PROFILE ACTIONS */}
                  <div className="flex gap-2 mt-6">
                    <button
                      type="button"
                      disabled
                      title="Chức năng chỉnh sửa hồ sơ sẽ được triển khai sau"
                      className="flex flex-1 justify-center items-center gap-2 opacity-60 py-2 border border-gray-300 rounded-lg font-semibold text-sm cursor-not-allowed"
                    >
                      <Pencil size={15} />
                      Edit profile
                    </button>

                    <button
                      type="button"
                      className="flex justify-center items-center hover:bg-gray-50 border border-gray-300 rounded-lg w-11 h-10"
                      aria-label="More options"
                    >
                      <MoreHorizontal size={20} />
                    </button>
                  </div>
                </section>

                {/* PROFILE TABS */}
                <div className="top-[61px] z-[5] sticky grid grid-cols-3 bg-white border-gray-100 border-b">
                  {tabs.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`border-b-2 py-4 text-sm font-semibold transition ${
                        activeTab === tab.id
                          ? "border-black text-black"
                          : "border-transparent text-gray-400 hover:text-black"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* POSTS CONTENT */}
                <section className="px-5">
                  <div className="flex flex-col justify-center items-center min-h-[300px] text-center">
                    <div className="flex justify-center items-center mb-4 border-2 border-black rounded-full w-16 h-16">
                      <span className="text-3xl">
                        {activeTab === "threads"
                          ? "✎"
                          : activeTab === "replies"
                            ? "↩"
                            : "⟳"}
                      </span>
                    </div>

                    <h2 className="font-bold text-lg">
                      {activeTab === "threads"
                        ? "Chưa có bài viết"
                        : activeTab === "replies"
                          ? "Chưa có câu trả lời"
                          : "Chưa có bài repost"}
                    </h2>

                    <p className="mt-2 max-w-[300px] text-gray-500 text-sm">
                      {activeTab === "threads"
                        ? "Những bài viết bạn chia sẻ sẽ xuất hiện ở đây."
                        : activeTab === "replies"
                          ? "Những câu trả lời của bạn sẽ xuất hiện ở đây."
                          : "Những bài viết bạn repost sẽ xuất hiện ở đây."}
                    </p>
                  </div>
                </section>
              </>
            )}
          </div>
        </main>

        {/* RIGHT SIDEBAR */}
        <aside className="hidden lg:block px-6 py-8 w-[300px] shrink-0">
          <div className="bg-gray-50 p-5 rounded-2xl">
            <h2 className="mb-2 font-bold">Threads</h2>
            <p className="text-gray-500 text-sm leading-6">
              Nơi chia sẻ suy nghĩ, khám phá chủ đề và kết nối với mọi người.
            </p>
          </div>

          <div className="mt-6 text-gray-400 text-xs">
            <p>Giới thiệu · Trợ giúp · Quyền riêng tư</p>
            <p className="mt-2">© 2026 Threads Clone</p>
          </div>
        </aside>
      </div>

      {/* MOBILE BOTTOM NAVIGATION */}
      <nav className="md:hidden right-0 bottom-0 left-0 z-20 fixed flex justify-around bg-white px-3 py-3 border-gray-200 border-t">
        <Link to="/home" className="text-xl" aria-label="Trang chủ">
          ⌂
        </Link>

        <Link to="/home" className="text-xl" aria-label="Tìm kiếm">
          ⌕
        </Link>

        <Link to="/activity" className="text-xl" aria-label="Hoạt động">
          ♡
        </Link>

        <Link to="/profile" className="text-xl" aria-label="Trang cá nhân">
          ♙
        </Link>
      </nav>
    </div>
  );
};

export default Profile;
