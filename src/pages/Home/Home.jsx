import { getPostsFeed } from "../../services/postService";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { searchThreads } from "../../services/searchService";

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

  // Debounce tìm kiếm 600ms
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedKeyword(keyword.trim());
      setPage(1);
      setActiveTab("all");
    }, 600);

    return () => clearTimeout(timer);
  }, [keyword]);

  // Gọi API tìm kiếm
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


  // Tải bảng tin khi không có từ khóa tìm kiếm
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

        setPosts(getList(postCollection));

        const meta =
          payload.meta ??
          payload.pagination ??
          payload.posts?.meta ??
          payload.data?.meta ??
          payload;

        setFeedLastPage(
          Number(meta.last_page ?? meta.lastPage ?? 1) || 1,
        );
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
        setPosts([]);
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

  const getPostAuthor = (post) => post.user || post.author || post.owner || {};

  const getPostContent = (post) => post.content || post.body || post.text || "";

  const getPostAvatar = (post) => {
    const author = getPostAuthor(post);

    return author.avatar_url || author.avatar || author.profile_picture || "";
  };

  const getPostImages = (post) => {
    const media = post.media || post.images || post.attachments || [];

    if (!Array.isArray(media)) return [];

    return media
      .map((item) =>
        typeof item === "string"
          ? item
          : item.url || item.media_url || item.original_url,
      )
      .filter(Boolean);
  };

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
                className="flex items-center gap-4 bg-gray-100 px-4 py-3 rounded-xl font-semibold"
              >
                <span className="text-xl">⌂</span>
                Trang chủ
              </Link>

              <button
                onClick={() => document.getElementById("home-search")?.focus()}
                className="flex items-center gap-4 hover:bg-gray-100 px-4 py-3 rounded-xl w-full text-gray-600 transition"
              >
                <span className="text-xl">⌕</span>
                Tìm kiếm
              </button>

              <Link
                to="/activity"
                className="flex items-center gap-4 hover:bg-gray-100 px-4 py-3 rounded-xl text-gray-600 transition"
              >
                <span className="text-xl">♡</span>
                Hoạt động
              </Link>

              <Link
                to="/profile"
                className="flex items-center gap-4 hover:bg-gray-100 px-4 py-3 rounded-xl text-gray-600 transition"
              >
                <span className="text-xl">♙</span>
                Trang cá nhân
              </Link>
            </nav>
          </div>

          <div className="space-y-3">
            <button className="hover:bg-gray-100 px-4 py-3 rounded-xl w-full text-gray-600 text-left transition">
              ⚙ Cài đặt
            </button>

            <div className="flex items-center gap-3 pt-4 border-gray-100 border-t">
              <div className="flex justify-center items-center bg-gray-200 rounded-full w-10 h-10 overflow-hidden">
                {currentUser?.avatar_url ? (
                  <img
                    src={currentUser.avatar_url}
                    alt="Avatar"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span>♙</span>
                )}
              </div>

              <div className="min-w-0">
                <p className="font-semibold text-sm truncate">
                  {currentUser?.name || currentUser?.username || "Tài khoản"}
                </p>
                <p className="text-gray-500 text-xs truncate">
                  {currentUser?.email || ""}
                </p>
              </div>
            </div>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="flex-1 pb-20 md:pb-8 border-gray-100 border-r min-w-0">
          <header className="top-0 z-10 sticky bg-white/90 backdrop-blur px-5 py-4 border-gray-100 border-b">
            <div className="mx-auto max-w-[650px]">
              <h1 className="mb-4 font-bold text-xl">
                {debouncedKeyword ? "Khám phá" : "Dành cho bạn"}
              </h1>

              <div className="flex items-center gap-3 bg-gray-100 px-4 py-3 rounded-xl focus-within:ring-2 focus-within:ring-gray-300">
                <span className="text-gray-500 text-lg">⌕</span>

                <input
                  id="home-search"
                  type="search"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Tìm kiếm chủ đề hoặc người dùng..."
                  className="bg-transparent outline-none w-full placeholder:text-gray-500 text-sm"
                />

                {keyword && (
                  <button
                    onClick={() => setKeyword("")}
                    className="text-gray-500 hover:text-black text-sm"
                    aria-label="Xóa tìm kiếm"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>
          </header>

          <div className="mx-auto max-w-[650px]">
            {/* TABS */}
            {debouncedKeyword && (
              <div className="top-[105px] z-[5] sticky flex bg-white border-gray-100 border-b">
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
                        : "border-transparent text-gray-400 hover:text-black"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}

            <section className="px-5">
              {!debouncedKeyword && (
                <section>
                  {feedLoading && (
                    <div className="space-y-5 py-8">
                      {[1, 2, 3].map((item) => (
                        <div key={item} className="flex gap-3 animate-pulse">
                          <div className="bg-gray-200 rounded-full w-11 h-11" />
                          <div className="flex-1 space-y-3">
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
                        className="px-5 py-2 border border-gray-300 rounded-full font-semibold text-sm"
                      >
                        Thử tải lại
                      </button>
                    </div>
                  )}

                  {!feedLoading && !feedError && posts.length === 0 && (
                    <div className="py-20 text-center">
                      <h2 className="font-semibold">Chưa có bài viết nào</h2>
                      <p className="mt-2 text-gray-500 text-sm">
                        Hiện chưa có nội dung trong bảng tin.
                      </p>
                    </div>
                  )}

                  {!feedLoading && !feedError && posts.length > 0 && (
                    <div className="divide-y divide-gray-100">
                      {posts.map((post, index) => {
                        const author = getPostAuthor(post);
                        const images = getPostImages(post);

                        return (
                          <article key={post.id || index} className="px-5 py-5">
                            <div className="flex gap-3">
                              <div className="bg-gray-100 rounded-full w-10 h-10 overflow-hidden shrink-0">
                                {getPostAvatar(post) ? (
                                  <img
                                    src={getPostAvatar(post)}
                                    alt="Avatar"
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <div className="flex justify-center items-center h-full">
                                    ♙
                                  </div>
                                )}
                              </div>

                              <div className="flex-1 min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-semibold text-sm">
                                    {author.name ||
                                      author.display_name ||
                                      author.username ||
                                      "Người dùng"}
                                  </span>

                                  {author.username && (
                                    <span className="text-gray-500 text-sm">
                                      @{author.username.replace(/^@/, "")}
                                    </span>
                                  )}

                                  {post.created_at && (
                                    <span className="text-gray-400 text-xs">
                                      ·{" "}
                                      {new Date(
                                        post.created_at,
                                      ).toLocaleDateString("vi-VN")}
                                    </span>
                                  )}
                                </div>

                                {getPostContent(post) && (
                                  <p className="mt-2 text-sm break-words leading-6 whitespace-pre-wrap">
                                    {getPostContent(post)}
                                  </p>
                                )}

                                {images.length > 0 && (
                                  <div
                                    className={`grid gap-1 mt-3 overflow-hidden rounded-xl ${
                                      images.length > 1
                                        ? "grid-cols-2"
                                        : "grid-cols-1"
                                    }`}
                                  >
                                    {images
                                      .slice(0, 4)
                                      .map((image, imageIndex) => (
                                        <img
                                          key={imageIndex}
                                          src={image}
                                          alt="Ảnh bài viết"
                                          loading="lazy"
                                          className="rounded-lg w-full max-h-[400px] object-cover"
                                        />
                                      ))}
                                  </div>
                                )}

                                <div className="flex items-center gap-7 mt-4 text-gray-500 text-sm">
                                  <span>
                                    ♡ {post.likes_count ?? post.likes ?? 0}
                                  </span>
                                  <span>
                                    ◯{" "}
                                    {post.comments_count ?? post.comments ?? 0}
                                  </span>
                                  <span>↗</span>
                                </div>
                              </div>
                            </div>
                          </article>
                        );
                      })}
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

                      <span className="text-gray-500 text-sm">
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

              {loading && (
                <div className="space-y-5 py-8">
                  {[1, 2, 3, 4].map((item) => (
                    <div key={item} className="flex gap-3 animate-pulse">
                      <div className="bg-gray-200 rounded-full w-11 h-11" />
                      <div className="flex-1 space-y-2 pt-1">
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

              {debouncedKeyword && !loading && !error && (
                <>
                  {/* TOPICS */}
                  {displayedTopics.length > 0 && (
                    <div className="py-5">
                      {activeTab === "all" && (
                        <h2 className="mb-3 font-bold text-gray-500 text-sm">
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
                              <p className="mt-1 text-gray-500 text-sm line-clamp-2">
                                {getTopicDescription(topic)}
                              </p>
                            </div>

                            <button className="hover:bg-gray-100 px-4 py-2 border border-gray-300 rounded-full font-semibold text-sm transition">
                              Xem
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* USERS */}
                  {displayedUsers.length > 0 && (
                    <div className="py-5">
                      {activeTab === "all" && (
                        <h2 className="mb-3 font-bold text-gray-500 text-sm">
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
                                  ♙
                                </div>
                              )}
                            </div>

                            <div className="flex-1 min-w-0">
                              <h3 className="font-semibold truncate">
                                {getUserName(user)}
                              </h3>
                              <p className="text-gray-500 text-sm truncate">
                                {getUsername(user)}
                              </p>
                              {user.bio && (
                                <p className="mt-1 text-gray-500 text-sm line-clamp-2">
                                  {user.bio}
                                </p>
                              )}
                            </div>

                            <button className="hover:bg-gray-100 px-4 py-2 border border-gray-300 rounded-full font-semibold text-sm transition">
                              Theo dõi
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {!displayedTopics.length && !displayedUsers.length && (
                    <div className="py-20 text-center">
                      <div className="mb-3 text-4xl">⌕</div>
                      <h2 className="font-semibold">Không tìm thấy kết quả</h2>
                      <p className="mt-2 text-gray-500 text-sm">
                        Thử tìm kiếm bằng từ khóa khác.
                      </p>
                    </div>
                  )}

                  {/* PAGINATION */}
                  {pagination.lastPage > 1 && (
                    <div className="flex justify-center items-center gap-4 py-6 border-gray-100 border-t">
                      <button
                        disabled={page <= 1}
                        onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                        className="disabled:opacity-40 px-4 py-2 border border-gray-300 rounded-full text-sm"
                      >
                        Trước
                      </button>

                      <span className="text-gray-500 text-sm">
                        Trang {pagination.currentPage} / {pagination.lastPage}
                      </span>

                      <button
                        disabled={page >= pagination.lastPage}
                        onClick={() => setPage((prev) => prev + 1)}
                        className="disabled:opacity-40 px-4 py-2 border border-gray-300 rounded-full text-sm"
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
        <button
          onClick={() => document.getElementById("home-search")?.focus()}
          className="text-xl"
          aria-label="Tìm kiếm"
        >
          ⌕
        </button>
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

export default Home;
