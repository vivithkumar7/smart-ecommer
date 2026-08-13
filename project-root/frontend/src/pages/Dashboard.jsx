import React, { useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const summaryCards = [
  { title: "Total Sales", value: "$18.4K", note: "+12% this month" },
  { title: "Orders", value: "128", note: "5 pending deliveries" },
  { title: "Products", value: "42", note: "In stock and ready" },
  { title: "Customers", value: "1.2K", note: "Active this week" },
];

const recentOrders = [
  { id: 3221, customer: "Samantha W.", status: "Shipped", total: "$129", date: "Apr 25" },
  { id: 3219, customer: "Leo P.", status: "Processing", total: "$84", date: "Apr 24" },
  { id: 3217, customer: "Ava L.", status: "Delivered", total: "$215", date: "Apr 23" },
  { id: 3213, customer: "Ethan R.", status: "Pending", total: "$49", date: "Apr 22" },
];

export default function Dashboard() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) navigate("/login");
  }, [loading, user, navigate]);

  if (loading || !user) return <p style={{ textAlign: "center", marginTop: 48 }}>Loading dashboard...</p>;

  return (
    <div className="dashboard-page">
      <div className="dashboard-hero">
        <div>
          <h1>Welcome back, {user.name || "Customer"}</h1>
          <p>Review performance, orders, and account details from one place.</p>
        </div>
        <button className="primary-btn" style={{ width: 180 }} onClick={() => { logout(); navigate("/login"); }}>
          Logout
        </button>
      </div>

      <div className="dashboard-grid">
        {summaryCards.map((card) => (
          <div key={card.title} className="card">
            <h2>{card.title}</h2>
            <p className="stat">{card.value}</p>
            <p style={{ margin: 0, color: "var(--muted)" }}>{card.note}</p>
          </div>
        ))}
      </div>

      <div className="dashboard-layout">
        <div className="card">
          <h2>Recent Orders</h2>
          <table className="table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Status</th>
                <th>Total</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((order) => (
                <tr key={order.id}>
                  <td>#{order.id}</td>
                  <td>{order.customer}</td>
                  <td><span className="status-pill">{order.status}</span></td>
                  <td>{order.total}</td>
                  <td>{order.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card">
          <h2>Account summary</h2>
          <div className="info-list">
            <div><strong>Name:</strong> {user.name || "Guest User"}</div>
            <div><strong>Email:</strong> {user.email || "Not available"}</div>
            <div><strong>Member since:</strong> 2024</div>
            <div><strong>Last active:</strong> Today</div>
          </div>
        </div>
      </div>
    </div>
  );
}
