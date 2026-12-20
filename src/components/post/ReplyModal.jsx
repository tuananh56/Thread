
import { useState, useEffect, useCallback } from "react";
import {
  replyToPost,
  getPostReplies,
} from "../../services/postService";

import {
  X,
  ImagePlus,
  Film,
  Smile,
  ChartNoAxesColumnIncreasing,
  MapPin,
} from "lucide-react";

const ReplyModal = ({ post, onClose, onSuccess }) => {
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Danh sách Reply
  const [replies, setReplies] = useState([]);
  const [loadingReplies, setLoadingReplies] = useState(true);
  const [replyError, setReplyError] = useState("");

  // Thông tin người dùng hiện tại
  const currentUser = JSON.parse(
    localStorage.getItem("user") || "null"
  );

  const currentUsername =
    currentUser?.username || currentUser?.name || "user";

  const currentAvatar =
    currentUser?.avatar_url ||
    currentUser?.avatar ||
    currentUser?.profile_picture ||
    "";

  // Thông tin tác giả bài viết
  const author = post.user || post.author || post.owner || {};

  const targetUsername = author.username
    ? `@${author.username.replace(/^@/, "")}`
    : author.name || "người dùng";

  // Lấy danh sách Reply
  const fetchReplies = useCallback(async () => {
    try {
      setLoadingReplies(true);
      setReplyError("");

      const result = await getPostReplies({
        postId: post.id,
        page: 1,
        per_page: 10,
      });

      console.log("Replies API:", result);

      // Tạm xử lý các cấu trúc response phổ biến.
      // Cần đối chiếu với JSON thực tế của API.
      const data = result.data;

      const replyList = Array.isArray(data)
        ? data
        : Array.isArray(data?.data)
          ? data.data
          : Array.isArray(result.replies)
            ? result.replies
            : [];

      setReplies(replyList);
    } catch (err) {
      console.error("Fetch replies error:", err);

      setReplyError(
        err.response?.data?.message ||
          "Không thể tải bình luận."
      );
    } finally {
      setLoadingReplies(false);
    }
  }, [post.id]);

  // Tự động tải Reply khi mở modal
  useEffect(() => {
    fetchReplies();
  }, [fetchReplies]);

  // Gửi Reply
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!content.trim() || isSubmitting) return;

    try {
      setIsSubmitting(true);
      setError("");

      const result = await replyToPost(
        post.id,
        content.trim()
      );

      setContent("");

      // Tải lại danh sách sau khi gửi thành công
      await fetchReplies();

      onSuccess?.(result);
    } catch (err) {
      console.error("Reply error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Không thể gửi bình luận."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="z-[100] fixed inset-0 flex justify-center items-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white shadow-xl rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="top-0 z-10 sticky flex justify-between items-center bg-white px-5 py-4 border-b">
          <button
            type="button"
            onClick={onClose}
            className="hover:bg-gray-100 p-2 rounded-full"
          >
            <X size={20} />
          </button>

          <h2 className="font-semibold">Reply</h2>

          <div className="w-9" />
        </div>

        <form onSubmit={handleSubmit} className="p-5">
          {/* Original post */}
          <div className="flex gap-3 mb-5">
            <div className="bg-gray-100 rounded-full w-10 h-10 overflow-hidden shrink-0">
              {author.avatar_url || author.avatar ? (
                <img
                  src={author.avatar_url || author.avatar}
                  alt={targetUsername}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex justify-center items-center h-full">
                  ♙
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm">
                {targetUsername}
              </p>

              <p className="mt-1 text-gray-600 text-sm break-words line-clamp-3">
                {post.content || post.body || post.text || ""}
              </p>
            </div>
          </div>

          {/* Reply form */}
          <div className="flex gap-3">
            <div className="bg-gray-100 rounded-full w-10 h-10 overflow-hidden shrink-0">
              {currentAvatar ? (
                <img
                  src={currentAvatar}
                  alt={currentUsername}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex justify-center items-center h-full">
                  ♙
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm">
                {currentUsername}
              </p>

              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={`Reply to ${targetUsername}...`}
                rows={4}
                autoFocus
                className="mt-2 outline-none w-full placeholder:text-gray-400 text-sm resize-none"
              />

              {/* Toolbar */}
              <div className="flex items-center gap-4 mt-3 text-gray-500">
                <button type="button" title="Upload image">
                  <ImagePlus size={19} />
                </button>

                <button type="button" title="Upload video">
                  <Film size={19} />
                </button>

                <button type="button" title="Emoji">
                  <Smile size={19} />
                </button>

                <button type="button" title="Poll">
                  <ChartNoAxesColumnIncreasing size={19} />
                </button>

                <button type="button" title="Add location">
                  <MapPin size={19} />
                </button>
              </div>

              <button
                type="button"
                className="mt-4 text-gray-500 hover:text-black text-sm"
              >
                Add a topic
              </button>
            </div>
          </div>

          {/* Add to thread and Reply options */}
          <div className="flex justify-between items-center mt-5 pt-4 border-t">
            <div className="flex flex-col gap-2">
              <button
                type="button"
                className="text-gray-500 hover:text-black text-sm text-left"
              >
                + Add to thread
              </button>

              <button
                type="button"
                className="text-gray-500 hover:text-black text-sm text-left"
              >
                Reply options
              </button>
            </div>

            <button
              type="submit"
              disabled={!content.trim() || isSubmitting}
              className="bg-black hover:bg-gray-800 disabled:bg-gray-300 px-6 py-2 rounded-full font-semibold text-white text-sm disabled:cursor-not-allowed"
            >
              {isSubmitting ? "Posting..." : "Post"}
            </button>
          </div>

          {error && (
            <p className="mt-3 text-red-500 text-sm">
              {error}
            </p>
          )}
        </form>

        {/* Danh sách Reply */}
        <div className="px-5 py-4 border-t">
          <h3 className="mb-4 font-semibold text-sm">
            Replies ({replies.length})
          </h3>

          {loadingReplies ? (
            <p className="text-gray-500 text-sm">
              Đang tải bình luận...
            </p>
          ) : replyError ? (
            <p className="text-red-500 text-sm">
              {replyError}
            </p>
          ) : replies.length === 0 ? (
            <p className="text-gray-500 text-sm">
              Chưa có bình luận nào.
            </p>
          ) : (
            <div className="space-y-4">
              {replies.map((reply, index) => {
                const replyUser =
                  reply.user ||
                  reply.author ||
                  reply.owner ||
                  {};

                const username =
                  replyUser.username ||
                  replyUser.name ||
                  "user";

                const avatar =
                  replyUser.avatar_url ||
                  replyUser.avatar ||
                  replyUser.profile_picture ||
                  "";

                return (
                  <div
                    key={reply.id ?? index}
                    className="flex gap-3"
                  >
                    <div className="bg-gray-100 rounded-full w-9 h-9 overflow-hidden shrink-0">
                      {avatar ? (
                        <img
                          src={avatar}
                          alt={username}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="flex justify-center items-center h-full">
                          ♙
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm">
                        {username}
                      </p>

                      <p className="mt-1 text-gray-700 text-sm break-words">
                        {reply.content ||
                          reply.body ||
                          reply.text ||
                          ""}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReplyModal;
