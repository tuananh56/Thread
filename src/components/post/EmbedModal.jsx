import { useMemo, useState } from "react";
import { X, Copy, Check } from "lucide-react";

const EmbedModal = ({ post, onClose }) => {
  const [copied, setCopied] = useState(false);

  const username =
    post.user?.username || post.author?.username || post.username || "user";

  const postId = post.id;

  const embedCode = useMemo(() => {
    const embedUrl = `${window.location.origin}/Thread/${username}/post/${postId}/embed`;

    return `<iframe
  src="${embedUrl}"
  width="400"
  height="500"
  frameborder="0"
  scrolling="no"
  allowtransparency="true"
></iframe>`;
  }, [username, postId]);

  const handleCopy = async () => {
    try {
      const embedUrl = `${window.location.origin}/Thread/${username}/post/${postId}/embed`;

      await navigator.clipboard.writeText(embedUrl);
      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (error) {
      console.error("Không thể sao chép mã nhúng:", error);
    }
  };

  return (
    <div
      className="z-[100] fixed inset-0 flex justify-center items-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white shadow-xl p-5 rounded-2xl w-full max-w-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-5">
          <h2 className="font-bold text-xl">Embed</h2>

          <button
            onClick={onClose}
            className="hover:bg-gray-100 p-2 rounded-full"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <p className="mb-3 text-gray-600 text-sm">
          Copy and paste this code into your website to embed this post.
        </p>

        <textarea
          readOnly
          value={embedCode}
          rows={6}
          className="bg-gray-50 p-3 border border-gray-300 rounded-xl outline-none w-full font-mono text-sm resize-none"
          onFocus={(e) => e.target.select()}
        />

        <button
          onClick={handleCopy}
          className="flex justify-center items-center gap-2 bg-black hover:bg-gray-800 mt-4 py-3 rounded-full w-full font-semibold text-white"
        >
          {copied ? <Check size={18} /> : <Copy size={18} />}
          {copied ? "Copied!" : "Copy code"}
        </button>
      </div>
    </div>
  );
};

export default EmbedModal;
