import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import Header from "../directives/header";
import Footer from "../directives/footer";
import Sidebar from "../directives/sidebar";
import DataTable, { type TableColumn, type TableStyles } from "react-data-table-component";
import { FaBell, FaEye, FaSearch } from "react-icons/fa";
import { getUsers } from "../Action/action";
import { useAdminData } from "../coreFIles/useAdminData";
import type { ListQuery, UserSummary } from "../types/admin";
import ProfileDialog, { localTime, mediaUrl, Status } from "./UserProfile";
import SuspendDialog from "./SuspendDialog";
import NotificationDialog from "./NotificationDialog";
import "../styles/userlist.css";

const tableStyles: TableStyles = {
  table: { style: { backgroundColor: "transparent" } },
  headRow: { style: { minHeight: "58px", background: "var(--table-header-bg)", borderBottom: "1px solid var(--border-color)" } },
  headCells: { style: { color: "var(--text-primary)", fontSize: "13px", fontWeight: 700, paddingLeft: "14px", paddingRight: "14px" } },
  rows: {
    style: {
      minHeight: "74px",
      backgroundColor: "transparent",
      color: "var(--text-primary)",
      borderBottom: "1px solid var(--table-row-border)",
    },
    highlightOnHoverStyle: {
      backgroundColor: "var(--table-row-hover)",
      borderBottomColor: "var(--border-strong)",
      outline: "none",
    },
  },
  cells: { style: { paddingLeft: "14px", paddingRight: "14px", fontSize: "14px" } },
};

const initialQuery: ListQuery = {
  search: "", page: 1, limit: 20, sort_by: "created_at", sort_order: "desc",
};

const sorts = [
  { label: "Newest first", sort_by: "created_at", sort_order: "desc" },
  { label: "Oldest first", sort_by: "created_at", sort_order: "asc" },
  { label: "Name A–Z", sort_by: "name", sort_order: "asc" },
  { label: "Name Z–A", sort_by: "name", sort_order: "desc" },
] as const;

