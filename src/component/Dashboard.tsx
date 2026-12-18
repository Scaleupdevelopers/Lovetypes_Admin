import { FaUsers, FaUserCheck, FaUserSlash, FaFlag, FaUserMinus } from "react-icons/fa";
import { getDashboard } from "../Action/action";
import { useAdminData } from "../coreFIles/useAdminData";
import Header from "../directives/header";
import Sidebar from "../directives/sidebar";
import Footer from "../directives/footer";
import "../styles/dashboard.css";

const stats = [
  { key: "total_users", title: "Total users", icon: FaUsers, accent: "teal" },
  { key: "completed_profiles", title: "Completed profiles", icon: FaUserCheck, accent: "mint" },
  { key: "reported_users", title: "Reported users", icon: FaFlag, accent: "violet" },
  { key: "suspended_users", title: "Suspended users", icon: FaUserSlash, accent: "blue" },
  { key: "deleted_users", title: "Deleted users", icon: FaUserMinus, accent: "rose" },
] as const;

export default function Dashboard() {
  const { data, error, reload } = useAdminData(getDashboard);
  return (
    <div className="admin-dashboard">
      <Header />
      <Sidebar />
      <main className="content-wrapper">
        <section className="content">
          <div className="welcome-header">
            <h1 className="welcome-title">Dashboard</h1>
            <p className="welcome-subtitle">Total users includes suspended accounts and excludes deleted accounts.</p>
          </div>
          {error ? (
            <div role="alert">
              <p>{error.message}</p>
              <button className="btn btn-secondary" onClick={reload}>Retry</button>
            </div>
          ) : !data ? <p role="status">Loading dashboard…</p> : (
            <div className="stats-grid">
              {stats.map(({ key, title, icon: Icon, accent }) => (
                <div key={key} className={`stat-card accent-${accent}`}>
                  <div className="stat-icon"><Icon /></div>
                  <div className="stat-content">
                    <p className="stat-title">{title}</p>
                    <h3 className="stat-value">{data[key]?.toLocaleString() ?? "—"}</h3>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}
