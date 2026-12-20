
import { NavLink } from "react-router-dom";
import {
  House,
  Search,
  PlusSquare,
  Heart,
  UserRound,
} from "lucide-react";

const menuItems = [
  {
    label: "Home",
    path: "/home",
    icon: House,
  },
  {
    label: "Search",
    path: "/search",
    icon: Search,
  },
  {
    label: "Create",
    path: "/create",
    icon: PlusSquare,
  },
  {
    label: "Activity",
    path: "/activity",
    icon: Heart,
  },
  {
    label: "Profile",
    path: "/profile",
    icon: UserRound,
  },
];

const Sidebar = () => {
  return (
    <aside className="top-0 left-0 z-40 fixed flex flex-col items-center bg-white py-6 border-gray-200 border-r w-20 h-screen">
      {/* Logo */}
      <NavLink to="/home" className="mb-12">
        <span className="font-bold text-3xl">@</span>
      </NavLink>

      {/* Menu */}
      <nav className="flex flex-col gap-7">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              title={item.label}
              className={({ isActive }) =>
                `flex h-12 w-12 items-center justify-center rounded-xl transition ${
                  isActive
                    ? "bg-gray-100 text-black"
                    : "text-gray-500 hover:bg-gray-100 hover:text-black"
                }`
              }
            >
              <Icon size={25} strokeWidth={2} />
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;