export default function UserList({ reported = false }: { reported?: boolean }) {
  const [query, setQuery] = useState(initialQuery);
  const [search, setSearch] = useState("");
  const [profileId, setProfileId] = useState<string>();
  const [suspending, setSuspending] = useState<UserSummary>();
  const [selected, setSelected] = useState<string[]>([]);
  const [composing, setComposing] = useState(false);
  const load = useCallback((signal: AbortSignal) => getUsers(query, reported, signal), [query, reported]);
  const { data, error, reload } = useAdminData(load);

  useEffect(() => {
    const term = search.trim();
    if (term === query.search) return;
    const timer = setTimeout(() => setQuery(current => ({ ...current, search: term, page: 1 })), 350);
    return () => clearTimeout(timer);
  }, [search, query.search]);

  useEffect(() => {
    if (data && query.page > Math.max(1, data.totalPages)) {
      setQuery(current => ({ ...current, page: Math.max(1, data.totalPages) }));
    }
  }, [query.page, data]);

  const handleMissing = useCallback((id: string) => {
    setSuspending(undefined);
    setProfileId(undefined);
    setSelected(current => current.filter(item => item !== id));
    toast.error("This account or report is no longer available. Refreshing the list.");
    reload();
  }, [reload]);

  function toggleSelection(id: string) {
    setSelected(current => current.includes(id)
      ? current.filter(item => item !== id)
      : current.length < 500 ? [...current, id] : current);
  }

  const columns: TableColumn<UserSummary>[] = [];
  if (!reported) {
    columns.push({
      name: "Select", width: "94px", ignoreRowClick: true,
      cell: user => (
        <input type="checkbox" checked={selected.includes(user._id)}
          aria-label={`Select ${user.email}`} disabled={selected.length >= 500 && !selected.includes(user._id)}
          onChange={() => toggleSelection(user._id)} />
      ),
    });
  }
  columns.push(
    {
      name: "User", minWidth: "220px", grow: 1.5,
      cell: user => (
        <button className="user-identity" onClick={() => setProfileId(user._id)}>
          {mediaUrl(user.profile_photo) && (
            <img src={user.profile_photo} alt="" loading="lazy" referrerPolicy="no-referrer" />
          )}
          <span className="user-meta">
            <span className="user-name-text">{user.name || "Unnamed user"}{user.age != null && `, ${user.age}`}</span>
            <span className="user-email-text" title={user.email}>{user.email}</span>
          </span>
        </button>
      ),
    },
    {
      name: "Subscription", minWidth: "140px",
      cell: user => (
        <div className="user-meta subscription">
          <span>{user.subscription_plan}</span>
          <span className="user-email-text">{user.subscription_status}</span>
        </div>
      ),
    },
    { name: "Status", minWidth: "138px", cell: user => <Status status={user.status} /> },
    { name: "Joined", minWidth: "138px", cell: user => localTime(user.created_at) },
  );
  if (reported) {
    columns.push({
      name: "Reports", minWidth: "210px", grow: 1.4,
      cell: user => (
        <ul className="reports">
          {user.reports?.map((report, index) => (
            <li key={index}>
              {report.report_reason}
              <small>{localTime(report.created_at)}</small>
            </li>
          ))}
        </ul>
      ),
    });
  }
  columns.push({
    name: "Actions", width: reported ? "176px" : "104px", ignoreRowClick: true,
    cell: user => (
      <div className="action-icons">
        <button className="action-btn view-btn" aria-label={`View ${user.email}`}
          title="View profile" onClick={() => setProfileId(user._id)}>
          <FaEye />
        </button>
        {reported && user.status !== "banned" && (
          <button className="btn btn-sm suspend-button" onClick={() => setSuspending(user)}>Suspend</button>
        )}
      </div>
    ),
  });

  return (
    <div className="admin-dashboard">
      <Header />
      <Sidebar />
      <main className="content-wrapper user-list-page">
        <section className="content">
          <div className="user-list-intro">
            <div>
              <h1>{reported ? "Reported users" : "Users"}</h1>
              <p>{reported ? "Review reports and suspend accounts when needed." :
                "Select up to 500 users across pages or notify all eligible users."}</p>
            </div>
            {!reported && (
              <div className="selection-actions">
                {selected.length > 0 && (
                  <button className="btn btn-secondary" onClick={() => setSelected([])}>Clear ({selected.length})</button>
                )}
                <button className="btn btn-primary add-user-btn" onClick={() => setComposing(true)}>
                  <FaBell /> Send notification
                </button>
              </div>
            )}
          </div>
          <div className="box user-list-card">
            <div className="box-header with-border">
              <div className="table-toolbar">
                <label className="table-search">
                  <FaSearch />
                  <input type="search" aria-label="Search users" placeholder="Search name or email"
                    value={search} maxLength={254} onChange={event => setSearch(event.target.value)} />
                </label>
                <select className="toolbar-select" aria-label="Sort users"
                  value={sorts.findIndex(sort => sort.sort_by === query.sort_by && sort.sort_order === query.sort_order)}
                  onChange={event => {
                    const { sort_by, sort_order } = sorts[Number(event.target.value)];
                    setQuery({ ...query, sort_by, sort_order, page: 1 });
                  }}>
                  {sorts.map((sort, index) => <option key={sort.label} value={index}>{sort.label}</option>)}
                </select>
              </div>
            </div>
            <div className="box-body">
              {error ? (
                <div className="list-feedback" role="alert">
                  <p>{error.message}</p>
                  <button className="btn btn-secondary" onClick={reload}>Retry</button>
                </div>
              ) : !data ? <p className="list-feedback" role="status">Loading users…</p> : (
                <DataTable
                  keyField="_id" data={data.users} columns={columns}
                  onRowClicked={user => setProfileId(user._id)}
                  highlightOnHover pointerOnHover responsive customStyles={tableStyles}
                  noDataComponent={<p className="list-feedback">No users found.</p>}
                />
              )}
            </div>
            <div className="list-pagination">
              <label>Rows per page
                <select className="toolbar-select" value={query.limit}
                  onChange={event => setQuery({ ...query, limit: Number(event.target.value), page: 1 })}>
                  {[10, 20, 50, 100].map(size => <option key={size}>{size}</option>)}
                </select>
              </label>
              <span aria-live="polite">
                {data && `${data.total} ${data.total === 1 ? "user" : "users"} · Page ${data.totalPages ? data.page : 0} of ${data.totalPages}`}
              </span>
              <div className="action-icons">
                <button className="btn btn-secondary" disabled={!data?.totalPages || query.page === 1}
                  onClick={() => setQuery({ ...query, page: query.page - 1 })}>Previous</button>
                <button className="btn btn-secondary" disabled={!data || query.page >= Math.min(1000000, data.totalPages)}
                  onClick={() => setQuery({ ...query, page: query.page + 1 })}>Next</button>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      {suspending ? (
        <SuspendDialog user={suspending} onClose={() => setSuspending(undefined)} onMissing={handleMissing}
          onSuccess={() => {
            setSuspending(undefined);
            toast.success("User suspended.");
            reload();
          }} />
      ) : profileId && (
        <ProfileDialog id={profileId} onClose={() => setProfileId(undefined)} onMissing={handleMissing}
          onSuspend={reported ? setSuspending : undefined} />
      )}
      {composing && (
        <NotificationDialog selected={selected} onClose={sent => {
          setComposing(false);
          if (sent) setSelected([]);
        }} />
      )}
    </div>
  );
}
