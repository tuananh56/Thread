
import { useState } from "react";
import {
  X,
  Image,
  Smile,
  MapPin,
  Plus,
  Globe,
} from "lucide-react";
import { createPost } from "../../services/postService";

const CreatePostModal = ({ onClose, onSuccess, currentUser }) => {
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const username =
    currentUser?.username ||
    currentUser?.name ||
    "user";

  const avatar =
    currentUser?.avatar_url ||
    currentUser?.avatar ||
    currentUser?.profile_picture;

  const handleSubmit = async () => {
    if (!content.trim()) {
      setError("Hãy nhập nội dung bài viết.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const result = await createPost(content);

      console.log("Create post success:", result);

      setContent("");
      onSuccess?.(result);
      onClose();
    } catch (err) {
      console.error("Create post error:", err);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Không thể đăng bài viết. Vui lòng thử lại."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="z-50 fixed inset-0 flex justify-center items-center bg-black/40 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !loading) {
          onClose();
        }
      }}
    >
      <div className="bg-white shadow-2xl rounded-2xl w-full max-w-[600px] overflow-hidden">
        {/* Header */}
        <div className="relative flex justify-center items-center px-5 py-4 border-gray-100 border-b">
          <h2 className="font-semibold text-black text-base">
            New thread
          </h2>

          <button
            onClick={onClose}
            disabled={loading}
            className="right-5 absolute hover:bg-gray-100 p-1 rounded-full text-gray-500 transition"
          >
            <X size={21} />
          </button>
        </div>

        {/* Content */}
        <div className="px-5 pt-5">
          <div className="flex gap-3">
            {/* Avatar */}
            <div className="shrink-0">
              {avatar ? (
                <img
                  src={avatar}
                  alt="Avatar"
                  className="rounded-full w-10 h-10 object-cover"
                />
              ) : (
                <div className="flex justify-center items-center bg-gray-200 rounded-full w-10 h-10 font-semibold text-gray-600 text-lg">
                  {username.charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            {/* Input */}
            <div className="flex-1 min-w-0">
              <div className="mb-2 font-semibold text-black text-sm">
                {username}
              </div>

              <textarea
                autoFocus
                value={content}
                onChange={(e) => {
                  setContent(e.target.value);
                  if (error) setError("");
                }}
                placeholder="What's new?"
                maxLength={500}
                rows={5}
                className="bg-transparent border-none outline-none w-full text-[15px] text-gray-900 placeholder:text-gray-400 leading-6 resize-none"
              />

              <div className="flex items-center gap-4 mb-3">
                <button
                  type="button"
                  title="Add image"
                  disabled
                  className="text-gray-400"
                >
                  <Image size={19} />
                </button>

                <button
                  type="button"
                  title="Add emoji"
                  disabled
                  className="text-gray-400"
                >
                  <Smile size={19} />
                </button>

                <button
                  type="button"
                  title="Add location"
                  disabled
                  className="text-gray-400"
                >
                  <MapPin size={19} />
                </button>
              </div>

              <button
                type="button"
                className="flex items-center gap-2 mb-5 text-gray-400 hover:text-gray-600 text-sm transition"
                disabled
              >
                <Plus size={16} />
                Add to thread
              </button>
            </div>
          </div>

          {/* Reply options */}
          <div className="py-4 border-gray-100 border-t">
            <button
              type="button"
              disabled
              className="flex items-center gap-2 text-gray-400 text-sm"
            >
              <Globe size={16} />
              Anyone can reply
            </button>
          </div>

          {error && (
            <p className="mb-3 text-red-500 text-sm">
              {error}
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-between items-center px-5 py-4 border-gray-100 border-t">
          <span className="text-gray-400 text-xs">
            {content.length}/500
          </span>

          <button
            onClick={handleSubmit}
            disabled={loading || !content.trim()}
            className="bg-black hover:bg-gray-800 disabled:opacity-40 px-6 py-2 rounded-full font-semibold text-white text-sm transition disabled:cursor-not-allowed"
          >
            {loading ? "Posting..." : "Post"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreatePostModal;
