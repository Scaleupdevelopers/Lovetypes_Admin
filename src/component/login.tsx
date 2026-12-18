import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { buildPath } from "../coreFIles/config";
import { FaEye, FaEyeSlash, FaMoon, FaSun } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import "../styles/login.css";
import { adminLogin } from "../Action/action";
import { getSession, setSession } from "../coreFIles/session";
import type { Credentials } from "../types/auth";
import { validateCredentials } from "../coreFIles/validation";
import { errorMessage } from "../coreFIles/helper";
import { useTheme } from "../theme/ThemeContext";

type LoginErrors = Partial<Record<keyof Credentials, string>>;

const Login = () => {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [eyelogin, seteyelogin] = useState(true);
  const [formValues, setFormValues] = useState<Credentials>({ email: "", password: "" });
  const [formErrors, setFormErrors] = useState<LoginErrors>({});
  const [touchedFields, setTouchedFields] = useState<Record<keyof Credentials, boolean>>({
    email: false,
    password: false,
  });
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    if (getSession()) {
      navigate(buildPath("dashboard"), { replace: true });
    }
  }, [navigate]);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    const fieldName = name as keyof Credentials;
    const updatedValues = { ...formValues, [fieldName]: value };

    setError("");
    setFormValues(updatedValues);

    if (touchedFields[fieldName]) {
      setFormErrors(validateCredentials(updatedValues));
    }
  };

  const handleBlur = (event: React.FocusEvent<HTMLInputElement>) => {
    const fieldName = event.target.name as keyof Credentials;
    const updatedTouchedFields = { ...touchedFields, [fieldName]: true };

    setTouchedFields(updatedTouchedFields);
    setFormErrors(validateCredentials(formValues));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;

    const validationErrors = validateCredentials(formValues);
    setTouchedFields({ email: true, password: true });
    setFormErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSession(await adminLogin(formValues));
      toast.success("Signed in successfully");
      navigate(buildPath("dashboard"), { replace: true });
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setLoading(false);
    }
  };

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

              <form className="love-login-form" onSubmit={handleSubmit} noValidate>
                <div className="form-group text-start">
                  <label className="mb-1" htmlFor="login-email">Email</label>
                  <input
                    type="email"
                    id="login-email"
                    autoComplete="username"
                    className="form-control love-login-input"
                    placeholder="Enter your work email"
                    name="email"
                    value={formValues.email}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  />
                  {touchedFields.email && formErrors.email && (
                    <div className="love-login-error">{formErrors.email}</div>
                  )}
                </div>

                <div className="form-group text-start mt-3">
                  <label className="mb-1" htmlFor="login-password">Password</label>
                  <div className="position-relative">
                    <input
                      type={eyelogin ? "password" : "text"}
                      className="form-control love-login-input"
                      placeholder="Enter your password"
                      name="password"
                      id="login-password"
                      autoComplete="current-password"
                      value={formValues.password}
                      onChange={handleChange}
                      onBlur={handleBlur}
                    />
                    <button
                      type="button"
                      className="love-login-eye"
                      aria-label={eyelogin ? "Show password" : "Hide password"}
                      onClick={() => seteyelogin(!eyelogin)}
                    >
                      {eyelogin ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>

                  {touchedFields.password && formErrors.password && (
                    <div className="love-login-error">{formErrors.password}</div>
                  )}
                </div>

                {error && <p className="love-login-error" role="alert">{error}</p>}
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
