import { useState } from "react";
import { toast } from "react-toastify";
import { buildPath } from "../coreFIles/config";
import { Link, useLocation } from "react-router-dom";
import { logout as apiLogout } from "../Action/action";
import { FaHome, FaUsers, FaSignOutAlt, FaFlag, FaUserPlus } from "react-icons/fa";
import { errorMessage } from "../coreFIles/helper";
import { clearSession, getSession } from "../coreFIles/session";
import '../styles/sidebar.css';

const Sidebar = () => {
  const location = useLocation();
  const [loggingOut, setLoggingOut] = useState(false);
  const pageUrl = location.pathname;

  const closeMobileSidebar = (): void => {
    document.body.classList.remove("sidebar-open");
  };

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    const session = getSession();
    try {
      await apiLogout();
    } catch (error) {
      if (session === getSession()) toast.error(`Signed out locally. ${errorMessage(error)}`);
    } finally {
      if (session === getSession()) clearSession();
    }
  };

  const isActive = (path: string): boolean => pageUrl.includes(path);

  return (
    <aside className="modern-sidebar">
      <button
        type="button"
        className="sidebar-backdrop"
        aria-label="Close navigation menu"
        onClick={closeMobileSidebar}
      />
      <div className="sidebar-content">

        <nav className="sidebar-nav">
          <div className="nav-section">
            <ul className="nav-menu">
              <li className={`nav-item ${isActive("dashboard") ? "active" : ""}`}>
                <Link to={buildPath("dashboard")} className="nav-link" onClick={closeMobileSidebar}>
                  <FaHome className="nav-icon" />
                  <span>Dashboard</span>
                </Link>
              </li>

              <li className={`nav-item ${isActive("user-list") ? "active" : ""}`}>
                <Link to={buildPath("user-list")} className="nav-link" onClick={closeMobileSidebar}>
                  <FaUsers className="nav-icon" />
                  <span>Users</span>
                </Link>
              </li>
              <li className={`nav-item ${isActive("reported-users") ? "active" : ""}`}>
                <Link to={buildPath("reported-users")} className="nav-link" onClick={closeMobileSidebar}>
                  <FaFlag className="nav-icon" />
                  <span>Reported users</span>
                </Link>
              </li>
              <li className={`nav-item ${isActive("add-admin") ? "active" : ""}`}>
                <Link to={buildPath("add-admin")} className="nav-link" onClick={closeMobileSidebar}>
                  <FaUserPlus className="nav-icon" />
                  <span>Add admin</span>
                </Link>
              </li>
            </ul>
          </div>

          <div className="nav-section logout-section">
            <ul className="nav-menu">
              <li className="nav-item logout-item">
                <button
                  disabled={loggingOut}
                  onClick={() => { closeMobileSidebar(); handleLogout(); }}
                  className="nav-link"
                >
                  <FaSignOutAlt className="nav-icon" />
                  <span>Logout</span>
                </button>
              </li>
            </ul>
          </div>
        </nav>
      </div>
    </aside>
  );
};

export default Sidebar;
