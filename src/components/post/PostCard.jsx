import { useState } from "react";
import EditPostModal from "./EditPostModal";
import PostMenu from "./PostMenu";
import InteractionBar from "./InteractionBar";

// Chuẩn hóa URL ảnh/video
const normalizeMediaUrl = (value) => {
  if (!value || typeof value !== "string") return "";

  let url = value.trim();

  // Xử lý dấu ngoặc và dấu nháy thừa
  url = url.replace(/^[\s"'[\]]+|[\s"'[\]]+$/g, "");

  if (!url) return "";

  // URL đầy đủ
  if (/^https?:\/\//i.test(url)) {
    return url;
  }

  // Đường dẫn tương đối
  return `https://files.f8.edu.vn/f8-threads/${url.replace(/^\/+/, "")}`;
};

// Chuẩn hóa danh sách media
const getMediaList = (post) => {
  const rawMedia =
    post.media_urls ?? post.media ?? post.images ?? post.attachments ?? [];

  let list = [];

  if (Array.isArray(rawMedia)) {
    list = rawMedia;
  } else if (typeof rawMedia === "string") {
    try {
      const parsed = JSON.parse(rawMedia);

      list = Array.isArray(parsed) ? parsed : [parsed];
    } catch {
      // Trường hợp API trả về chuỗi URL không đúng JSON
      list = rawMedia.split(",");
    }
  } else if (Array.isArray(rawMedia?.data)) {
    list = rawMedia.data;
  }

  return list
    .map((item) => {
      if (typeof item === "string") {
        return {
          url: normalizeMediaUrl(item),
          type: "",
          poster: "",
        };
      }

      if (!item || typeof item !== "object") return null;

      return {
        url: normalizeMediaUrl(
          item.url || item.media_url || item.original_url || item.path || "",
        ),
        type: item.type || item.mime_type || item.media_type || "",
        poster: normalizeMediaUrl(item.thumbnail_url || item.poster || ""),
      };
    })
    .filter((item) => item?.url);
};

// Nhận diện video
const isVideo = (media) => {
  const type = media.type.toLowerCase();
  const url = media.url.split("?")[0].toLowerCase();

  return (
    type.startsWith("video/") ||
    type === "video" ||
    /\.(mp4|webm|ogg|mov|m4v)$/i.test(url)
  );
};

const PostCard = ({ post, onReplySuccess }) => {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const author = post.user || post.author || post.owner || {};

  const currentUser = (() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  })();

  const authorId = author.id ?? author.user_id;
  const currentUserId = currentUser?.id ?? currentUser?.user?.id;

  const isOwner =
    authorId != null &&
    currentUserId != null &&
    String(authorId) === String(currentUserId);

  const content = post.content || post.body || post.text || "";

  const currentUserAvatar =
    currentUser?.avatar_url ||
    currentUser?.avatar ||
    currentUser?.profile_picture ||
    currentUser?.photo_url ||
    "";

  const authorAvatar =
    author.avatar_url ||
    author.avatar ||
    author.profile_picture ||
    author.photo_url ||
    "";

  const avatar = isOwner ? currentUserAvatar || authorAvatar : authorAvatar;

  const mediaList = getMediaList(post);
  // console.log("POST ID:", post.id);

  // console.log("POST MEDIA RAW:", post.media);

  // console.log("POST MEDIA NORMALIZED:", mediaList);

  // console.log("FULL POST JSON:", JSON.stringify(post, null, 2));

  const displayName =
    author.name || author.display_name || author.username || "Người dùng";

  const username = author.username
    ? `@${author.username.replace(/^@/, "")}`
    : "";

  const createdAt = post.created_at
    ? new Date(post.created_at).toLocaleDateString("vi-VN")
    : "";

  return (
    <article
      id={`post-${post.id}`}
      data-post-id={post.id}
      className="flex gap-3 p-4 theme-card"
    >
      {/* Avatar */}
      <div className="bg-gray-100 rounded-full w-10 h-10 overflow-hidden shrink-0">
        {avatar ? (
          <img
            src={avatar}
            alt={displayName}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="flex justify-center items-center h-full">♙</div>
        )}
      </div>

      {/* Post content */}
      <div className="flex-1 min-w-0">
        {/* Header */}
        <div className="flex justify-between items-center gap-2">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="font-semibold text-sm">{displayName}</span>

            {username && (
              <span className="text-sm theme-muted">{username}</span>
            )}

            {createdAt && (
              <span className="text-xs theme-muted">· {createdAt}</span>
            )}
          </div>

          <PostMenu
            postId={post.id}
            authorId={author.id ?? author.user_id}
            isOwner={isOwner}
            initialSaved={Boolean(post.is_saved ?? post.saved_by_user ?? false)}
            onAction={(action) => {
              if (action === "edit" && isOwner) {
                setIsEditOpen(true);
              }
            }}
          />
        </div>

        {/* Text */}
        {content && (
          <p className="mt-2 text-sm break-words leading-6 whitespace-pre-wrap">
            {content}
          </p>
        )}

        {/* Media */}
        {mediaList.length > 0 && (
          <div
            className={`grid gap-1 mt-3 overflow-hidden rounded-xl ${
              mediaList.length > 1 ? "grid-cols-2" : "grid-cols-1"
            }`}
          >
            {mediaList.slice(0, 4).map((media, index) => (
              <div
                key={`${media.url}-${index}`}
                className="relative bg-gray-100 rounded-lg overflow-hidden"
              >
                {isVideo(media) ? (
                  <video
                    src={media.url}
                    poster={media.poster || undefined}
                    controls
                    playsInline
                    preload="metadata"
                    className="block w-full max-h-[400px] object-contain"
                  >
                    Trình duyệt không hỗ trợ phát video.
                  </video>
                ) : (
                  <img
                    src={media.url}
                    alt={`Media bài viết ${index + 1}`}
                    loading="lazy"
                    className="block rounded-lg w-full max-h-[400px] object-cover"
                  />
                )}
              </div>
            ))}
          </div>
        )}

        {/* Interaction */}
        <InteractionBar post={post} onReplySuccess={onReplySuccess} />

        {/* Edit Post Modal */}
        {isEditOpen && (
          <EditPostModal
            post={post}
            onClose={() => setIsEditOpen(false)}
            onSuccess={() => {
              setIsEditOpen(false);
              window.location.reload();
            }}
          />
        )}
      </div>
    </article>
  );
};

export default PostCard;
