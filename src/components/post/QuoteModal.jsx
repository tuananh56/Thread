
import { useState } from "react";
import { X, ImagePlus } from "lucide-react";

const QuoteModal = ({ post, onClose, onSubmit }) => {
  const [content, setContent] = useState("");

  const author =
    post.user?.username ||
    post.author?.username ||
    post.username ||
    "user";

  const displayName =
    post.user?.name ||
    post.author?.name ||
    post.name ||
    author;

  const avatar =
    post.user?.avatar_url ||
    post.user?.avatar ||
    post.author?.avatar_url ||
    post.author?.avatar ||
    post.avatar_url ||
    post.avatar;

  const postContent =
    post.content || post.text || post.body || "";

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!content.trim()) return;

    if (onSubmit) {
      onSubmit({
        content: content.trim(),
        quotedPost: post,
      });
    }
  };

  return (
    <div
      className="z-50 fixed inset-0 flex justify-center items-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white shadow-xl p-5 rounded-2xl w-full max-w-xl"
        onClick={(event) => event.stopPropagation()}
      >
        {/* HEADER */}
        <div className="flex justify-between items-center mb-5">
          <h2 className="font-semibold text-gray-900 text-lg">
            Quote
          </h2>

          <button
            type="button"
            onClick={onClose}
            className="hover:bg-gray-100 p-2 rounded-full text-gray-500"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {/* USER INPUT */}
          <div className="flex gap-3">
            <div className="bg-gray-200 rounded-full w-10 h-10 overflow-hidden shrink-0">
              {avatar ? (
                <img
                  src={avatar}
                  alt={displayName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex justify-center items-center w-full h-full font-semibold text-gray-500 text-sm">
                  {displayName.charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <textarea
                value={content}
                onChange={(event) => setContent(event.target.value)}
                placeholder="Quote this post..."
                rows={4}
                autoFocus
                className="bg-transparent border-0 outline-none w-full text-gray-900 placeholder:text-gray-400 text-sm resize-none"
              />

              <button
                type="button"
                disabled
                title="Chưa triển khai tải ảnh"
                className="mt-2 p-2 rounded-full text-gray-400"
              >
                <ImagePlus size={19} />
              </button>
            </div>
          </div>

          {/* QUOTED POST */}
          <div className="mt-3 ml-[52px] p-4 border border-gray-200 rounded-xl overflow-hidden">
            <div className="flex items-center gap-2 mb-2">
              <div className="bg-gray-200 rounded-full w-7 h-7 overflow-hidden shrink-0">
                {avatar ? (
                  <img
                    src={avatar}
                    alt={displayName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex justify-center items-center h-full text-gray-500 text-xs">
                    {displayName.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>

              <div className="min-w-0">
                <p className="font-semibold text-gray-900 text-sm truncate">
                  {displayName}
                </p>
                <p className="text-gray-500 text-xs truncate">
                  @{author}
                </p>
              </div>
            </div>

            <p className="text-gray-700 text-sm break-words whitespace-pre-wrap">
              {postContent}
            </p>

            {post.media_url && (
              <img
                src={post.media_url}
                alt="Quoted post"
                className="mt-3 rounded-lg w-full max-h-64 object-cover"
              />
            )}
          </div>

          {/* FOOTER */}
          <div className="flex justify-between items-center mt-5 pt-4 border-gray-100 border-t">
            <p className="text-gray-400 text-xs">
              Nội dung bài viết được trích dẫn
            </p>

            <button
              type="submit"
              disabled={!content.trim() || !onSubmit}
              title={
                !onSubmit
                  ? "Chưa tích hợp API đăng Quote"
                  : "Đăng Quote"
              }
              className="bg-black hover:bg-gray-800 disabled:opacity-40 px-5 py-2 rounded-full font-semibold text-white text-sm transition disabled:cursor-not-allowed"
            >
              Post
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default QuoteModal;
