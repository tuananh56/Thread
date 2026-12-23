import PostMenu from "./PostMenu";
import InteractionBar from "./InteractionBar";

// Chuẩn hóa danh sách media
const getMediaList = (post) => {
  const rawMedia = post.media || post.images || post.attachments || [];

  const list = Array.isArray(rawMedia)
    ? rawMedia
    : Array.isArray(rawMedia?.data)
      ? rawMedia.data
      : [];

  return list
    .map((item) => {
      if (typeof item === "string") {
        return {
          url: item,
          type: "",
          poster: "",
        };
      }

      if (!item || typeof item !== "object") return null;

      return {
        url: item.url || item.media_url || item.original_url || item.path || "",
        type: item.type || item.mime_type || item.media_type || "",
        poster: item.thumbnail_url || item.poster || "",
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
      className="flex gap-3 p-4"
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
              <span className="text-gray-500 text-sm">{username}</span>
            )}

            {createdAt && (
              <span className="text-gray-400 text-xs">· {createdAt}</span>
            )}
          </div>

          <PostMenu
            postId={post.id}
            authorId={author.id ?? author.user_id}
            isOwner={isOwner}
            initialSaved={Boolean(post.is_saved ?? post.saved_by_user ?? false)}
            onAction={(action) => {
              console.log("Post menu action:", action, post.id);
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
      </div>
    </article>
  );
};

export default PostCard;
