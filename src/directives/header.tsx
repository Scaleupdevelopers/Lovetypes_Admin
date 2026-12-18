import React, { useEffect, useState } from 'react'
import { Link } from "react-router-dom";
import { buildPath } from '../coreFIles/config'
import { FaAlignLeft, FaMoon, FaSun } from "react-icons/fa";
import '../styles/header.css';
import { getSession } from '../coreFIles/session';
import { useTheme } from "../theme/ThemeContext";

const Header = () => {
  const [isBodyClassActive, setIsBodyClassActive] = useState(false);
  const loginData = getSession();
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    if (isBodyClassActive) {
      document.body.classList.add('sidebar-open');
    } else {
      document.body.classList.remove('sidebar-open');
    }
    return () => {
      document.body.classList.remove('sidebar-open');
    };
  }, [isBodyClassActive]);

  const handleButtonClick = (): void => {
    setIsBodyClassActive(!isBodyClassActive);
  };

  return (

    <>
      <header className="modern-header">
        <div className="header-content">
          <div className="header-left">
            <button
              type="button"
              className="menu-toggle"
              onClick={handleButtonClick}
              aria-label={isBodyClassActive ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={isBodyClassActive}
            >
              <FaAlignLeft />
            </button>
            <Link to={buildPath("dashboard")} className="header-logo">
              <span className="logo-text">
                <span className="logo-text-light">Love</span>
                <span className="logo-text-accent">Types</span>
              </span>
            </Link>
          </div>

          <div className="header-right">
            <button
              type="button"
              className="icon-btn theme-toggle-btn"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            >
              {theme === "dark" ? <FaSun /> : <FaMoon />}
            </button>
            <div className="user-menu-wrap">
              <div className="user-menu" tabIndex={0}>
                <img
                  src="./images/avatar/avatar-1.png" 
                  alt="User Avatar"
                  className="user-avatar"
                />
                <div className="user-info">
                  <p className="user-name">Administrator</p>
                  <p className="user-role" title={loginData?.email}>{loginData?.email}</p>
                </div>
              </div>
              <div className="user-menu-dropdown">
                <Link to={buildPath("change-password")} className="user-menu-item">
                  Change Password
                </Link>
              </div>
            </div>
          </div>
        </div>
      </header>

    </>
  );
};

export default Header;
