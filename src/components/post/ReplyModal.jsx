import { useState, useEffect, useCallback, useRef } from "react";
import { replyToPost, getPostReplies } from "../../services/postService";
import {
  X,
  ImagePlus,
  Film,
  Smile,
  ChartNoAxesColumnIncreasing,
  MapPin,
} from "lucide-react";

const MAX_FILES = 10;
const MAX_FILE_SIZE = 50 * 1024 * 1024;
const ReplyModal = ({ post, onClose, onSuccess }) => {
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);

  const imageInputRef = useRef(null);
  const videoInputRef = useRef(null);

  const [replies, setReplies] = useState([]);
  const [loadingReplies, setLoadingReplies] = useState(true);
  const [replyError, setReplyError] = useState("");

  let currentUser = null;

  try {
    currentUser = JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    currentUser = null;
  }

  const currentUsername = currentUser?.username || currentUser?.name || "user";

  const currentAvatar =
    currentUser?.avatar_url ||
    currentUser?.avatar ||
    currentUser?.profile_picture ||
    "";

  const author = post.user || post.author || post.owner || {};

  const targetUsername = author.username
    ? `@${author.username.replace(/^@/, "")}`
    : author.name || "người dùng";

  // Lấy danh sách bình luận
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

      const payload = result?.data;

      const list = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.data)
          ? payload.data
          : Array.isArray(result?.replies)
            ? result.replies
            : [];

      setReplies(list);
    } catch (err) {
      console.error("Fetch replies error:", err);

      setReplyError(err.response?.data?.message || "Không thể tải bình luận.");
    } finally {
      setLoadingReplies(false);
    }
  }, [post.id]);

  const getReplyMedia = (reply) => {
    const raw = reply.media_urls ?? reply.media ?? [];

    let list = [];

    if (Array.isArray(raw)) {
      list = raw;
    } else if (typeof raw === "string") {
      try {
        const parsed = JSON.parse(raw);
        list = Array.isArray(parsed) ? parsed : [parsed];
      } catch {
        list = raw.split(",");
      }
    }

    return list
      .map((item) => {
        const value =
          typeof item === "string"
            ? item
            : item?.url || item?.media_url || item?.path || "";

        if (!value) return "";

        const url = value.trim().replace(/^[\s"'[\]]+|[\s"'[\]]+$/g, "");

        if (!url) return "";

        return /^https?:\/\//i.test(url)
          ? url
          : `https://files.f8.edu.vn/f8-threads/${url.replace(/^\/+/, "")}`;
      })
      .filter(Boolean);
  };

  useEffect(() => {
    fetchReplies();
  }, [fetchReplies]);

  // Tạo URL xem trước ảnh/video
  useEffect(() => {
    const urls = files.map((file) => ({
      file,
      url: URL.createObjectURL(file),
    }));

    setPreviews(urls);

    return () => {
      urls.forEach((item) => URL.revokeObjectURL(item.url));
    };
  }, [files]);

  // Chọn ảnh/video
  const handleSelectFiles = (event) => {
    const selectedFiles = Array.from(event.target.files || []);

    if (!selectedFiles.length) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/webp",
      "video/mp4",
      "video/quicktime",
    ];

    const nextFiles = [...files];

    for (const file of selectedFiles) {
      if (!allowedTypes.includes(file.type)) {
        setError(`File ${file.name} không được hỗ trợ.`);
        continue;
      }

      if (file.size > MAX_FILE_SIZE) {
        setError(`File ${file.name} vượt quá 50MB.`);
        continue;
      }

      if (nextFiles.length >= MAX_FILES) {
        setError(`Chỉ được chọn tối đa ${MAX_FILES} file.`);
        break;
      }

      nextFiles.push(file);
    }

    setFiles(nextFiles);
    event.target.value = "";
  };

  // Xóa file đã chọn
  const removeFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };
  // Gửi bình luận
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!content.trim() || isSubmitting) return;

    try {
      setIsSubmitting(true);
      setError("");

      const result = await replyToPost(post.id, content.trim(), files);

      console.log("Reply success:", result);

      // Xóa nội dung vừa nhập
      setContent("");
      setFiles([]);

      // Tải lại danh sách bình luận ngay trong modal
      await fetchReplies();

      // Báo cho component cha biết có bình luận mới
      onSuccess?.(result);
    } catch (err) {
      // console.error("Reply error:", err);
      console.error(
        "REPLY VALIDATION ERRORS:",
        JSON.stringify(err.response?.data?.errors, null, 2),
      );
      setError(
        err.response?.data?.message ||
          err.message ||
          "Không thể gửi bình luận.",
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
        className="shadow-xl rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto theme-modal"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="top-0 z-10 sticky flex justify-between items-center px-5 py-4 theme-border theme-border border-b theme-card">
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full theme-hover"
          >
            <X size={20} />
          </button>

          <h2 className="font-semibold">Reply</h2>

          <div className="w-9" />
        </div>

        <form onSubmit={handleSubmit} className="p-5">
          {/* Bài viết gốc */}
          <div className="flex gap-3 mb-5">
            <div className="bg-gray-100 rounded-full w-10 h-10 overflow-hidden shrink-0">
              {author.avatar_url || author.avatar ? (
                <img
                  src={author.avatar_url || author.avatar}
                  alt={targetUsername}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex justify-center items-center h-full">♙</div>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm">{targetUsername}</p>
              <p className="mt-1 text-sm break-words line-clamp-3 theme-muted">
                {post.content || post.body || post.text || ""}
              </p>
            </div>
          </div>

          {/* Form bình luận */}
          <div className="flex gap-3">
            <div className="bg-gray-100 rounded-full w-10 h-10 overflow-hidden shrink-0">
              {currentAvatar ? (
                <img
                  src={currentAvatar}
                  alt={currentUsername}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex justify-center items-center h-full">♙</div>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm">{currentUsername}</p>

              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={`Reply to ${targetUsername}...`}
                rows={4}
                autoFocus
                className="bg-transparent mt-2 outline-none w-full text-sm resize-none theme-textarea"
              />

              <div className="flex items-center gap-4 mt-3 theme-muted">
                {/* Input ảnh */}
                <input
                  ref={imageInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/gif,image/webp"
                  multiple
                  hidden
                  onChange={handleSelectFiles}
                />

                {/* Input video */}
                <input
                  ref={videoInputRef}
                  type="file"
                  accept="video/mp4,video/quicktime"
                  multiple
                  hidden
                  onChange={handleSelectFiles}
                />

                <button
                  type="button"
                  title="Thêm ảnh"
                  disabled={isSubmitting}
                  onClick={() => imageInputRef.current?.click()}
                >
                  <ImagePlus size={19} />
                </button>

                <button
                  type="button"
                  title="Thêm video"
                  disabled={isSubmitting}
                  onClick={() => videoInputRef.current?.click()}
                >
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
                {/* Preview ảnh/video */}
                {previews.length > 0 && (
                  <div className="gap-3 grid grid-cols-2 mt-4">
                    {previews.map((item, index) => (
                      <div
                        key={`${item.file.name}-${index}`}
                        className="relative border theme-border rounded-xl overflow-hidden theme-card"
                      >
                        {item.file.type.startsWith("image/") ? (
                          <img
                            src={item.url}
                            alt={item.file.name}
                            className="w-full h-36 object-cover"
                          />
                        ) : (
                          <video
                            src={item.url}
                            controls
                            playsInline
                            className="w-full h-36 object-contain"
                          />
                        )}

                        <button
                          type="button"
                          disabled={isSubmitting}
                          onClick={() => removeFile(index)}
                          className="top-2 right-2 absolute bg-black/70 p-1 rounded-full text-white"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center mt-5 pt-4 theme-border border-t">
            <div className="flex flex-col gap-2">
              <button
                type="button"
                className="hover:text-black text-sm text-left theme-muted"
              >
                + Add to thread
              </button>

              <button
                type="button"
                className="hover:text-black text-sm text-left theme-muted"
              >
                Reply options
              </button>
            </div>

            <button
              type="submit"
              disabled={!content.trim() || isSubmitting}
              className="disabled:opacity-40 px-6 py-2 rounded-full font-semibold text-sm disabled:cursor-not-allowed theme-button"
            >
              {isSubmitting ? "Posting..." : "Post"}
            </button>
          </div>

          {error && <p className="mt-3 text-red-500 text-sm">{error}</p>}
        </form>

        {/* Danh sách bình luận */}
        <div className="px-5 py-4 theme-border border-t">
          <h3 className="mb-4 font-semibold text-sm">
            Replies ({replies.length})
          </h3>

          {loadingReplies ? (
            <p className="py-5 text-sm text-center theme-muted">
              Đang tải bình luận...
            </p>
          ) : replyError ? (
            <p className="text-red-500 text-sm">{replyError}</p>
          ) : replies.length === 0 ? (
            <p className="py-5 text-sm text-center theme-muted">
              Chưa có bình luận nào.
            </p>
          ) : (
            <div className="space-y-5">
              {replies.map((reply, index) => {
                const replyAuthor =
                  reply.user || reply.author || reply.owner || {};
                const replyMedia = getReplyMedia(reply);

                const name =
                  replyAuthor.username || replyAuthor.name || "Người dùng";

                const avatar =
                  replyAuthor.avatar_url ||
                  replyAuthor.avatar ||
                  replyAuthor.profile_picture ||
                  "";

                const replyContent =
                  reply.content || reply.body || reply.text || "";

                return (
                  <div key={reply.id || index} className="flex gap-3">
                    <div className="bg-gray-100 rounded-full w-9 h-9 overflow-hidden shrink-0">
                      {avatar ? (
                        <img
                          src={avatar}
                          alt={name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="flex justify-center items-center h-full">
                          ♙
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm">{name}</p>
                      <p className="mt-1 text-sm break-words whitespace-pre-wrap">
                        {replyContent}
                      </p>
                      {replyMedia.length > 0 && (
                        <div className="gap-2 grid grid-cols-2 mt-3">
                          {replyMedia.map((url, index) => {
                            const isVideo = /\.(mp4|mov|webm)(\?|$)/i.test(url);

                            return (
                              <div
                                key={`${url}-${index}`}
                                className="border theme-border rounded-xl overflow-hidden theme-card"
                              >
                                {isVideo ? (
                                  <video
                                    src={url}
                                    controls
                                    playsInline
                                    className="w-full max-h-64 object-contain"
                                  />
                                ) : (
                                  <img
                                    src={url}
                                    alt={`Reply media ${index + 1}`}
                                    loading="lazy"
                                    className="w-full max-h-64 object-cover"
                                  />
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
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
