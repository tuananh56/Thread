import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import PostCard from "../components/post/PostCard";
import { getPostById } from "../services/postService";

const Embed = () => {
  const { username, postId } = useParams();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchPost = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await getPostById(postId, {
          signal: controller.signal,
        });

        if (!result?.success) {
          throw new Error(result?.message || "Không thể tải bài viết.");
        }

        const payload = result.data ?? result;
        const postData = payload.post ?? payload;

        setPost(postData);
      } catch (err) {
        if (err.name === "CanceledError" || err.code === "ERR_CANCELED") {
          return;
        }

        setError(
          err.response?.data?.message ||
            err.message ||
            "Không thể tải bài viết.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchPost();

    return () => controller.abort();
  }, [postId]);

  if (loading) {
    return (
      <div className="p-6 text-gray-500 text-center">Đang tải bài viết...</div>
    );
  }

  if (error || !post) {
    return (
      <div className="p-6 text-center">
        <p className="text-gray-500">{error || "Không tìm thấy bài viết."}</p>
      </div>
    );
  }

  return (
    <div className="bg-white mx-auto w-full max-w-[650px]">
      <PostCard post={post} />

      <div className="px-5 py-4 border-gray-100 border-t">
        <Link
          to={`/home#post-${postId}`}
          className="font-semibold text-gray-600 hover:text-black text-sm"
        >
          View on Threads
        </Link>
      </div>
    </div>
  );
};

export default Embed;
