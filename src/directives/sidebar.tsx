import config, { buildPath } from "../coreFIles/config";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { logout as apiLogout } from "../Action/action";
import { FaHome, FaUsers, FaSignOutAlt } from "react-icons/fa";
import { clearSession, getSession } from "../coreFIles/session";
import '../styles/sidebar.css';

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const pageUrl = location.pathname;

  const closeMobileSidebar = (): void => {
    document.body.classList.remove("sidebar-open");
  };

  const handleLogout = async () => {
    const loginData = getSession();

    clearSession();
    navigate(config.baseUrl, { replace: true });

    try {
      if (loginData?.refreshToken) {
        await apiLogout({ refreshToken: loginData.refreshToken });
      }
    } catch (error) {
      console.error("Logout API failed:", error);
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
            </ul>
          </div>

          <div className="nav-section logout-section">
            <ul className="nav-menu">
              <li className="nav-item logout-item">
                <button 
                  onClick={(e) => { e.preventDefault(); closeMobileSidebar(); handleLogout(); }} 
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
