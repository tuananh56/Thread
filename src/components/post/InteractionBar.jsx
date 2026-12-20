import ReplyModal from "./ReplyModal";
import QuoteModal from "./QuoteModal";
import EmbedModal from "./EmbedModal";
import { toggleLikePost, toggleRepostPost } from "../../services/postService";
import { useState, useRef } from "react";
import {
  Heart,
  MessageCircle,
  Repeat2,
  Send,
  Quote,
  Link,
  Image,
  Code,
} from "lucide-react";
import { toPng } from "html-to-image";

const InteractionBar = ({ post, onReplySuccess }) => {
  const [isLiked, setIsLiked] = useState(
    Boolean(post.is_liked ?? post.liked_by_user ?? false),
  );

  const [likesCount, setLikesCount] = useState(
    Number(post.likes_count ?? post.likes ?? 0),
  );

  const [isReposted, setIsReposted] = useState(
    Boolean(post.is_reposted ?? false),
  );

  const [repostsCount, setRepostsCount] = useState(
    Number(post.reposts_count ?? post.reposts ?? 0),
  );

  const [isLiking, setIsLiking] = useState(false);
  const [isReposting, setIsReposting] = useState(false);

  const [isRepostMenuOpen, setIsRepostMenuOpen] = useState(false);
  const [isQuoteOpen, setIsQuoteOpen] = useState(false);

  const [isShareMenuOpen, setIsShareMenuOpen] = useState(false);
  const [isEmbedOpen, setIsEmbedOpen] = useState(false);
  const [isCreatingImage, setIsCreatingImage] = useState(false);

  const likeRequestRef = useRef(false);
  const repostRequestRef = useRef(false);

  const [isReplyOpen, setIsReplyOpen] = useState(false);

  const commentsCount = Number(post.replies_count ?? 0);
  // LIKE
  const handleLike = async () => {
    if (likeRequestRef.current) return;

    if (!post.id) {
      alert("Không tìm thấy ID bài viết.");
      return;
    }

    const previousIsLiked = isLiked;
    const previousLikesCount = likesCount;

    likeRequestRef.current = true;
    setIsLiking(true);

    setIsLiked(!previousIsLiked);
    setLikesCount(previousLikesCount + (previousIsLiked ? -1 : 1));

    try {
      await toggleLikePost(post.id);
    } catch (error) {
      setIsLiked(previousIsLiked);
      setLikesCount(previousLikesCount);

      console.error("Lỗi Like bài viết:", error);

      alert(
        error.response?.data?.message ||
          error.message ||
          "Không thể cập nhật lượt thích.",
      );
    } finally {
      likeRequestRef.current = false;
      setIsLiking(false);
    }
  };

  // REPOST
  const handleRepost = async () => {
    if (repostRequestRef.current) return;

    if (!post.id) {
      alert("Không tìm thấy ID bài viết.");
      return;
    }

    const previousIsReposted = isReposted;
    const previousRepostsCount = repostsCount;

    repostRequestRef.current = true;
    setIsReposting(true);
    setIsRepostMenuOpen(false);

    setIsReposted(!previousIsReposted);
    setRepostsCount(previousRepostsCount + (previousIsReposted ? -1 : 1));

    try {
      await toggleRepostPost(post.id);
    } catch (error) {
      setIsReposted(previousIsReposted);
      setRepostsCount(previousRepostsCount);

      console.error("Lỗi Repost:", error);

      alert(
        error.response?.data?.message ||
          error.message ||
          "Không thể repost bài viết.",
      );
    } finally {
      repostRequestRef.current = false;
      setIsReposting(false);
    }
  };

  // QUOTE
  const handleQuote = () => {
    setIsRepostMenuOpen(false);
    setIsQuoteOpen(true);
  };

  // COPY LINK
  const handleCopyLink = async () => {
    const username =
      post?.user?.username || post?.author?.username || post?.username;

    const postUrl = `${window.location.origin}/Thread/${username}/post/${post.id}`;

    try {
      await navigator.clipboard.writeText(postUrl);
      alert("Đã sao chép liên kết bài viết.");
    } catch (error) {
      console.error("Lỗi sao chép liên kết:", error);
      alert("Không thể sao chép liên kết.");
    }

    setIsShareMenuOpen(false);
  };

  // COPY AS IMAGE
  const handleCopyAsImage = async () => {
    setIsShareMenuOpen(false);

    const postElement = Array.from(
      document.querySelectorAll("[data-post-id]"),
    ).find((element) => element.dataset.postId === String(post.id));

    if (!postElement) {
      alert("Không tìm thấy nội dung bài viết để chụp ảnh.");
      return;
    }

    try {
      setIsCreatingImage(true);

      const dataUrl = await toPng(postElement, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: "#ffffff",
      });

      const response = await fetch(dataUrl);
      const blob = await response.blob();

      await navigator.clipboard.write([
        new ClipboardItem({
          "image/png": blob,
        }),
      ]);

      alert("Đã sao chép ảnh bài viết.");
    } catch (error) {
      console.error("Lỗi tạo hoặc sao chép ảnh:", error);
      alert(
        "Không thể sao chép ảnh. Trình duyệt có thể chưa hỗ trợ thao tác này.",
      );
    } finally {
      setIsCreatingImage(false);
    }
  };

  // GET EMBED CODE
  const handleGetEmbedCode = () => {
    setIsShareMenuOpen(false);
    setIsEmbedOpen(true);
  };

  const buttonClass =
    "inline-flex items-center gap-1.5 text-sm text-gray-500 transition-colors hover:text-black disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <>
      <div className="flex items-center gap-6 mt-4">
        {/* LIKE */}
        <button
          type="button"
          onClick={handleLike}
          disabled={isLiking}
          className={`${buttonClass} ${
            isLiked ? "text-red-500 hover:text-red-600" : ""
          }`}
          aria-label={isLiked ? "Unlike" : "Like"}
        >
          <Heart size={18} fill={isLiked ? "currentColor" : "none"} />
          <span>{likesCount}</span>
        </button>

        {/* COMMENT */}
        <button
          type="button"
          onClick={() => setIsReplyOpen(true)}
          className={buttonClass}
          aria-label="Comments"
        >
          <MessageCircle size={18} />
          <span>{commentsCount}</span>
        </button>

        {/* REPOST MENU */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsRepostMenuOpen((previous) => !previous)}
            disabled={isReposting}
            className={`${buttonClass} ${
              isReposted ? "text-green-600 hover:text-green-700" : ""
            }`}
            aria-label="Repost options"
            aria-expanded={isRepostMenuOpen}
          >
            <Repeat2 size={18} />
            <span>{repostsCount}</span>
          </button>

          {isRepostMenuOpen && (
            <div className="bottom-full left-0 z-30 absolute bg-white shadow-lg mb-2 py-1 border border-gray-200 rounded-xl w-48 overflow-hidden">
              <button
                type="button"
                onClick={handleRepost}
                className="flex items-center gap-3 hover:bg-gray-100 px-4 py-3 w-full text-gray-800 text-sm"
              >
                <Repeat2 size={18} />
                <span>{isReposted ? "Undo Repost" : "Repost"}</span>
              </button>

              <button
                type="button"
                onClick={handleQuote}
                className="flex items-center gap-3 hover:bg-gray-100 px-4 py-3 w-full text-gray-800 text-sm"
              >
                <Quote size={18} />
                <span>Quote</span>
              </button>
            </div>
          )}
        </div>

        {/* SHARE MENU */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsShareMenuOpen((previous) => !previous)}
            className={buttonClass}
            aria-label="Share"
            aria-expanded={isShareMenuOpen}
          >
            <Send size={17} />
          </button>

          {isShareMenuOpen && (
            <div className="bottom-full left-0 z-30 absolute bg-white shadow-lg mb-2 py-1 border border-gray-200 rounded-xl w-52 overflow-hidden">
              <button
                type="button"
                onClick={handleCopyLink}
                className="flex items-center gap-3 hover:bg-gray-100 px-4 py-3 w-full text-gray-800 text-sm"
              >
                <Link size={18} />
                <span>Copy link</span>
              </button>

              <button
                type="button"
                onClick={handleCopyAsImage}
                disabled={isCreatingImage}
                className="flex items-center gap-3 hover:bg-gray-100 disabled:opacity-50 px-4 py-3 w-full text-gray-800 text-sm"
              >
                <Image size={18} />
                <span>
                  {isCreatingImage ? "Creating image..." : "Copy as image"}
                </span>
              </button>

              <button
                type="button"
                onClick={handleGetEmbedCode}
                className="flex items-center gap-3 hover:bg-gray-100 px-4 py-3 w-full text-gray-800 text-sm"
              >
                <Code size={18} />
                <span>Get embed code</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* QUOTE MODAL */}
      {isQuoteOpen && (
        <QuoteModal post={post} onClose={() => setIsQuoteOpen(false)} />
      )}

      {/* EMBED MODAL */}
      {isEmbedOpen && (
        <EmbedModal post={post} onClose={() => setIsEmbedOpen(false)} />
      )}
      {isReplyOpen && (
        <ReplyModal
          post={post}
          onClose={() => setIsReplyOpen(false)}
          onSuccess={(result) => {
            console.log("Reply thành công:", result);

            onReplySuccess?.(post.id, result);
          }}
        />
      )}
    </>
  );
};

export default InteractionBar;
