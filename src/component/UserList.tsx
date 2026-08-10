import { useMemo, useState, type ChangeEvent } from "react";
import Header from "../directives/header";
import Footer from "../directives/footer";
import Sidebar from "../directives/sidebar";
import DataTable, { type TableColumn, type TableStyles } from "react-data-table-component";
import { Button, Modal, Form } from "react-bootstrap";
import Swal from "sweetalert2";
import { FaEdit, FaTrash, FaEye, FaPlus, FaSearch } from "react-icons/fa";
import '../styles/userlist.css';

type UserRole = "ADMIN" | "MANAGER" | "USER";
type UserStatus = "Active" | "Inactive";
type ModalType = "view" | "edit" | "add";

interface UserRecord {
  id: number;
  name: string;
  email: string;
  mobile: string;
  role: UserRole;
  status: UserStatus;
  password?: string;
}

interface UserFormState {
  name: string;
  email: string;
  mobile: string;
  password: string;
  role: UserRole;
}

type UserFormErrors = Partial<Record<keyof UserFormState, string>>;

const STATIC_USERS: UserRecord[] = [
  {
    id: 1,
    name: "John Doe",
    email: "john@example.com",
    mobile: "+1 234-567-8901",
    role: "ADMIN",
    status: "Active",
  },
  {
    id: 2,
    name: "Jane Smith",
    email: "jane@example.com",
    mobile: "+1 345-678-9012",
    role: "MANAGER",
    status: "Active",
  },
  {
    id: 3,
    name: "Robert Johnson",
    email: "robert@example.com",
    mobile: "+1 456-789-0123",
    role: "USER",
    status: "Inactive",
  },
  {
    id: 4,
    name: "Emily Williams",
    email: "emily@example.com",
    mobile: "+1 567-890-1234",
    role: "MANAGER",
    status: "Active",
  },
  {
    id: 5,
    name: "Michael Brown",
    email: "michael@example.com",
    mobile: "+1 678-901-2345",
    role: "USER",
    status: "Active",
  },
  {
    id: 6,
    name: "Sarah Davis",
    email: "sarah@example.com",
    mobile: "+1 789-012-3456",
    role: "USER",
    status: "Inactive",
  },
  {
    id: 7,
    name: "Daniel Clark",
    email: "daniel@example.com",
    mobile: "+1 801-123-4567",
    role: "USER",
    status: "Active",
  },
  {
    id: 8,
    name: "Olivia Lewis",
    email: "olivia@example.com",
    mobile: "+1 802-234-5678",
    role: "MANAGER",
    status: "Active",
  },
  {
    id: 9,
    name: "Matthew Walker",
    email: "matthew@example.com",
    mobile: "+1 803-345-6789",
    role: "USER",
    status: "Inactive",
  },
  {
    id: 10,
    name: "Sophia Hall",
    email: "sophia@example.com",
    mobile: "+1 804-456-7890",
    role: "ADMIN",
    status: "Active",
  },
  {
    id: 11,
    name: "James Allen",
    email: "james@example.com",
    mobile: "+1 805-567-8901",
    role: "USER",
    status: "Active",
  },
  {
    id: 12,
    name: "Ava Young",
    email: "ava@example.com",
    mobile: "+1 806-678-9012",
    role: "USER",
    status: "Inactive",
  },
  {
    id: 13,
    name: "Benjamin King",
    email: "benjamin@example.com",
    mobile: "+1 807-789-0123",
    role: "MANAGER",
    status: "Active",
  },
  {
    id: 14,
    name: "Mia Wright",
    email: "mia@example.com",
    mobile: "+1 808-890-1234",
    role: "USER",
    status: "Active",
  },
  {
    id: 15,
    name: "Elijah Scott",
    email: "elijah@example.com",
    mobile: "+1 809-901-2345",
    role: "USER",
    status: "Inactive",
  },
  {
    id: 16,
    name: "Charlotte Green",
    email: "charlotte@example.com",
    mobile: "+1 810-012-3456",
    role: "MANAGER",
    status: "Active",
  },
  {
    id: 17,
    name: "Lucas Adams",
    email: "lucas@example.com",
    mobile: "+1 811-123-4567",
    role: "USER",
    status: "Active",
  },
  {
    id: 18,
    name: "Amelia Baker",
    email: "amelia@example.com",
    mobile: "+1 812-234-5678",
    role: "USER",
    status: "Inactive",
  },
  {
    id: 19,
    name: "Henry Nelson",
    email: "henry@example.com",
    mobile: "+1 813-345-6789",
    role: "ADMIN",
    status: "Active",
  },
  {
    id: 20,
    name: "Evelyn Carter",
    email: "evelyn@example.com",
    mobile: "+1 814-456-7890",
    role: "USER",
    status: "Active",
  },
  {
    id: 21,
    name: "Alexander Mitchell",
    email: "alexander@example.com",
    mobile: "+1 815-567-8901",
    role: "MANAGER",
    status: "Inactive",
  },
  {
    id: 22,
    name: "Harper Perez",
    email: "harper@example.com",
    mobile: "+1 816-678-9012",
    role: "USER",
    status: "Active",
  },
  {
    id: 23,
    name: "Michael Roberts",
    email: "michael.roberts@example.com",
    mobile: "+1 817-789-0123",
    role: "USER",
    status: "Active",
  },
  {
    id: 24,
    name: "Abigail Turner",
    email: "abigail@example.com",
    mobile: "+1 818-890-1234",
    role: "USER",
    status: "Inactive",
  },
  {
    id: 25,
    name: "Sebastian Phillips",
    email: "sebastian@example.com",
    mobile: "+1 819-901-2345",
    role: "MANAGER",
    status: "Active",
  },
  {
    id: 26,
    name: "Emily Campbell",
    email: "emily.campbell@example.com",
    mobile: "+1 820-012-3456",
    role: "USER",
    status: "Active",
  },
  ];

