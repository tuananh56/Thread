import { useEffect, useState } from "react";
import { X, ImagePlus, Film, Trash2 } from "lucide-react";
import { updatePost } from "../../services/postService";

const EditPostModal = ({ post, onClose, onSuccess }) => {
  const [content, setContent] = useState(post.content || "");
  const [mediaFile, setMediaFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!mediaFile) {
      setPreviewUrl("");
      return;
    }

    const url = URL.createObjectURL(mediaFile);
    setPreviewUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [mediaFile]);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/webp",
      "video/mp4",
      "video/quicktime",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Chỉ hỗ trợ JPG, PNG, GIF, WEBP, MP4 và MOV.");
      return;
    }

    setError("");
    setMediaFile(file);
    event.target.value = "";
  };

  const handleSubmit = async () => {
    if (!content.trim()) {
      setError("Vui lòng nhập nội dung bài viết.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const result = await updatePost(post.id, content, mediaFile);

      console.log("UPDATE POST RESPONSE:", result);

      if (result?.success === false) {
        throw new Error(result.message || "Không thể cập nhật bài viết.");
      }

      onSuccess?.(result);
      onClose();
    } catch (err) {
      console.error("UPDATE POST ERROR:", err.response?.data || err);

      console.error(
        "VALIDATION ERRORS:",
        JSON.stringify(err.response?.data?.errors, null, 2)
      );

      setError(
        err.response?.data?.message ||
        err.message ||
        "Không thể cập nhật bài viết."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="z-50 fixed inset-0 flex justify-center items-center bg-black/50 p-4">
      <div className="bg-white shadow-xl p-5 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-bold text-lg">Chỉnh sửa bài viết</h2>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
          >
            <X size={22} />
          </button>
        </div>

        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={5}
          maxLength={500}
          disabled={loading}
          className="p-3 border focus:border-black rounded-xl outline-none w-full resize-none"
          placeholder="Nhập nội dung bài viết..."
        />

        <div className="mt-4">
          <label className="block mb-2 font-semibold text-sm">
            Thay ảnh hoặc video
          </label>

          <label className="flex items-center gap-2 hover:bg-gray-50 p-4 border border-dashed rounded-xl text-sm cursor-pointer">
            <ImagePlus size={20} />
            <Film size={20} />
            Chọn ảnh/video mới

            <input
              type="file"
              accept="image/jpeg,image/png,image/gif,image/webp,video/mp4,video/quicktime"
              onChange={handleFileChange}
              disabled={loading}
              className="hidden"
            />
          </label>
        </div>

        {mediaFile && previewUrl && (
          <div className="relative bg-gray-100 mt-4 rounded-xl overflow-hidden">
            {mediaFile.type.startsWith("video/") ? (
              <video
                src={previewUrl}
                controls
                className="w-full max-h-72 object-contain"
              />
            ) : (
              <img
                src={previewUrl}
                alt="Ảnh xem trước"
                className="w-full max-h-72 object-contain"
              />
            )}

            <button
              type="button"
              disabled={loading}
              onClick={() => setMediaFile(null)}
              className="top-2 right-2 absolute bg-black/70 p-2 rounded-full text-white"
              aria-label="Bỏ ảnh/video đã chọn"
            >
              <Trash2 size={16} />
            </button>
          </div>
        )}

        {error && (
          <p className="mt-3 text-red-500 text-sm">{error}</p>
        )}

        <div className="flex justify-end gap-3 mt-5">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-5 py-2 border rounded-full"
          >
            Hủy
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading || !content.trim()}
            className="bg-black disabled:opacity-40 px-5 py-2 rounded-full text-white"
          >
            {loading ? "Đang lưu..." : "Lưu thay đổi"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditPostModal;