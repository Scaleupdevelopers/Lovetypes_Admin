import { useState, type FormEvent } from "react";
import { createAdmin } from "../Action/action";
import { validateCredentials } from "../coreFIles/validation";
import { errorMessage } from "../coreFIles/helper";
import Header from "../directives/header";
import Sidebar from "../directives/sidebar";
import Footer from "../directives/footer";
import "../styles/change-password.css";

export default function AddAdmin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [created, setCreated] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (saving) return;
    setCreated("");
    const errors = validateCredentials({ email, password });
    if (errors.email || errors.password) {
      setError(errors.email || errors.password);
      return;
    }

    setSaving(true);
    setError("");
    try {
      const account = await createAdmin({ email, password });
      setPassword("");
      setCreated(account.email);
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="admin-dashboard">
      <Header />
      <Sidebar />
      <main className="content-wrapper">
        <section className="content">
          <div className="change-password-hero change-password-copy">
            <h1>Add admin</h1>
            <p>New admins can view profiles, suspend reported users, send notifications and add other admins.</p>
          </div>
          <div className="change-password-card">
            <form className="change-password-form" onSubmit={submit}
              onChange={() => { setError(""); setCreated(""); }} noValidate>
              <label className="password-field-group password-label">
                Email
                <input className="password-input" type="email" autoComplete="off" value={email}
                  disabled={saving} onChange={event => setEmail(event.target.value)} />
              </label>
              <label className="password-field-group password-label">
                New admin password
                <input className="password-input" type="password" autoComplete="new-password" value={password}
                  disabled={saving} onChange={event => setPassword(event.target.value)} />
                <small>Use at least 12 characters and at most 72 UTF-8 bytes.</small>
              </label>
              {error && <p className="password-error" role="alert">{error}</p>}
              {created && <p role="status">Admin created for {created}. You are still signed in.</p>}
              <div className="change-password-actions">
                <button className="change-password-submit" disabled={saving}>
                  {saving ? "Creating…" : "Create admin"}
                </button>
              </div>
            </form>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
