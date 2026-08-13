import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../api/client";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const formatError = (err) => {
    const detail = err.response?.data?.detail;
    if (Array.isArray(detail)) {
      return detail
        .map((item) => (typeof item === "string" ? item : Object.values(item).join(" ")))
        .join(" \n");
    }
    return detail || "Registration failed";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    console.debug("Register payload", form);
    try {
      await registerUser(form);
      navigate("/login");
    } catch (err) {
      console.error("Register submit error", err.response || err);
      setError(formatError(err));
    }
  };

  return (
    <div className="page-center">
      <div className="auth-shell">
        <div className="auth-intro">
          <div>
            <h1>Create your account</h1>
            <p>Register to start shopping now and manage orders from one dashboard.</p>
          </div>
          <div className="benefits">
            <div className="benefit-item">
              <span>1</span>
              <div>
                <strong>Quick setup</strong>
                <p>Fill in your details and create an account instantly.</p>
              </div>
            </div>
            <div className="benefit-item">
              <span>2</span>
              <div>
                <strong>Secure auth</strong>
                <p>Your credentials are protected with JWT tokens.</p>
              </div>
            </div>
            <div className="benefit-item">
              <span>3</span>
              <div>
                <strong>Dashboard access</strong>
                <p>View orders, cart and profile in one place.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="auth-form">
          <header>
            <h2>Register</h2>
            <p>Enter your details and create an account to continue.</p>
          </header>

          {error && <p style={{ color: "#dc2626", marginBottom: 16 }}>{error}</p>}

          <form onSubmit={handleSubmit} className="form-group">
            <input
              className="form-input"
              name="name"
              value={form.name}
              placeholder="Full name"
              onChange={handleChange}
              required
            />
            <input
              className="form-input"
              name="email"
              type="email"
              value={form.email}
              placeholder="Email"
              onChange={handleChange}
              required
            />
            <input
              className="form-input"
              name="password"
              type="password"
              value={form.password}
              placeholder="Password (min 8 chars)"
              onChange={handleChange}
              required
            />
            <button type="submit" className="primary-btn">Register</button>
          </form>

          <p className="action-note">
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
