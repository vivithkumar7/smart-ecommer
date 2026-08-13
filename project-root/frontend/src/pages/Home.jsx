import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { user, loading, logout } = useAuth();

  if (loading) return <p>Loading...</p>;

  if (!user) {
    return (
      <div className="dashboard-page" style={{ maxWidth: 860, marginTop: 72 }}>
        <div className="card" style={{ textAlign: "center", padding: 42 }}>
          <h1 style={{ margin: 0 }}>Welcome to Smart E-Commerce</h1>
          <p style={{ margin: "16px auto", maxWidth: 560, color: "var(--muted)" }}>
            Sign in or register to manage your orders, track deliveries, and shop from a polished dashboard.
          </p>
          <div style={{ display: "flex", justifyContent: "center", gap: 14, flexWrap: "wrap", marginTop: 24 }}>
            <Link to="/login" className="primary-btn" style={{ width: 160, textAlign: "center" }}>
              Login
            </Link>
            <Link to="/register" className="secondary-btn" style={{ width: 160, textAlign: "center" }}>
              Register
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="dashboard-hero">
        <div>
          <h1>Welcome back, {user.name || user.email}</h1>
          <p>See your latest account activity and go to your dashboard for orders and recommendations.</p>
        </div>
        <button className="primary-btn" style={{ width: 180 }} onClick={logout}>
          Logout
        </button>
      </div>

      <div className="dashboard-grid">
        <div className="card">
          <h2>Orders</h2>
          <p className="stat">2</p>
        </div>
        <div className="card">
          <h2>Total Spent</h2>
          <p className="stat">$360</p>
        </div>
        <div className="card">
          <h2>Cart Items</h2>
          <p className="stat">2</p>
        </div>
      </div>

      <div style={{ marginTop: 32, textAlign: "center" }}>
        <Link to="/dashboard" className="primary-btn" style={{ maxWidth: 220, margin: "0 auto" }}>
          Go to Dashboard
        </Link>
      </div>
    </div>
  );
}
