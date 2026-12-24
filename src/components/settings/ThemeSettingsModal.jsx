import { X, Sun, Moon, Palette } from "lucide-react";
import { useTheme } from "../../contexts/ThemeContext";

const ThemeSettingsModal = ({ onClose }) => {
  const {
    theme,
    setTheme,
    customColors,
    setCustomColors,
  } = useTheme();

  const options = [
    { id: "light", label: "Sáng", icon: Sun },
    { id: "dark", label: "Tối", icon: Moon },
    { id: "custom", label: "Tùy chỉnh", icon: Palette },
  ];

  const updateColor = (key, value) => {
    setCustomColors((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  return (
    <div
      className="z-50 fixed inset-0 flex justify-center items-center bg-black/50 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="shadow-2xl p-6 rounded-2xl w-full max-w-md theme-surface">
        <div className="flex justify-between items-center mb-5">
          <h2 className="font-bold text-lg">
            Tùy chỉnh giao diện
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="hover:bg-gray-100 p-2 rounded-full"
          >
            <X size={20} />
          </button>
        </div>

        <div className="gap-3 grid grid-cols-3">
          {options.map((option) => {
            const Icon = option.icon;

            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setTheme(option.id)}
                className={`rounded-xl border p-4 transition ${
                  theme === option.id
                    ? "border-blue-500"
                    : "border-gray-300"
                }`}
              >
                <Icon className="mx-auto mb-2" size={22} />
                <span className="text-sm">{option.label}</span>
              </button>
            );
          })}
        </div>

        {theme === "custom" && (
          <div className="space-y-4 mt-6">
            {[
              { key: "background", label: "Màu nền" },
              { key: "text", label: "Màu chữ" },
              { key: "accent", label: "Màu chủ đạo" },
            ].map((item) => (
              <label
                key={item.key}
                className="flex justify-between items-center"
              >
                <span>{item.label}</span>

                <input
                  type="color"
                  value={customColors[item.key]}
                  onChange={(e) =>
                    updateColor(item.key, e.target.value)
                  }
                  className="w-12 h-9 cursor-pointer"
                />
              </label>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="bg-black mt-6 px-5 py-3 rounded-full w-full font-semibold text-white"
        >
          Hoàn tất
        </button>
      </div>
    </div>
  );
};

export default ThemeSettingsModal;