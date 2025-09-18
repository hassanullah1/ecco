// components/admin/AdminHeader.js
"use client";

import { useContext, useState, useEffect, useRef } from "react";
import { LanguageContext } from "@/context/LanguageContext";
import { useUser } from "@/context/UserContext";
import { useDarkMode } from "@/context/DarkModeContext";
import defaultAvatar from "../../../public/assets/images/avat.jpg";
import {
  FiMenu,
  FiSearch,
  FiSun,
  FiMoon,
  FiBell,
  FiUser,
  FiSettings,
  FiLogOut,
  FiChevronDown,
} from "react-icons/fi";

export default function AdminHeader({ toggleSidebar, sidebarOpen }) {
  const { language, setLanguage } = useContext(LanguageContext);
  const { user, logout } = useUser();
  const { darkMode, toggleDarkMode } = useDarkMode();
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [showLanguageDropdown, setShowLanguageDropdown] = useState(false);
  const profileRef = useRef(null);
  const languageRef = useRef(null);

  const languages = [
    { code: "en", name: "English", dir: "ltr" },
    { code: "ar", name: "العربية", dir: "rtl" },
    { code: "ps", name: "پښتو", dir: "rtl" },
    { code: "dr", name: "دری", dir: "rtl" },
  ];

  const handleLanguageChange = (lang) => {
    setLanguage(lang);
    setShowLanguageDropdown(false);
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowProfileDropdown(false);
      }
      if (languageRef.current && !languageRef.current.contains(event.target)) {
        setShowLanguageDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <header className="admin-header">
      <div className="header-content">
        <div className="header-left">
          <button
            className="sidebar-toggle"
            onClick={toggleSidebar}
            aria-label="Toggle sidebar"
          >
            <FiMenu className="menu-icon" />
          </button>

          <div className="search-container">
            <FiSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search..."
              className="search-input"
            />
          </div>
        </div>

        <div className="header-right">
          {/* Language Selector */}

          {/* Dark Mode Toggle */}
          <button
            className="theme-toggle"
            onClick={toggleDarkMode}
            aria-label="Toggle dark mode"
          >
            {darkMode ? (
              <FiSun className="theme-icon" />
            ) : (
              <FiMoon className="theme-icon" />
            )}
          </button>

          {/* Notifications */}
          <div className="notifications">
            <button className="notification-btn">
              <FiBell className="notification-icon" />
              <span className="notification-badge">3</span>
            </button>
          </div>

          {/* User Profile */}
          <div className="dropdown profile-dropdown" ref={profileRef}>
            <button
              className="profile-toggle"
              onClick={() => setShowProfileDropdown(!showProfileDropdown)}
              aria-expanded={showProfileDropdown}
            >
              <div className="user-avatar">
                <img
                  src={user?.avatar || "/assets/images/avat.jpg"}
                  alt={user?.name || "User"}
                />
              </div>
             
             
            </button>
            <div
              className={`dropdown-menu ${showProfileDropdown ? "show" : ""}`}
            >
              <button className="dropdown-item">
                <FiUser className="dropdown-icon" />
                <span>Profile</span>
              </button>
              <button className="dropdown-item">
                <FiSettings className="dropdown-icon" />
                <span>Settings</span>
              </button>
              <div className="dropdown-divider"></div>
              <button className="dropdown-item" onClick={logout}>
                <FiLogOut className="dropdown-icon" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
