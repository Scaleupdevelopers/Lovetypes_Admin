import "./App.css";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import config, { buildPath } from "./coreFIles/config";
import Login from "./component/login";
import Dashboard from "./component/Dashboard";
import UserList from "./component/UserList";
import AddAdmin from "./component/AddAdmin";
import ChangePassword from "./component/ChangePassword";
import RequireAuth from "./component/RequireAuth";
import { ThemeProvider } from "./theme/ThemeContext";

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <ToastContainer
          position="top-center"
          autoClose={4000}
          hideProgressBar
          toastStyle={{ backgroundColor: "#010000", color: "#fff" }}
        />
        <Routes>
          <Route path={config.baseUrl} element={<Login />} />
          <Route path={buildPath("login")} element={<Login />} />
          <Route
            path={buildPath("dashboard")}
            element={
              <RequireAuth>
                <Dashboard />
              </RequireAuth>
            }
          />
          <Route
            path={buildPath("user-list")}
            element={
              <RequireAuth>
                <UserList key="users" />
              </RequireAuth>
            }
          />
          <Route
            path={buildPath("reported-users")}
            element={<RequireAuth><UserList key="reported" reported /></RequireAuth>}
          />
          <Route
            path={buildPath("add-admin")}
            element={<RequireAuth><AddAdmin /></RequireAuth>}
          />
          <Route
            path={buildPath("change-password")}
            element={
              <RequireAuth>
                <ChangePassword />
              </RequireAuth>
            }
          />
          <Route path="*" element={<Navigate to={buildPath("login")} replace />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
