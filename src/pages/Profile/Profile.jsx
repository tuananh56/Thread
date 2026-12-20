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
  House,
  Search,
  Heart,
  Settings,
  MessageCircle,
  Repeat2,
  RefreshCw,
  Plus,
} from "lucide-react";

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [activeTab, setActiveTab] = useState("threads");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  // Lấy thông tin hồ sơ từ API
  useEffect(() => {
    let isMounted = true;

    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await getProfile();

        console.log("PROFILE API:", result);

        const user =
          result?.data?.user ?? result?.data ?? result?.user ?? result;

        if (isMounted) {
          setProfile(user);
        }
      } catch (err) {
        console.error("PROFILE ERROR:", err.response?.data || err);

        if (isMounted) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Không thể tải thông tin hồ sơ.",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProfile();

    return () => {
      isMounted = false;
    };
  }, [reloadKey]);

  // Thử tải lại dữ liệu
  const handleRetry = () => {
    setReloadKey((prev) => prev + 1);
  };

  // Thông tin người dùng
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

  const websiteUrl = website
    ? /^https?:\/\//i.test(website)
      ? website
      : `https://${website}`
    : "";

  const createdAt = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString("vi-VN", {
        month: "long",
        year: "numeric",
      })
    : "";

  const validCreatedAt =
    createdAt && !Number.isNaN(new Date(profile.created_at).getTime());

  const tabs = [
    { id: "threads", label: "Threads", icon: Pencil },
    { id: "replies", label: "Replies", icon: MessageCircle },
    { id: "reposts", label: "Reposts", icon: Repeat2 },
  ];

  const emptyContent = {
    threads: {
      title: "Chưa có bài viết",
      description: "Những bài viết bạn chia sẻ sẽ xuất hiện ở đây.",
      icon: Pencil,
    },
    replies: {
      title: "Chưa có câu trả lời",
      description: "Những câu trả lời của bạn sẽ xuất hiện ở đây.",
      icon: MessageCircle,
    },
    reposts: {
      title: "Chưa có bài repost",
      description: "Những bài viết bạn repost sẽ xuất hiện ở đây.",
      icon: Repeat2,
    },
  };

  const EmptyIcon = emptyContent[activeTab].icon;

  return (
    <div className="bg-white min-h-screen text-black">
      <div className="flex mx-auto max-w-[1250px] min-h-screen">
        {/* LEFT SIDEBAR */}
        <aside className="hidden md:flex flex-col justify-between px-5 py-7 border-gray-100 border-r w-[245px] shrink-0">
          <div>
            <Link
              to="/home"
              className="block mb-10 w-fit font-bold text-3xl tracking-tight"
            >
              Threads
            </Link>

            <nav className="space-y-2">
              <Link
                to="/home"
                className="flex items-center gap-4 hover:bg-gray-100 px-4 py-3 rounded-xl text-gray-600 transition"
              >
                <House size={23} />
                <span>Trang chủ</span>
              </Link>

              <Link
                to="/home"
                className="flex items-center gap-4 hover:bg-gray-100 px-4 py-3 rounded-xl text-gray-600 transition"
              >
                <Search size={23} />
                <span>Tìm kiếm</span>
              </Link>

              <Link
                to="/activity"
                className="flex items-center gap-4 hover:bg-gray-100 px-4 py-3 rounded-xl text-gray-600 transition"
              >
                <Heart size={23} />
                <span>Hoạt động</span>
              </Link>

              <Link
                to="/profile"
                className="flex items-center gap-4 bg-gray-100 px-4 py-3 rounded-xl font-semibold"
              >
                <UserRound size={23} />
                <span>Trang cá nhân</span>
              </Link>
            </nav>
          </div>

          {/* Bottom sidebar */}
          <div className="space-y-3">
            <button
              type="button"
              className="flex items-center gap-4 hover:bg-gray-100 px-4 py-3 rounded-xl w-full text-gray-600 text-left transition"
            >
              <Settings size={22} />
              Cài đặt
            </button>

            <div className="flex items-center gap-3 pt-4 border-gray-100 border-t">
              <div className="flex justify-center items-center bg-gray-100 rounded-full w-10 h-10 overflow-hidden shrink-0">
                {avatar ? (
                  <img
                    src={avatar}
                    alt={name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <UserRound size={20} className="text-gray-400" />
                )}
              </div>

              <div className="min-w-0">
                <p className="font-semibold text-sm truncate">{name}</p>
                <p className="text-gray-500 text-xs truncate">
                  @{username.replace(/^@/, "")}
                </p>
              </div>
            </div>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="flex-1 pb-20 md:pb-8 border-gray-100 md:border-r min-w-0">
          {/* Header */}
          <header className="top-0 z-10 sticky bg-white/90 backdrop-blur px-5 py-4 border-gray-100 border-b">
            <div className="flex justify-between items-center mx-auto max-w-[650px]">
              <h1 className="font-bold text-xl">Trang cá nhân</h1>

              <button
                type="button"
                aria-label="Tùy chọn"
                className="hover:bg-gray-100 p-2 rounded-full transition"
              >
                <MoreHorizontal size={23} />
              </button>
            </div>
          </header>

          <div className="mx-auto max-w-[650px]">
            {/* LOADING */}
            {loading && (
              <div className="px-5 py-8 animate-pulse">
                <div className="flex gap-5">
                  <div className="bg-gray-200 rounded-full w-20 h-20 shrink-0" />

                  <div className="flex-1 space-y-3 pt-2">
                    <div className="bg-gray-200 rounded w-1/3 h-4" />
                    <div className="bg-gray-100 rounded w-1/4 h-3" />
                    <div className="bg-gray-100 rounded w-2/3 h-3" />
                  </div>
                </div>

                <div className="bg-gray-100 mt-7 rounded-xl h-10" />
                <div className="bg-gray-100 mt-5 rounded-xl h-10" />
              </div>
            )}

            {/* ERROR */}
            {!loading && error && (
              <div className="px-5 py-20 text-center">
                <div className="flex justify-center items-center bg-gray-100 mx-auto mb-4 rounded-full w-16 h-16">
                  <RefreshCw size={27} className="text-gray-500" />
                </div>

                <h2 className="font-semibold">Không thể tải hồ sơ</h2>

                <p className="mt-2 text-gray-500 text-sm">{error}</p>

                <button
                  type="button"
                  onClick={handleRetry}
                  className="bg-black hover:bg-gray-800 mt-5 px-6 py-2.5 rounded-full font-semibold text-white text-sm transition"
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
                      <h2 className="font-bold text-2xl truncate tracking-tight">
                        {name}
                      </h2>

                      <p className="mt-1 text-gray-500 text-sm">
                        @{username.replace(/^@/, "")}
                      </p>
                    </div>

                    <div className="flex justify-center items-center bg-gray-100 rounded-full w-[84px] h-[84px] overflow-hidden shrink-0">
                      {avatar ? (
                        <img
                          src={avatar}
                          alt={name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <UserRound size={38} className="text-gray-400" />
                      )}
                    </div>
                  </div>

                  {/* BIO */}
                  {bio && (
                    <p className="mt-5 text-sm leading-6 whitespace-pre-wrap">
                      {bio}
                    </p>
                  )}

                  {/* LOCATION / WEBSITE / JOIN DATE */}
                  <div className="flex flex-wrap gap-x-4 gap-y-2 mt-4 text-gray-500 text-sm">
                    {location && (
                      <span className="flex items-center gap-1.5">
                        <MapPin size={15} />
                        {location}
                      </span>
                    )}

                    {website && (
                      <a
                        href={websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 text-blue-500 hover:underline"
                      >
                        <LinkIcon size={15} />
                        {website}
                      </a>
                    )}

                    {validCreatedAt && (
                      <span className="flex items-center gap-1.5">
                        <CalendarDays size={15} />
                        Tham gia {createdAt}
                      </span>
                    )}
                  </div>

                  {/* FOLLOWERS */}
                  <div className="flex gap-5 mt-5 text-sm">
                    <div>
                      <strong>{followersCount.toLocaleString("vi-VN")}</strong>
                      <span className="ml-1 text-gray-500">followers</span>
                    </div>

                    <div>
                      <strong>{followingCount.toLocaleString("vi-VN")}</strong>
                      <span className="ml-1 text-gray-500">following</span>
                    </div>
                  </div>

                  {/* PROFILE ACTIONS */}
                  <div className="flex gap-2 mt-6">
                    <button
                      type="button"
                      disabled
                      title="Chức năng chỉnh sửa hồ sơ sẽ được triển khai sau"
                      className="flex flex-1 justify-center items-center gap-2 hover:bg-gray-50 disabled:opacity-60 border border-gray-300 rounded-lg h-10 font-semibold text-sm transition disabled:cursor-not-allowed"
                    >
                      <Pencil size={15} />
                      Chỉnh sửa hồ sơ
                    </button>

                    <button
                      type="button"
                      aria-label="Tùy chọn hồ sơ"
                      className="flex justify-center items-center hover:bg-gray-50 border border-gray-300 rounded-lg w-11 h-10 transition"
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
                      className={`relative py-4 text-sm font-semibold transition ${
                        activeTab === tab.id
                          ? "text-black"
                          : "text-gray-400 hover:text-black"
                      }`}
                    >
                      {tab.label}

                      {activeTab === tab.id && (
                        <span className="right-0 bottom-0 left-0 absolute bg-black mx-auto rounded-full w-12 h-[2px]" />
                      )}
                    </button>
                  ))}
                </div>

                {/* EMPTY CONTENT */}
                <section className="px-5">
                  <div className="flex flex-col justify-center items-center min-h-[320px] text-center">
                    <div className="flex justify-center items-center mb-5 border-2 border-black rounded-full w-[68px] h-[68px]">
                      <EmptyIcon size={30} />
                    </div>

                    <h2 className="font-bold text-lg">
                      {emptyContent[activeTab].title}
                    </h2>

                    <p className="mt-2 max-w-[300px] text-gray-500 text-sm leading-6">
                      {emptyContent[activeTab].description}
                    </p>

                    {activeTab === "threads" && (
                      <Link
                        to="/home"
                        className="flex items-center gap-2 bg-black hover:bg-gray-800 mt-5 px-5 py-2.5 rounded-full font-semibold text-white text-sm transition"
                      >
                        <Plus size={17} />
                        Tạo bài viết
                      </Link>
                    )}
                  </div>
                </section>
              </>
            )}

            {/* EMPTY PROFILE */}
            {!loading && !error && !profile && (
              <div className="px-5 py-20 text-center">
                <p className="text-gray-500 text-sm">
                  Không tìm thấy thông tin hồ sơ.
                </p>

                <button
                  type="button"
                  onClick={handleRetry}
                  className="bg-black mt-4 px-5 py-2.5 rounded-full font-semibold text-white text-sm"
                >
                  Thử lại
                </button>
              </div>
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
        <Link
          to="/home"
          aria-label="Trang chủ"
          className="hover:bg-gray-100 p-2 rounded-xl text-gray-500 transition"
        >
          <House size={24} />
        </Link>

        <Link
          to="/home"
          aria-label="Tìm kiếm"
          className="hover:bg-gray-100 p-2 rounded-xl text-gray-500 transition"
        >
          <Search size={24} />
        </Link>

        <Link
          to="/home"
          aria-label="Tạo bài viết"
          className="hover:bg-gray-100 p-2 rounded-xl text-gray-500 transition"
        >
          <Plus size={24} />
        </Link>

        <Link
          to="/activity"
          aria-label="Hoạt động"
          className="hover:bg-gray-100 p-2 rounded-xl text-gray-500 transition"
        >
          <Heart size={24} />
        </Link>

        <Link
          to="/profile"
          aria-label="Trang cá nhân"
          className="bg-gray-100 p-2 rounded-xl text-black"
        >
          <UserRound size={24} />
        </Link>
      </nav>
    </div>
  );
};

export default Profile;