const tableStyles: TableStyles = {
  table: { style: { backgroundColor: "transparent" } },
  headRow: { style: { minHeight: "58px", background: "var(--table-header-bg)", borderBottom: "1px solid var(--border-color)" } },
  headCells: { style: { color: "var(--text-primary)", fontSize: "13px", fontWeight: 700, paddingLeft: "22px", paddingRight: "22px" } },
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
  cells: { style: { paddingLeft: "22px", paddingRight: "22px", fontSize: "14px" } },
  pagination: { style: { minHeight: "64px", background: "var(--card-bg)", color: "var(--text-muted)", borderTop: "1px solid var(--border-color)" } },
};

const emptyForm: UserFormState = { name: "", email: "", mobile: "", password: "", role: "USER" };

export default function UserList() {
  const [userData, setUserData] = useState(STATIC_USERS);
  const [searchTerm, setSearchTerm] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<ModalType>("view");
  const [selectedUser, setSelectedUser] = useState<UserRecord | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState<UserFormErrors>({});

  const filteredUsers = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return userData.filter((user) => {
      const matchesSearch = !normalizedSearch || [user.name, user.email, user.mobile, user.role]
        .join(" ")
        .toLowerCase()
        .includes(normalizedSearch);

      return matchesSearch;
    });
  }, [searchTerm, userData]);

  const handleView = (row: UserRecord) => {
    setModalType("view");
    setSelectedUser(row);
    setForm({ ...emptyForm, ...row });
    setErrors({});
    setShowModal(true);
  };

  const handleEdit = (row: UserRecord) => {
    setModalType("edit");
    setSelectedUser(row);
    setForm({ ...emptyForm, ...row });
    setErrors({});
    setShowModal(true);
  };

  const openAddModal = () => {
    setModalType("add");
    setSelectedUser(null);
    setForm(emptyForm);
    setErrors({});
    setShowModal(true);
  };

  const handleSubmit = () => {
    const nextErrors: UserFormErrors = {};
    if (!form.name.trim()) nextErrors.name = "Name is required.";
    if (!form.email.trim()) nextErrors.email = "Email is required.";
    if (!form.mobile.trim()) nextErrors.mobile = "Mobile is required.";
    if (modalType === "add" && !form.password.trim()) nextErrors.password = "Password is required.";

    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    if (modalType === "add") {
      setUserData((users) => [
        ...users,
        { id: Math.max(0, ...users.map((user) => user.id)) + 1, ...form, status: "Active" },
      ]);
      Swal.fire("Success", "User added", "success");
    } else if (selectedUser) {
      setUserData((users) => users.map((user) => (
        user.id === selectedUser.id ? { ...user, ...form } : user
      )));
      Swal.fire("Success", "User updated", "success");
    }
    setShowModal(false);
  };

  const handleDelete = (id: number) => {
    Swal.fire({
      title: "Are you sure?",
      text: "You want to delete this user.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete",
    }).then((result) => {
      if (result.isConfirmed) {
        setUserData((users) => users.filter((u) => u.id !== id));
        Swal.fire("Success", "User Deleted", "success");
      }
    });
  };

  const columns: TableColumn<UserRecord>[] = [
    {
      name: "Name",
      cell: (row: UserRecord) => (
        <div className="user-identity">
          <div className="user-meta">
            <span className="user-name-text">{row.name}</span>
            <span className="user-email-text">{row.email}</span>
          </div>
        </div>
      ),
      selector: (row: UserRecord) => row.name,
      sortable: true,
      grow: 1.35,
    },
    {
      name: "Mobile",
      cell: (row: UserRecord) => <span className="table-main-text">{row.mobile}</span>,
      selector: (row: UserRecord) => row.mobile,
      sortable: true,
      grow: 0.95,
    },
    {
      name: "Role",
      cell: (row: UserRecord) => <span className={`role-pill role-${row.role.toLowerCase()}`}>{row.role}</span>,
      selector: (row: UserRecord) => row.role,
      sortable: true,
      grow: 0.72,
    },
    {
      name: "Status",
      cell: (row: UserRecord) => <span className={`status-badge status-${row.status.toLowerCase()}`}>{row.status}</span>,
      selector: (row: UserRecord) => row.status,
      sortable: true,
      grow: 0.75,
    },
    {
      name: "Actions",
      cell: (row: UserRecord) => (
        <div className="action-icons">
          <button
            className="action-btn view-btn"
            onClick={() => handleView(row)}
            title="View"
          >
            <FaEye />
          </button>
          <button
            className="action-btn edit-btn"
            onClick={() => handleEdit(row)}
            title="Edit"
          >
            <FaEdit />
          </button>
          <button
            className="action-btn delete-btn"
            onClick={() => handleDelete(row.id)}
            title="Delete"
          >
            <FaTrash />
          </button>
        </div>
      ),
      width: "132px",
      center: true,
    },
  ];

  return (
    <>
      <div className="wrapper">
        <Header />
        <Sidebar />

        <div className="content-wrapper user-list-page">
          <section className="content">
            <div className="user-list-intro">
              <div className="intro-copy">
                <h1>Users</h1>
                <p>Manage all users from one clean table.</p>
              </div>
            </div>
            <div className="box user-list-card">
              <div className="box-header with-border">
                <div className="table-toolbar">
                  <label className="table-search">
                    <FaSearch />
                    <input
                      type="search"
                      placeholder="Search users"
                      value={searchTerm}
                      onChange={(e: ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
                    />
                  </label>
                  <Button className="btn btn-primary add-user-btn" onClick={openAddModal}>
                    <FaPlus /> Add user
                  </Button>
                </div>
              </div>

              <div className="box-body">
                <DataTable
                  columns={columns}
                  data={filteredUsers}
                  pagination
                  paginationPerPage={10}
                  paginationRowsPerPageOptions={[10, 20, 50]}
                  highlightOnHover
                  responsive
                  customStyles={tableStyles}
                  noDataComponent="No users found"
                />
              </div>
            </div>
          </section>
        </div>

        <Footer />
      </div>

      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>
            {modalType === "add" ? "Add New User" : modalType === "edit" ? "Edit User" : "User Details"}
          </Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <Form>
            <Form.Group>
              <Form.Label>Name</Form.Label>
              <Form.Control
                value={form.name}
                disabled={modalType === "view"}
                onChange={(e) => {
                  setForm({ ...form, name: e.target.value });
                  if (errors.name) setErrors({ ...errors, name: "" });
                }}
              />
              {errors.name && <small className="text-danger">{errors.name}</small>}
            </Form.Group>

            <Form.Group className="mt-2">
              <Form.Label>Email</Form.Label>
              <Form.Control
                value={form.email}
                disabled={modalType === "view"}
                onChange={(e) => {
                  setForm({ ...form, email: e.target.value });
                  if (errors.email) setErrors({ ...errors, email: "" });
                }}
              />
              {errors.email && <small className="text-danger">{errors.email}</small>}
            </Form.Group>

            <Form.Group className="mt-2">
              <Form.Label>Mobile</Form.Label>
              <Form.Control
                value={form.mobile}
                disabled={modalType === "view"}
                onChange={(e) => {
                  setForm({ ...form, mobile: e.target.value });
                  if (errors.mobile) setErrors({ ...errors, mobile: "" });
                }}
              />
              {errors.mobile && <small className="text-danger">{errors.mobile}</small>}
            </Form.Group>

            {modalType === "add" && (
              <Form.Group className="mt-2">
                <Form.Label>Password</Form.Label>
                <Form.Control
                  type="password"
                  value={form.password}
                  onChange={(e) => {
                    setForm({ ...form, password: e.target.value });
                    if (errors.password) setErrors({ ...errors, password: "" });
                  }}
                />
                {errors.password && <small className="text-danger">{errors.password}</small>}
              </Form.Group>
            )}

            <Form.Group className="mt-2">
              <Form.Label>Role</Form.Label>
              <Form.Select
                value={form.role}
                disabled={modalType === "view"}
                onChange={(e) => {
                  setForm({ ...form, role: e.target.value as UserRole });
                  if (errors.role) setErrors({ ...errors, role: "" });
                }}
              >
                <option value="ADMIN">ADMIN</option>
                <option value="MANAGER">MANAGER</option>
                <option value="USER">USER</option>
              </Form.Select>
              {errors.role && <small className="text-danger">{errors.role}</small>}
            </Form.Group>
          </Form>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Cancel
          </Button>
          {modalType !== "view" && (
            <Button variant="primary" onClick={handleSubmit}>
              {modalType === "add" ? "Add User" : "Update User"}
            </Button>
          )}
        </Modal.Footer>
      </Modal>
    </>
  );
}
