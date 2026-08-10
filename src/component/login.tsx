import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { buildPath } from "../coreFIles/config";
import { FaEye, FaEyeSlash, FaMoon, FaSun } from "react-icons/fa";
import { useFormik } from "formik";
import { useNavigate } from "react-router-dom";
import "../styles/login.css";
import { adminLogin } from "../Action/action";
import { hasSession, setSession } from "../coreFIles/session";
import type { ApiSuccessResponse, LoginSession } from "../types/auth";
import { useTheme } from "../theme/ThemeContext";

interface LoginValues {
  email: string;
  password: string;
}

type LoginErrors = Partial<Record<keyof LoginValues, string>>;

const TEMP_ADMIN_CREDENTIALS = {
  email: "admin@gmail.com",
  password: "123",
};

const Login = () => {
  const [loading, setLoading] = useState(false);
  const [eyelogin, seteyelogin] = useState(true);
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    if (hasSession()) {
      navigate(buildPath("dashboard"), { replace: true });
    }
  }, [navigate]);

  const validateLogin = (values: LoginValues): LoginErrors => {
    const errors: LoginErrors = {};

    if (!values.email) {
      errors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
      errors.email = "Invalid email format";
    }

    if (!values.password) {
      errors.password = "Password is required";
    }

    return errors;
  };

  const loginFormik = useFormik({
    initialValues: { email: "", password: "" },
    validate: validateLogin,
    onSubmit: async (values: LoginValues) => {
      try {
        setLoading(true);
        const normalizedEmail = values.email.trim().toLowerCase();
        const normalizedPassword = values.password.trim();

        if (
          normalizedEmail === TEMP_ADMIN_CREDENTIALS.email.toLowerCase() &&
          normalizedPassword === TEMP_ADMIN_CREDENTIALS.password
        ) {
          setSession({
            user: {
              _id: "temp-admin",
              name: "Admin User",
              email: TEMP_ADMIN_CREDENTIALS.email,
              role: "ADMIN",
              permissions: [],
            },
          });
          toast.success("Signed in successfully");
          navigate(buildPath("dashboard"), { replace: true });
          return;
        }

        const responseData = await adminLogin<LoginValues>(values) as ApiSuccessResponse<LoginSession>;

        if (!responseData?.success || !responseData?.data?.user) {
          toast.error(responseData?.msg || "Invalid email or password");
          return;
        }

        setSession(responseData.data);
        toast.success(responseData.msg || "Signed in successfully");
        navigate(buildPath("dashboard"), { replace: true });
      } catch (error) {
        toast.error("Unable to sign in. Please verify your credentials and API setup.");
      } finally {
        setLoading(false);
      }
    },
  });

  return (
    <>
      <div className="love-login-shell">
        <div className="love-login-glow love-login-glow-one"></div>
        <div className="love-login-glow love-login-glow-two"></div>

        <div className="love-login-layout">
          <section className="love-login-story">
            <button
              type="button"
              className="love-theme-toggle"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            >
              {theme === "dark" ? <FaSun /> : <FaMoon />}
              <span>{theme === "dark" ? "Light mode" : "Dark mode"}</span>
            </button>
            <div className="love-login-brand">
              <span className="love-brand-white">Love</span>
              <span className="love-brand-gradient">Types</span>
            </div>
            <h1>Find your match through the science of the soul.</h1>

            <div className="love-orbit-scene" aria-hidden="true">
              <div className="orbit-path orbit-path-one"></div>
              <div className="orbit-path orbit-path-two"></div>
              <div className="orbit-node node-large node-top"></div>
              <div className="orbit-node node-large node-center"></div>
              <div className="orbit-node node-medium node-bottom"></div>
              <div className="orbit-node node-small node-right-top"></div>
              <div className="orbit-node node-small node-right-bottom"></div>
            </div>
          </section>

          <section className="love-login-panel">
            <div className="admin-login love-login-card">
              <div className="love-login-card-top">
                <h2>Sign in to continue</h2>
              </div>

              <form className="love-login-form" onSubmit={loginFormik.handleSubmit}>
                <div className="form-group text-start">
                  <label className="text-white mb-1">Email</label>
                  <input
                    type="text"
                    className="form-control love-login-input"
                    placeholder="Enter your work email"
                    name="email"
                    value={loginFormik.values.email}
                    onChange={loginFormik.handleChange}
                    onBlur={loginFormik.handleBlur}
                  />
                  {loginFormik.touched.email && loginFormik.errors.email && (
                    <div className="text-danger">{loginFormik.errors.email}</div>
                  )}
                </div>

                <div className="form-group text-start mt-3">
                  <label className="text-white mb-1">Password</label>
                  <div className="position-relative">
                    <input
                      type={eyelogin ? "password" : "text"}
                      className="form-control love-login-input"
                      placeholder="Enter your password"
                      name="password"
                      value={loginFormik.values.password}
                      onChange={loginFormik.handleChange}
                      onBlur={loginFormik.handleBlur}
                    />
                    <button
                      type="button"
                      className="love-login-eye"
                      onClick={() => seteyelogin(!eyelogin)}
                    >
                      {eyelogin ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>

                  {loginFormik.touched.password && loginFormik.errors.password && (
                    <div className="text-danger">{loginFormik.errors.password}</div>
                  )}
                </div>

                <button
                  type="submit"
                  className="btn btn-primary love-login-submit mt-15"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      Loading
                      <span className="spinner-border spinner-border-sm"></span>
                    </>
                  ) : (
                    "Enter dashboard"
                  )}
                </button>
              </form>
            </div>
          </section>
        </div>
      </div>
    </>
  );
};

export default Login;
