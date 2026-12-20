
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getPostsFeed } from "../../services/postService";
import { LoaderCircle } from "lucide-react";

const EmbedPost = () => {
  const { username, id } = useParams();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchPost = async () => {
      try {
        setLoading(true);
        setError("");

        // Tạm thời tìm bài viết trong Feed hiện có.
        const response = await getPostsFeed({
          type: "for_you",
          page: 1,
          per_page: 100,
          signal: controller.signal,
        });

        const posts =
          response.data?.data ||
          response.data?.posts ||
          response.data ||
          [];

        if (!Array.isArray(posts)) {
          throw new Error("Dữ liệu bài viết không hợp lệ.");
        }

        const foundPost = posts.find(
          (item) => String(item.id) === String(id),
        );

        if (!foundPost) {
          throw new Error("Không tìm thấy bài viết.");
        }

        const author =
          foundPost.user ||
          foundPost.author ||
          foundPost.owner ||
          {};

        const postUsername = author.username || foundPost.username || "";

        if (
          postUsername &&
          postUsername.replace(/^@/, "").toLowerCase() !==
            username.replace(/^@/, "").toLowerCase()
        ) {
          throw new Error("Đường dẫn bài viết không hợp lệ.");
        }

        setPost(foundPost);
      } catch (err) {
        if (err.name === "CanceledError" || err.name === "AbortError") {
          return;
        }

        console.error("Lỗi lấy bài viết Embed:", err);
        setError(err.message || "Không thể tải bài viết.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchPost();

    return () => controller.abort();
  }, [id, username]);

  if (loading) {
    return (
      <div className="flex justify-center items-center bg-white min-h-screen">
        <LoaderCircle className="text-gray-500 animate-spin" size={28} />
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="flex justify-center items-center bg-white p-6 min-h-screen">
        <p className="text-gray-500 text-sm text-center">
          {error || "Không tìm thấy bài viết."}
        </p>
      </div>
    );
  }

  const author =
    post.user || post.author || post.owner || {};

  const content = post.content || post.body || post.text || "";

  const avatar =
    author.avatar_url ||
    author.avatar ||
    author.profile_picture ||
    "";

  const displayName =
    author.name ||
    author.display_name ||
    author.username ||
    "Người dùng";

  const postUsername = author.username
    ? `@${author.username.replace(/^@/, "")}`
    : "";

  const images = (post.media || post.images || post.attachments || [])
    .map((item) =>
      typeof item === "string"
        ? item
        : item.url || item.media_url || item.original_url,
    )
    .filter(Boolean);

  const createdAt = post.created_at
    ? new Date(post.created_at).toLocaleDateString("vi-VN")
    : "";

  return (
    <div className="bg-white p-4 min-h-screen">
      <article className="mx-auto p-4 border border-gray-200 rounded-2xl w-full max-w-xl">
        <div className="flex gap-3">
          {/* Avatar */}
          <div className="bg-gray-100 rounded-full w-10 h-10 overflow-hidden shrink-0">
            {avatar ? (
              <img
                src={avatar}
                alt={displayName}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="flex justify-center items-center h-full">
                ♙
              </div>
            )}
          </div>

          {/* Nội dung bài viết */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-sm">
                {displayName}
              </span>

              {postUsername && (
                <span className="text-gray-500 text-sm">
                  {postUsername}
                </span>
              )}

              {createdAt && (
                <span className="text-gray-400 text-xs">
                  · {createdAt}
                </span>
              )}
            </div>

            {content && (
              <p className="mt-2 text-sm break-words leading-6 whitespace-pre-wrap">
                {content}
              </p>
            )}

            {/* Ảnh bài viết */}
            {images.length > 0 && (
              <div
                className={`mt-3 grid gap-1 overflow-hidden rounded-xl ${
                  images.length > 1 ? "grid-cols-2" : "grid-cols-1"
                }`}
              >
                {images.slice(0, 4).map((image, index) => (
                  <img
                    key={index}
                    src={image}
                    alt="Ảnh bài viết"
                    className="rounded-lg w-full max-h-[400px] object-cover"
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-4 pt-3 border-gray-100 border-t text-center">
          <span className="font-semibold text-gray-500 text-xs">
            Threads
          </span>
        </div>
      </article>
    </div>
  );
};

export default EmbedPost;
