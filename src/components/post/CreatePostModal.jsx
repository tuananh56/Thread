import { useRef, useState, useEffect } from "react";
import {
  X,
  Image,
  Film,
  Smile,
  MapPin,
  Plus,
  Globe,
  Trash2,
} from "lucide-react";
import { createPost } from "../../services/postService";

const MAX_FILES = 10;
const MAX_FILE_SIZE = 50 * 1024 * 1024;

const CreatePostModal = ({ onClose, onSuccess, currentUser }) => {
  const [content, setContent] = useState("");
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const imageInputRef = useRef(null);
  const videoInputRef = useRef(null);

  const username = currentUser?.username || currentUser?.name || "user";

  const avatar =
    currentUser?.avatar_url ||
    currentUser?.avatar ||
    currentUser?.profile_picture;

  // Tạo và giải phóng URL xem trước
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

  const handleSelectFiles = (event) => {
    const selectedFiles = Array.from(event.target.files || []);

    if (!selectedFiles.length) return;

    const nextFiles = [...files];

    for (const file of selectedFiles) {
      if (!file.type.startsWith("image/") && !file.type.startsWith("video/")) {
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

  const removeFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (loading) return;

    if (!content.trim()) {
      setError("Vui lòng nhập nội dung bài viết.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      // Gửi trực tiếp nội dung và file ảnh/video
      const result = await createPost(content, files);

      console.log("CREATE POST RESPONSE:", result);

      if (result?.success === false) {
        throw new Error(result.message || "Không thể đăng bài viết.");
      }

      setContent("");
      setFiles([]);

      onSuccess?.(result);
      onClose();
    } catch (err) {
      console.error("STATUS:", err.response?.status);

      console.error(
        "VALIDATION ERRORS:",
        JSON.stringify(err.response?.data?.errors, null, 2),
      );

      setError(
        err.response?.data?.message ||
          err.message ||
          "Không thể đăng bài viết.",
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
      <div className="shadow-2xl rounded-2xl w-full max-w-[600px] max-h-[90vh] overflow-y-auto theme-modal">
        {/* Header */}
        <div className="relative flex justify-center items-center px-5 py-4 border-b">
          <h2 className="font-semibold">New thread</h2>

          <button
            onClick={onClose}
            disabled={loading}
            className="right-5 absolute hover:bg-gray-100 p-1 rounded-full"
          >
            <X size={21} />
          </button>
        </div>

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
                <div className="flex justify-center items-center bg-gray-200 rounded-full w-10 h-10 font-semibold">
                  {username.charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <p className="mb-2 font-semibold text-sm">{username}</p>

              <textarea
                autoFocus
                value={content}
                onChange={(e) => {
                  setContent(e.target.value);
                  setError("");
                }}
                placeholder="What's new?"
                maxLength={500}
                rows={5}
                className="bg-transparent outline-none w-full text-[15px] resize-none"
              />

              {/* Preview media */}
              {previews.length > 0 && (
                <div className="gap-3 grid grid-cols-2 mt-3">
                  {previews.map((item, index) => (
                    <div
                      key={`${item.file.name}-${index}`}
                      className="relative border theme-border rounded-xl overflow-hidden theme-card"
                    >
                      {item.file.type.startsWith("image/") ? (
                        <img
                          src={item.url}
                          alt={item.file.name}
                           className="block rounded-lg w-full h-40 object-cover"
                        />
                      ) : (
                        <video
                          src={item.url}
                          controls
                          playsInline
                          className="block rounded-lg w-full h-40 object-contain"
                        />
                      )}

                      <button
                        type="button"
                        onClick={() => removeFile(index)}
                        disabled={loading}
                        className="top-2 right-2 absolute bg-black/70 p-2 rounded-full text-white"
                      >
                        <Trash2 size={16} />
                      </button>

                      <p className="px-2 py-1 text-xs truncate">
                        {item.file.name}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Hidden file inputs */}
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                multiple
                hidden
                onChange={handleSelectFiles}
              />

              <input
                ref={videoInputRef}
                type="file"
                accept="video/*"
                multiple
                hidden
                onChange={handleSelectFiles}
              />

              {/* Toolbar */}
              <div className="flex items-center gap-4 mt-3 theme-muted">
                <button
                  type="button"
                  title="Add image / GIF / meme"
                  disabled={loading}
                  onClick={() => imageInputRef.current?.click()}
                  className="hover:opacity-70 disabled:opacity-40 transition"
                >
                  <Image size={20} />
                </button>

                <button
                  type="button"
                  title="Add video"
                  disabled={loading}
                  onClick={() => videoInputRef.current?.click()}
                  className="hover:opacity-70 disabled:opacity-40 transition"
                >
                  <Film size={20} />
                </button>

                <button
                  type="button"
                  title="Emoji"
                  className="hover:text-black"
                >
                  <Smile size={20} />
                </button>

                <button
                  type="button"
                  title="Location"
                  className="hover:text-black"
                >
                  <MapPin size={20} />
                </button>
              </div>

              <button
                type="button"
                className="flex items-center gap-2 mt-5 mb-5 hover:text-black text-sm theme-muted"
              >
                <Plus size={16} />
                Add to thread
              </button>
            </div>
          </div>

          <div className="py-4 border-t">
            <button
              type="button"
              className="flex items-center gap-2 text-sm theme-muted"
            >
              <Globe size={16} />
              Anyone can reply
            </button>
          </div>

          {error && <p className="mb-3 text-red-500 text-sm">{error}</p>}
        </div>

        <div className="flex justify-between items-center px-5 py-4 border-t">
          <span className="text-xs theme-muted">
            {content.length}/500 · {files.length}/{MAX_FILES} media
          </span>

          <button
            onClick={handleSubmit}
            disabled={loading || !content.trim()}
            className="disabled:opacity-40 px-6 py-2 rounded-full font-semibold text-sm theme-button"
          >
            {loading ? "Uploading..." : "Post"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreatePostModal;
