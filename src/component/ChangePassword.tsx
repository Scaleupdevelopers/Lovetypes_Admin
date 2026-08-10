import { type ChangeEvent, type FormEvent, useState } from "react";
import { toast } from "react-toastify";
import Header from "../directives/header";
import Sidebar from "../directives/sidebar";
import Footer from "../directives/footer";
import "../styles/change-password.css";

interface PasswordForm {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
}

type PasswordErrors = Partial<Record<keyof PasswordForm, string>>;

const initialForm: PasswordForm = {
  oldPassword: "",
  newPassword: "",
  confirmPassword: "",
};

export default function ChangePassword() {
  const [form, setForm] = useState<PasswordForm>(initialForm);
  const [errors, setErrors] = useState<PasswordErrors>({});

  const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const { name, value } = event.target;

    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  };

  const validateForm = (): PasswordErrors => {
    const nextErrors: PasswordErrors = {};

    if (!form.oldPassword.trim()) nextErrors.oldPassword = "Old password is required.";
    if (!form.newPassword.trim()) nextErrors.newPassword = "New password is required.";
    if (!form.confirmPassword.trim()) nextErrors.confirmPassword = "Confirm password is required.";
    if (form.newPassword && form.confirmPassword && form.newPassword !== form.confirmPassword) {
      nextErrors.confirmPassword = "Confirm password must match the new password.";
    }

    return nextErrors;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const nextErrors = validateForm();

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    toast.success("Change password UI is ready.");
    setForm(initialForm);
    setErrors({});
  };

  return (
    <div className="admin-dashboard change-password-page">
      <Header />
      <Sidebar />
      <div className="content-wrapper">
        <section className="content">
          <div className="change-password-hero">
            <div className="change-password-copy">
              <h1>Change Password</h1>
              <p>Keep your admin account secure by updating your password here.</p>
            </div>
          </div>

          <div className="change-password-card-wrap">
            <div className="change-password-card">
            <form className="change-password-form" onSubmit={handleSubmit} noValidate>
              <div className="password-field-group">
                <label htmlFor="oldPassword" className="password-label">
                  Old Password <span className="required-star">*</span>
                </label>
                <input
                  id="oldPassword"
                  name="oldPassword"
                  type="password"
                  className={`password-input ${errors.oldPassword ? "has-error" : ""}`}
                  value={form.oldPassword}
                  onChange={handleChange}
                />
                {errors.oldPassword && <p className="password-error">{errors.oldPassword}</p>}
              </div>

              <div className="password-field-group">
                <label htmlFor="newPassword" className="password-label">
                  New Password <span className="required-star">*</span>
                </label>
                <input
                  id="newPassword"
                  name="newPassword"
                  type="password"
                  className={`password-input ${errors.newPassword ? "has-error" : ""}`}
                  value={form.newPassword}
                  onChange={handleChange}
                />
                {errors.newPassword && <p className="password-error">{errors.newPassword}</p>}
              </div>

              <div className="password-field-group">
                <label htmlFor="confirmPassword" className="password-label">
                  Confirm Password <span className="required-star">*</span>
                </label>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  className={`password-input ${errors.confirmPassword ? "has-error" : ""}`}
                  value={form.confirmPassword}
                  onChange={handleChange}
                />
                {errors.confirmPassword && <p className="password-error">{errors.confirmPassword}</p>}
              </div>

              <div className="change-password-actions">
                <button type="submit" className="change-password-submit">
                  Submit
                </button>
              </div>
            </form>
          </div>
          </div>
        </section>
      </div>
      <Footer />
    </div>
  );
}
