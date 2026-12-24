import ThemeSettingsModal from "../../components/settings/ThemeSettingsModal";
import CreatePostModal from "../../components/post/CreatePostModal";
import PostCard from "../../components/post/PostCard";
import { getPostsFeed } from "../../services/postService";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { searchThreads } from "../../services/searchService";
import {
  House,
  Search,
  Plus,
  Heart,
  UserRound,
  Menu,
  Settings,
  MoreHorizontal,
  X,
  AtSign,
  Compass,
} from "lucide-react";

const getList = (value) => {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.data)) return value.data;
  if (Array.isArray(value?.items)) return value.items;
  return [];
};

const Home = () => {
  const [keyword, setKeyword] = useState("");
  const [debouncedKeyword, setDebouncedKeyword] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [page, setPage] = useState(1);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [topics, setTopics] = useState([]);
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    lastPage: 1,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchRetry, setSearchRetry] = useState(0);

  const [posts, setPosts] = useState([]);
  const [feedPage, setFeedPage] = useState(1);
  const [feedLastPage, setFeedLastPage] = useState(1);
  const [feedLoading, setFeedLoading] = useState(false);
  const [feedError, setFeedError] = useState("");
  const [feedRetry, setFeedRetry] = useState(0);

  const currentUser = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  }, []);

  // Debounce tìm kiếm
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedKeyword(keyword.trim());
      setPage(1);
      setActiveTab("all");
    }, 600);

    return () => clearTimeout(timer);
  }, [keyword]);

  // Tìm kiếm
  useEffect(() => {
    if (!debouncedKeyword) {
      setTopics([]);
      setUsers([]);
      setError("");
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    const fetchSearch = async () => {
      setLoading(true);
      setError("");

      try {
        const result = await searchThreads({
          q: debouncedKeyword,
          page,
          per_page_topics: 10,
          per_page_users: 10,
          signal: controller.signal,
        });

        if (!result?.success) {
          throw new Error(result?.message || "Không thể tìm kiếm.");
        }

        const payload = result.data ?? result;

        setTopics(getList(payload.topics ?? payload.data?.topics));
        setUsers(getList(payload.users ?? payload.data?.users));

        const meta =
          payload.meta ?? payload.pagination ?? payload.topics?.meta ?? {};

        setPagination({
          currentPage: Number(meta.current_page || page),
          lastPage: Number(meta.last_page || 1),
        });
      } catch (err) {
        if (err.name === "CanceledError" || err.code === "ERR_CANCELED") {
          return;
        }

        console.error("SEARCH ERROR:", err.response?.data || err);

        setTopics([]);
        setUsers([]);
        setError(
          err.response?.data?.message ||
            err.message ||
            "Đã xảy ra lỗi khi tìm kiếm.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchSearch();

    return () => controller.abort();
  }, [debouncedKeyword, page, searchRetry]);

  // Tải bảng tin
  useEffect(() => {
    if (debouncedKeyword) {
      setFeedLoading(false);
      return;
    }

    const controller = new AbortController();

    const fetchFeed = async () => {
      setFeedLoading(true);
      setFeedError("");

      try {
        const result = await getPostsFeed({
          type: "for_you",
          page: feedPage,
          per_page: 10,
          signal: controller.signal,
        });

        if (!result?.success) {
          throw new Error(result?.message || "Không thể tải bảng tin.");
        }

        const payload = result.data ?? result;

        const postCollection =
          payload.posts ??
          payload.data?.posts ??
          payload.data ??
          payload.items ??
          payload;

        const newPosts = getList(postCollection);

        setPosts((previousPosts) => {
          if (feedPage === 1) return newPosts;

          const existingIds = new Set(
            previousPosts.map((post) => post.id).filter(Boolean),
          );

          const uniqueNewPosts = newPosts.filter((post) => {
            if (post.id == null) return true;
            if (existingIds.has(post.id)) return false;

            existingIds.add(post.id);
            return true;
          });

          return [...previousPosts, ...uniqueNewPosts];
        });

        const meta =
          payload.meta ??
          payload.pagination ??
          payload.posts?.meta ??
          payload.data?.meta ??
          payload;

        setFeedLastPage(Number(meta.last_page ?? meta.lastPage ?? 1) || 1);
      } catch (err) {
        if (
          err.name === "CanceledError" ||
          err.code === "ERR_CANCELED" ||
          controller.signal.aborted
        ) {
          return;
        }

        console.error("FEED ERROR:", err.response?.data || err);

        setFeedError(
          err.response?.data?.message ||
            err.message ||
            "Không thể tải bảng tin.",
        );

        if (feedPage === 1) setPosts([]);
      } finally {
        if (!controller.signal.aborted) {
          setFeedLoading(false);
        }
      }
    };

    fetchFeed();

    return () => controller.abort();
  }, [debouncedKeyword, feedPage, feedRetry]);

  const displayedTopics = activeTab === "users" ? [] : topics;
  const displayedUsers = activeTab === "topics" ? [] : users;

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setPage(1);
  };

  const getTopicName = (topic) =>
    topic.name || topic.title || topic.slug || "Chủ đề";

  const getTopicDescription = (topic) =>
    topic.description ||
    topic.bio ||
    "Khám phá các cuộc trò chuyện về chủ đề này.";

  const getUserName = (user) =>
    user.name || user.display_name || user.username || "Người dùng";

  const getUsername = (user) =>
    user.username ? `@${user.username.replace(/^@/, "")}` : "";

  const getAvatar = (user) =>
    user.avatar_url || user.avatar || user.profile_picture || "";

  const navigationItems = [
    { label: "Trang chủ", icon: House, to: "/home", active: true },
    {
      label: "Tìm kiếm",
      icon: Search,
      action: () => document.getElementById("home-search")?.focus(),
    },
    { label: "Khám phá", icon: Compass, to: "/search" },
    { label: "Hoạt động", icon: Heart, to: "/activity" },
    { label: "Trang cá nhân", icon: UserRound, to: "/profile" },
  ];

  return (
    <div className="box-border min-h-screen theme-surface">
      <div className="flex mx-auto max-w-[1260px] min-h-screen">
        {/* LEFT SIDEBAR */}
        <aside className="hidden md:flex flex-col justify-between px-5 py-7 theme-border border-r w-[245px] shrink-0">
          <div>
            <Link
              to="/home"
              className="block mb-12 px-3 font-bold text-[30px] tracking-tight"
            >
              Threads
            </Link>

            <nav className="space-y-2">
              {navigationItems.map((item) => {
                const Icon = item.icon;
                const className = `flex w-full items-center gap-4 rounded-xl px-4 py-3.5 text-[15px] transition ${
                  item.active
                    ? "theme-card font-semibold"
                    : "theme-muted theme-hover"
                }`;

                if (item.action) {
                  return (
                    <button
                      key={item.label}
                      onClick={item.action}
                      className={className}
                    >
                      <Icon size={23} strokeWidth={1.8} />
                      {item.label}
                    </button>
                  );
                }

                return (
                  <Link key={item.label} to={item.to} className={className}>
                    <Icon size={23} strokeWidth={1.8} />
                    {item.label}
                  </Link>
                );
              })}

              <button
                onClick={() => setIsCreateOpen(true)}
                className="flex justify-center items-center gap-2 bg-black hover:bg-gray-800 mt-3 px-4 py-3.5 rounded-xl w-full font-semibold text-white text-sm transition"
              >
                <Plus size={20} />
                Tạo bài viết
              </button>
            </nav>
          </div>

          <div>
            <button
              type="button"
              onClick={() => setIsSettingsOpen(true)}
              className="flex items-center gap-4 hover:bg-gray-100 px-4 py-3 rounded-xl w-full text-gray-600 transition"
            >
              <Settings size={22} />
              Cài đặt
            </button>

            <div className="flex items-center gap-3 mt-4 pt-5 border-gray-100 border-t">
              <div className="bg-gray-100 rounded-full w-10 h-10 overflow-hidden shrink-0">
                {getAvatar(currentUser || {}) ? (
                  <img
                    src={getAvatar(currentUser)}
                    alt="Avatar"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex justify-center items-center h-full">
                    <UserRound size={20} />
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm truncate">
                  {currentUser?.name || currentUser?.username || "Tài khoản"}
                </p>
                <p className="text-xs truncate theme-muted">
                  {currentUser?.email || ""}
                </p>
              </div>

              <MoreHorizontal size={20} className="theme-muted" />
            </div>
          </div>
        </aside>

        {/* MAIN FEED */}
        <main className="flex-1 pb-20 md:pb-8 border-gray-100 border-r min-w-0">
          <header className="top-0 z-20 sticky backdrop-blur px-5 py-4 theme-border border-b theme-surface">
            <div className="mx-auto max-w-[620px]">
              <div className="flex justify-between items-center mb-4">
                <h1 className="font-bold text-xl tracking-tight">
                  {debouncedKeyword ? "Tìm kiếm" : "Dành cho bạn"}
                </h1>
                <button
                  onClick={() => setIsCreateOpen(true)}
                  className="md:hidden hover:bg-gray-100 p-2 rounded-full transition"
                  aria-label="Tạo bài viết"
                >
                  <Plus size={22} />
                </button>
              </div>

              <div className="flex items-center gap-3 px-4 py-3 border theme-border rounded-full transition theme-card">
                <Search size={19} className="theme-muted shrink-0" />

                <input
                  id="home-search"
                  type="search"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Tìm kiếm"
                  className="bg-transparent outline-none w-full text-sm placeholder:theme-muted"
                />

                {keyword && (
                  <button
                    onClick={() => setKeyword("")}
                    className="hover:text-black theme-muted"
                    aria-label="Xóa tìm kiếm"
                  >
                    <X size={18} />
                  </button>
                )}
              </div>
            </div>
          </header>

          <div className="mx-auto max-w-[620px]">
            {/* SEARCH TABS */}
            {debouncedKeyword && (
              <div className="top-[125px] z-10 sticky flex bg-white border-gray-100 border-b">
                {[
                  { id: "all", label: "Tất cả" },
                  { id: "topics", label: "Chủ đề" },
                  { id: "users", label: "Người dùng" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => handleTabChange(tab.id)}
                    className={`flex-1 border-b-2 py-4 text-sm font-semibold transition ${
                      activeTab === tab.id
                        ? "border-black text-black"
                        : "border-transparent theme-muted hover:text-black"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}

            <section className="px-5">
              {/* FEED */}
              {!debouncedKeyword && (
                <section>
                  {feedLoading && posts.length === 0 && (
                    <div className="space-y-6 py-8">
                      {[1, 2, 3].map((item) => (
                        <div key={item} className="flex gap-3 animate-pulse">
                          <div className="bg-gray-200 rounded-full w-11 h-11" />
                          <div className="flex-1 space-y-3 pt-1">
                            <div className="bg-gray-200 rounded w-1/3 h-3" />
                            <div className="bg-gray-100 rounded w-full h-3" />
                            <div className="bg-gray-100 rounded w-2/3 h-3" />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {feedError && !feedLoading && (
                    <div className="py-12 text-center">
                      <p className="mb-3 text-red-500 text-sm">{feedError}</p>
                      <button
                        onClick={() => setFeedRetry((prev) => prev + 1)}
                        className="hover:bg-gray-50 px-5 py-2 border border-gray-300 rounded-full font-semibold text-sm"
                      >
                        Thử tải lại
                      </button>
                    </div>
                  )}

                  {!feedLoading && !feedError && posts.length === 0 && (
                    <div className="py-20 text-center">
                      <h2 className="font-semibold">Chưa có bài viết nào</h2>
                      <p className="mt-2 text-sm theme-muted">
                        Hiện chưa có nội dung trong bảng tin.
                      </p>
                    </div>
                  )}

                  {posts.length > 0 && (
                    <div className="py-5">
                      <div className="mx-auto border theme-border rounded-xl w-full max-w-3xl overflow-hidden theme-card">
                        <div className="max-h-[calc(100vh-100px)] overflow-y-auto scrollbar-hide">
                          {posts.map((post, index) => (
                            <div
                              key={post.id || index}
                              className="theme-border border-b last:border-b-0"
                            >
                              <PostCard
                                post={post}
                                onReplySuccess={(postId) => {
                                  setPosts((prevPosts) =>
                                    prevPosts.map((item) =>
                                      String(item.id) === String(postId)
                                        ? {
                                            ...item,
                                            replies_count:
                                              Number(item.replies_count ?? 0) +
                                              1,
                                          }
                                        : item,
                                    ),
                                  );
                                }}
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {!feedLoading && !feedError && feedLastPage > 1 && (
                    <div className="flex justify-center items-center gap-4 py-6 border-gray-100 border-t">
                      <button
                        disabled={feedPage <= 1}
                        onClick={() =>
                          setFeedPage((prev) => Math.max(1, prev - 1))
                        }
                        className="disabled:opacity-40 px-4 py-2 border rounded-full text-sm"
                      >
                        Trước
                      </button>

                      <span className="text-sm theme-muted">
                        Trang {feedPage} / {feedLastPage}
                      </span>

                      <button
                        disabled={feedPage >= feedLastPage}
                        onClick={() => setFeedPage((prev) => prev + 1)}
                        className="disabled:opacity-40 px-4 py-2 border rounded-full text-sm"
                      >
                        Tiếp
                      </button>
                    </div>
                  )}
                </section>
              )}

              {/* SEARCH LOADING */}
              {loading && (
                <div className="space-y-5 py-8">
                  {[1, 2, 3].map((item) => (
                    <div key={item} className="flex gap-3 animate-pulse">
                      <div className="bg-gray-200 rounded-full w-11 h-11" />
                      <div className="flex-1 space-y-3">
                        <div className="bg-gray-200 rounded w-1/3 h-3" />
                        <div className="bg-gray-100 rounded w-2/3 h-3" />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {error && !loading && (
                <div className="py-12 text-center">
                  <p className="mb-3 text-red-500 text-sm">{error}</p>
                  <button
                    onClick={() => setSearchRetry((prev) => prev + 1)}
                    className="hover:bg-gray-50 px-5 py-2 border border-gray-300 rounded-full font-semibold text-sm"
                  >
                    Thử lại
                  </button>
                </div>
              )}

              {/* SEARCH RESULTS */}
              {debouncedKeyword && !loading && !error && (
                <>
                  {displayedTopics.length > 0 && (
                    <div className="py-5">
                      {activeTab === "all" && (
                        <h2 className="mb-3 font-bold text-xs tracking-wider theme-muted">
                          CHỦ ĐỀ
                        </h2>
                      )}

                      <div className="divide-y divide-gray-100">
                        {displayedTopics.map((topic, index) => (
                          <div
                            key={topic.id || topic.slug || index}
                            className="flex items-center gap-3 py-4"
                          >
                            <div className="flex justify-center items-center bg-gray-100 rounded-full w-12 h-12 font-bold text-xl shrink-0">
                              #
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="font-semibold truncate">
                                {getTopicName(topic)}
                              </h3>
                              <p className="mt-1 text-sm line-clamp-2 theme-muted">
                                {getTopicDescription(topic)}
                              </p>
                            </div>
                            <button className="hover:bg-gray-50 px-4 py-2 border border-gray-300 rounded-full font-semibold text-sm">
                              Xem
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {displayedUsers.length > 0 && (
                    <div className="py-5">
                      {activeTab === "all" && (
                        <h2 className="mb-3 font-bold text-xs tracking-wider theme-muted">
                          NGƯỜI DÙNG
                        </h2>
                      )}

                      <div className="divide-y divide-gray-100">
                        {displayedUsers.map((user, index) => (
                          <div
                            key={user.id || user.username || index}
                            className="flex items-center gap-3 py-4"
                          >
                            <div className="bg-gray-100 rounded-full w-12 h-12 overflow-hidden shrink-0">
                              {getAvatar(user) ? (
                                <img
                                  src={getAvatar(user)}
                                  alt={getUserName(user)}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="flex justify-center items-center h-full text-xl">
                                  <UserRound />
                                </div>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="font-semibold truncate">
                                {getUserName(user)}
                              </h3>
                              <p className="text-sm truncate theme-muted">
                                {getUsername(user)}
                              </p>
                              {user.bio && (
                                <p className="mt-1 text-sm line-clamp-2 theme-muted">
                                  {user.bio}
                                </p>
                              )}
                            </div>
                            <button className="hover:bg-gray-50 px-4 py-2 border border-gray-300 rounded-full font-semibold text-sm">
                              Theo dõi
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {!displayedTopics.length && !displayedUsers.length && (
                    <div className="py-20 text-center">
                      <Search
                        size={32}
                        className="mx-auto mb-3 text-gray-300"
                      />
                      <h2 className="font-semibold">Không tìm thấy kết quả</h2>
                      <p className="mt-2 text-sm theme-muted">
                        Thử tìm kiếm bằng từ khóa khác.
                      </p>
                    </div>
                  )}

                  {pagination.lastPage > 1 && (
                    <div className="flex justify-center items-center gap-4 py-6 border-gray-100 border-t">
                      <button
                        disabled={page <= 1}
                        onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                        className="disabled:opacity-40 px-4 py-2 border rounded-full text-sm"
                      >
                        Trước
                      </button>
                      <span className="text-sm theme-muted">
                        Trang {pagination.currentPage} / {pagination.lastPage}
                      </span>
                      <button
                        disabled={page >= pagination.lastPage}
                        onClick={() => setPage((prev) => prev + 1)}
                        className="disabled:opacity-40 px-4 py-2 border rounded-full text-sm"
                      >
                        Tiếp
                      </button>
                    </div>
                  )}
                </>
              )}
            </section>
          </div>
        </main>

        {/* RIGHT SIDEBAR */}
        <aside className="hidden lg:block px-6 py-8 w-[300px] shrink-0">
          <div className="top-8 sticky space-y-6">
            <div>
              <h2 className="mb-4 font-bold text-sm theme-muted">
                Giới thiệu
              </h2>
              <div className="p-5 border theme-border rounded-2xl theme-card">
                <h3 className="mb-2 font-bold">Threads</h3>
                <p className="text-sm leading-6 theme-muted">
                  Nơi chia sẻ suy nghĩ, khám phá chủ đề và kết nối với mọi
                  người.
                </p>
              </div>
            </div>

            <div>
              <h2 className="mb-3 font-bold text-sm theme-muted">
                Khám phá Threads
              </h2>
              <Link
                to="/search"
                className="flex items-center gap-3 hover:bg-gray-50 px-3 py-3 rounded-xl text-gray-600 text-sm transition"
              >
                <Compass size={20} />
                Tìm kiếm chủ đề mới
              </Link>
              <Link
                to="/profile"
                className="flex items-center gap-3 hover:bg-gray-50 px-3 py-3 rounded-xl text-gray-600 text-sm transition"
              >
                <AtSign size={20} />
                Hoàn thiện trang cá nhân
              </Link>
            </div>

            <div className="pt-5 border-gray-100 border-t text-xs leading-6 theme-muted">
              <p>Giới thiệu · Trợ giúp · Quyền riêng tư · Điều khoản</p>
              <p className="mt-2">© 2026 Threads Clone</p>
            </div>
          </div>
        </aside>
      </div>

      {/* MOBILE BOTTOM NAV */}
      <nav className="md:hidden right-0 bottom-0 left-0 z-30 fixed flex justify-around px-3 py-3 theme-border border-t theme-surface">
        <Link to="/home" aria-label="Trang chủ" className="p-2">
          <House size={25} />
        </Link>
        <button
          onClick={() => document.getElementById("home-search")?.focus()}
          aria-label="Tìm kiếm"
          className="p-2"
        >
          <Search size={25} />
        </button>
        <button
          onClick={() => setIsCreateOpen(true)}
          aria-label="Tạo bài viết"
          className="p-2"
        >
          <Plus size={25} />
        </button>
        <Link to="/activity" aria-label="Hoạt động" className="p-2">
          <Heart size={25} />
        </Link>
        <Link to="/profile" aria-label="Trang cá nhân" className="p-2">
          <UserRound size={25} />
        </Link>
      </nav>

      {/* CREATE POST MODAL */}
      {isCreateOpen && (
        <CreatePostModal
          currentUser={currentUser}
          onClose={() => setIsCreateOpen(false)}
          onSuccess={() => {
            setFeedPage(1);
            setFeedRetry((prev) => prev + 1);
          }}
        />
      )}
      {isSettingsOpen && (
        <ThemeSettingsModal onClose={() => setIsSettingsOpen(false)} />
      )}
    </div>
  );
};

export default Home;
