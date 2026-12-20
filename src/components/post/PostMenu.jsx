import { muteUser } from "../../services/postService";
import { toggleSavePost } from "../../services/postService";
import { useState } from "react";
import {
  MoreHorizontal,
  Bookmark,
  BookmarkCheck,
  EyeOff,
  VolumeX,
  ShieldBan,
  Ban,
  Flag,
  Pencil,
  Trash2,
  Link,
} from "lucide-react";

const PostMenu = ({
  postId,
  authorId,
  isOwner = false,
  initialSaved = false,
  onAction,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isSaved, setIsSaved] = useState(initialSaved);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [isMuting, setIsMuting] = useState(false);

  const handleAction = async (action) => {
    if (action === "save") {
      if (isSaving) return;

      setIsSaving(true);

      try {
        const nextSaved = !isSaved;

        await toggleSavePost(postId);

        setIsSaved(nextSaved);
        setSaveMessage(nextSaved ? "Đã lưu bài viết" : "Đã bỏ lưu bài viết");

        setTimeout(() => setSaveMessage(""), 2000);
      } catch (error) {
        console.error("Save post error:", error);
        alert(
          error.response?.data?.message ||
            error.message ||
            "Không thể cập nhật bài viết.",
        );
      } finally {
        setIsSaving(false);
      }
    }

    if (action === "mute") {
      if (isMuting) return;

      if (!authorId) {
        alert("Không tìm thấy ID người dùng.");
        return;
      }

      setIsMuting(true);

      try {
        await muteUser(authorId);

        setSaveMessage("Đã mute người dùng");

        setTimeout(() => setSaveMessage(""), 2000);
      } catch (error) {
        console.error("Mute user error:", error);
        alert(
          error.response?.data?.message ||
            error.message ||
            "Không thể mute người dùng.",
        );
      } finally {
        setIsMuting(false);
      }
    }

    setIsOpen(false);
    onAction?.(action);
  };

  const menuItems = isOwner
    ? [
        { label: "Edit", action: "edit", icon: Pencil },
        { label: "Delete", action: "delete", icon: Trash2, danger: true },
        { label: "Copy link", action: "copy-link", icon: Link },
      ]
    : [
        {
          label: isSaved ? "Unsave" : "Save",
          action: "save",
          icon: isSaved ? BookmarkCheck : Bookmark,
        },
        {
          label: "Not interested",
          action: "not-interested",
          icon: EyeOff,
        },
        { label: "Mute", action: "mute", icon: VolumeX },
        { label: "Restrict", action: "restrict", icon: ShieldBan },
        { label: "Block", action: "block", icon: Ban, danger: true },
        {
          label: "Report",
          action: "report",
          icon: Flag,
          danger: true,
        },
        { label: "Copy link", action: "copy-link", icon: Link },
      ];

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="hover:bg-gray-100 p-2 rounded-full transition"
        aria-label="Post options"
        aria-expanded={isOpen}
      >
        <MoreHorizontal size={20} />
      </button>

      {isOpen && (
        <>
          <button
            type="button"
            aria-label="Close menu"
            className="z-40 fixed inset-0 cursor-default"
            onClick={() => setIsOpen(false)}
          />

          <div className="top-full right-0 z-50 absolute bg-white shadow-lg mt-1 py-2 border border-gray-200 rounded-xl w-52">
            {menuItems.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.action}
                  type="button"
                  onClick={() => handleAction(item.action)}
                  disabled={
                    (item.action === "save" && isSaving) ||
                    (item.action === "mute" && isMuting)
                  }
                  className={`flex items-center gap-3 w-full px-4 py-3 text-sm text-left hover:bg-gray-100 transition ${
                    item.danger ? "text-red-600" : "text-gray-800"
                  }`}
                >
                  <Icon
                    size={17}
                    className={
                      item.action === "save" && isSaved
                        ? "text-blue-500 animate-bounce"
                        : "transition-transform duration-200"
                    }
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </>
      )}
      {/* Thông báo Save / Unsave */}
      {saveMessage && (
        <div className="bottom-6 left-1/2 z-[100] fixed -translate-x-1/2">
          <div className="slide-in-from-bottom-2 flex items-center gap-2 bg-gray-900 shadow-lg px-5 py-3 rounded-full text-white text-sm animate-in duration-300 fade-in">
            <BookmarkCheck size={17} className="text-green-400" />
            <span>{saveMessage}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default PostMenu;
