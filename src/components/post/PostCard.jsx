import PostMenu from "./PostMenu";
import InteractionBar from "./InteractionBar";
const PostCard = ({ post }) => {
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

  const avatar =
    author.avatar_url || author.avatar || author.profile_picture || "";

  const images = (post.media || post.images || post.attachments || [])
    .map((item) =>
      typeof item === "string"
        ? item
        : item.url || item.media_url || item.original_url,
    )
    .filter(Boolean);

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
      className="flex gap-3 p-4 border-gray-100 border-b"
    >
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
            <div className="flex justify-center items-center h-full">♙</div>
          )}
        </div>

        {/* Post content */}
        <div className="flex-1 min-w-0">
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
              initialSaved={Boolean(
                post.is_saved ?? post.saved_by_user ?? false,
              )}
              onAction={(action) => {
                console.log("Post menu action:", action, post.id);
              }}
            />
          </div>

          {content && (
            <p className="mt-2 text-sm break-words leading-6 whitespace-pre-wrap">
              {content}
            </p>
          )}

          {/* Post images */}
          {images.length > 0 && (
            <div
              className={`grid gap-1 mt-3 overflow-hidden rounded-xl ${
                images.length > 1 ? "grid-cols-2" : "grid-cols-1"
              }`}
            >
              {images.slice(0, 4).map((image, index) => (
                <img
                  key={index}
                  src={image}
                  alt="Ảnh bài viết"
                  loading="lazy"
                  className="rounded-lg w-full max-h-[400px] object-cover"
                />
              ))}
            </div>
          )}

          {/* Interaction counts - tạm thời */}
          <InteractionBar post={post} />
        </div>
      </div>
    </article>
  );
};

export default PostCard;
